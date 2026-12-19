import { useState, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  ContactShadows,
  Html,
} from "@react-three/drei";

import Bruno from "./Bruno";
import PetRoom from "./PetRoom";
import PetBackyard from "./PetBackyard";
import PetWalkScene from "./PetWalkScene";

import usePetToilet from "../hooks/usePetToilet";
import { performCare } from "../services/careService";

const buttonStyle = {
  padding: "12px 20px",
  border: "none",
  borderRadius: "12px",
  fontSize: "14px",
  fontWeight: "600",
  color: "#FFFFFF",
  cursor: "pointer",
};

const panelStyle = {
  background: "#FFFFFF",
  padding: "20px",
  borderRadius: "18px",
  marginBottom: "12px",
  border: "1px solid #E8D8C5",
  color: "#49382D",
};

const CARE_DURATIONS = {
  feed: 5,
  drink: 4,
  sleep: 15,
  play: 8,
  chew: 10,
  groom: 6,
  bathe: 10,
};

// Toilet fullness indicator

function ToiletIndicator({
  label,
  value,
  color,
  icon,
}) {
  const indicatorColor =
    value >= 85
      ? "#DC3545"
      : value >= 60
        ? "#F59E0B"
        : color;

  return (
    <div style={{ marginTop: "14px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "7px",
          fontSize: "14px",
          fontWeight: "600",
        }}
      >
        <span>{icon} {label}</span>
        <span>{Math.floor(value)}%</span>
      </div>

      <div
        style={{
          width: "100%",
          height: "10px",
          borderRadius: "10px",
          background: "#EFE5D8",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${value}%`,
            height: "100%",
            background: indicatorColor,
            borderRadius: "10px",
            transition: "width 0.4s ease",
          }}
        />
      </div>
    </div>
  );
}

// Visible waste inside the 3D environment

function WasteObject({
  waste,
  onClean,
  disabled,
}) {
  const [hovered, setHovered] = useState(false);

  const isPoop = waste.type === "poop";

  function handleClick(event) {
    event.stopPropagation();

    if (disabled || event.delta > 5) {
      return;
    }

    onClean(waste.id);
  }

  return (
    <group
      position={[
        waste.position.x,
        0.085,
        waste.position.z,
      ]}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {isPoop ? (
        <group>
          <mesh
            position={[0, 0.09, 0]}
            scale={[1.2, 0.65, 1]}
            castShadow
          >
            <sphereGeometry args={[0.22, 20, 20]} />
            <meshStandardMaterial
              color="#75451F"
              roughness={0.95}
            />
          </mesh>

          <mesh
            position={[0.02, 0.23, 0]}
            scale={[1, 0.75, 1]}
            castShadow
          >
            <sphereGeometry args={[0.16, 20, 20]} />
            <meshStandardMaterial
              color="#86542B"
              roughness={0.95}
            />
          </mesh>

          <mesh
            position={[-0.025, 0.35, 0]}
            scale={[1, 0.75, 1]}
            castShadow
          >
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial
              color="#75451F"
              roughness={0.95}
            />
          </mesh>
        </group>
      ) : (
        <group>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1.2, 0.8, 1]}
          >
            <circleGeometry args={[0.32, 32]} />
            <meshStandardMaterial
              color="#D8B84C"
              transparent
              opacity={0.65}
              roughness={0.35}
              depthWrite={false}
            />
          </mesh>

          <mesh
            position={[0.16, 0.002, 0.08]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <circleGeometry args={[0.16, 24]} />
            <meshStandardMaterial
              color="#D8B84C"
              transparent
              opacity={0.5}
              roughness={0.35}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Invisible touch target */}

      <mesh position={[0, 0.15, 0]}>
        <sphereGeometry args={[0.42, 12, 12]} />
        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Hover highlight */}

      {hovered && !disabled && (
        <>
          <mesh
            position={[0, 0.015, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.42, 0.47, 32]} />
            <meshBasicMaterial color="#FFD700" />
          </mesh>

          <Html
            position={[0, 0.85, 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <div
              style={{
                background: "#FFFFFF",
                padding: "8px 14px",
                borderRadius: "12px",
                whiteSpace: "nowrap",
                fontSize: "13px",
                fontWeight: "bold",
                color: "#49382D",
                boxShadow:
                  "0 4px 15px rgba(0,0,0,0.15)",
              }}
            >
              {isPoop
                ? "💩 Clean poop"
                : "💧 Clean pee"}
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

// Main pet environment

function PetScene({
  petId,
  petName = "Bruno",
  petColor,
  petGender = "female",
  onCareCompleted,
  trainingAction = null,
  onTrainingAnimationCompleted,
}) {
  const possessive =
    petGender === "male" ? "his" : "her";

  const displayMessage = (message) =>
    String(message ?? "").replace(
      /\bBruno\b/g,
      () => petName
    );

  const [environment, setEnvironment] =
    useState("indoor");

  const [isPetting, setIsPetting] =
    useState(false);

  const [careRequest, setCareRequest] =
    useState(null);

  const [isBusy, setIsBusy] =
    useState(false);

  const [showPottyControls, setShowPottyControls] =
    useState(false);

  const [activityMessage, setActivityMessage] =
    useState(
      `Tap ${petName} or interact with ${possessive} food bowl, toys and bed.`
    );

  const requestId = useRef(0);
  const lastCompletedRequest = useRef(null);
  const busyRef = useRef(false);
  const savingRef = useRef(false);
  const walkSavedRef = useRef(false);
  const lastPettingTime = useRef(0);
  const pettingSavingRef = useRef(false);

  const isOutdoor = environment === "outdoor";

  const isTraining = Boolean(trainingAction);

  const trainingUnavailable =
    isBusy ||
    isPetting ||
    environment === "neighborhood";

  useEffect(() => {
    if (trainingAction && trainingUnavailable) {
      onTrainingAnimationCompleted?.(
        trainingAction.id,
        false
      );
    }
  }, [
    trainingAction,
    trainingUnavailable,
    onTrainingAnimationCompleted
  ]);

  // Toilet controller

  const {
    toiletNeeds,
    toiletStatus,
    wasteRecords,
    handleCareCompleted,
    completeToilet,
    cleanWaste,
    cleanAllWaste,
  } = usePetToilet();

  const outdoorWaste = wasteRecords.filter(
    (waste) => waste.location === "outdoor"
  );

  const currentWaste = wasteRecords.filter(
    (waste) => waste.location === environment
  );

  // Update busy status

  function updateBusyStatus(value) {
    busyRef.current = value;
    setIsBusy(value);
  }

  // Save care activity to PostgreSQL

  async function saveCare(
    activity,
    durationSeconds = 0
  ) {
    if (!petId) {
      throw new Error("No adopted pet selected.");
    }

    const result = await performCare(
      petId,
      activity,
      durationSeconds
    );

    if (!result.success) {
      throw new Error(
        result.message || "Care could not be saved."
      );
    }

    return result;
  }

  // Handle backend errors

  function careError(error) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (error.response) {
      return "Care could not be saved.";
    }

    return (
      "Unable to confirm care was saved. " +
      "Refresh Pet Data before trying again."
    );
  }

  // Go outside

  function handleGoOutside() {
    if (
      isTraining || busyRef.current ||
      isPetting ||
      isOutdoor
    ) {
      return;
    }

    setCareRequest(null);
    setIsPetting(false);
    setEnvironment("outdoor");
    setShowPottyControls(true);

    setActivityMessage(
      `${petName} is enjoying the fresh air in ${possessive} backyard!`
    );
  }

  // Return inside

  function handleReturnInside() {
    if (
      isTraining || busyRef.current ||
      isPetting ||
      !isOutdoor
    ) {
      return;
    }

    setCareRequest(null);
    setIsPetting(false);
    setEnvironment("indoor");
    setShowPottyControls(false);

    setActivityMessage(
      `${petName} is back inside ${possessive} cozy room.`
    );
  }

  // Open potty controls

  function handlePottyArea() {
    if (!isOutdoor || busyRef.current) {
      return;
    }

    setShowPottyControls(true);

    setActivityMessage(
      `Choose whether ${petName} needs to pee or poop.`
    );
  }

  // Request toilet activity

  function handleToilet(type) {
    if (
      !isOutdoor ||
      isTraining || busyRef.current ||
      isPetting
    ) {
      return;
    }

    if (
      type !== "urinate" &&
      type !== "poop"
    ) {
      return;
    }

    const need =
      type === "urinate"
        ? toiletNeeds.bladder
        : toiletNeeds.bowel;

    if (need < 1) {
      setActivityMessage(
        `${petName} does not need to use the toilet right now.`
      );

      return;
    }

    requestId.current += 1;

    updateBusyStatus(true);

    setCareRequest({
      id: requestId.current,
      activity: type,
    });

    setActivityMessage(
      `${petName} is walking towards ${possessive} potty area.`
    );
  }

  // Open neighborhood

  function handleWalkRequest() {
    if (
      !isOutdoor ||
      isTraining || busyRef.current ||
      isPetting
    ) {
      return;
    }

    setCareRequest(null);
    setIsPetting(false);

    walkSavedRef.current = false;

    setEnvironment("neighborhood");
  }

  // Save completed neighborhood walk

  async function handleWalkReturn(summary) {
    if (walkSavedRef.current) {
      return;
    }

    walkSavedRef.current = true;

    setCareRequest(null);
    setIsPetting(false);
    setEnvironment("outdoor");
    setShowPottyControls(true);

    const duration = Math.min(
      3600,
      Math.max(
        0,
        Math.floor(
          Number(
            summary?.activeSeconds ??
            summary?.duration ??
            0
          ) || 0
        )
      )
    );

    if (!summary || duration < 1) {
      updateBusyStatus(false);

      setActivityMessage(
        `${petName} is back in the backyard.`
      );

      return;
    }

    savingRef.current = true;
    updateBusyStatus(true);

    setActivityMessage(
      "Saving your neighborhood walk..."
    );

    try {
      const result = await saveCare(
        "walk",
        duration
      );

      setActivityMessage(
        displayMessage(result.message)
      );

      await onCareCompleted?.();
    } catch (error) {
      setActivityMessage(careError(error));
    } finally {
      savingRef.current = false;
      updateBusyStatus(false);
    }
  }

  // Request indoor care activity

  function handleCareAction(activity) {
    if (
      isTraining || busyRef.current ||
      isOutdoor ||
      isPetting
    ) {
      return;
    }

    requestId.current += 1;

    updateBusyStatus(true);

    setCareRequest({
      id: requestId.current,
      activity,
    });

    setActivityMessage(
      `${petName} is getting ready for ${possessive} activity.`
    );
  }

  // Receive animation and activity updates

  async function handleCareStateChange(state) {
    if (!state || savingRef.current) {
      return;
    }

    if (
      state.phase === "completed" &&
      (
        !careRequest ||
        lastCompletedRequest.current === careRequest.id
      )
    ) {
      return;
    }

    // Activity failed

    if (state.phase === "failed") {
      if (state.message) {
        setActivityMessage(
          displayMessage(state.message)
        );
      }

      updateBusyStatus(false);
      setCareRequest(null);

      return;
    }

    // Activity is in progress

    if (
      state.phase === "moving" ||
      state.phase === "performing"
    ) {
      updateBusyStatus(true);

      if (state.message) {
        setActivityMessage(
          displayMessage(state.message)
        );
      }

      return;
    }

    // Only save completed activities

    if (
      state.phase !== "completed" ||
      !careRequest
    ) {
      return;
    }

    if (
      state.activity !== careRequest.activity
    ) {
      return;
    }

    // Prevent duplicate database submissions

    if (
      lastCompletedRequest.current ===
      careRequest.id
    ) {
      return;
    }

    lastCompletedRequest.current =
      careRequest.id;

    // Toilet activities remain local

    if (
      state.activity === "urinate" ||
      state.activity === "poop"
    ) {
      const wastePosition =
        state.position || {
          x:
            state.activity === "urinate"
              ? 2.5
              : 3.1,
          z: 2.3,
        };

      completeToilet(
        state.activity,
        wastePosition,
        "outdoor",
        false
      );

      setActivityMessage(
        state.activity === "urinate"
          ? `Good job, ${petName}! Your pet has finished peeing. Please clean the puddle.`
          : `Good job, ${petName}! Your pet has finished pooping. Remember to clean up.`
      );

      updateBusyStatus(false);
      setCareRequest(null);

      return;
    }

    // Save supported care activities

    if (
      Object.hasOwn(
        CARE_DURATIONS,
        state.activity
      )
    ) {
      savingRef.current = true;
      updateBusyStatus(true);

      setActivityMessage(
        "Saving care activity..."
      );

      try {
        const result = await saveCare(
          state.activity,
          CARE_DURATIONS[state.activity]
        );

        // Food and water increase toilet needs
        // only after successful backend validation

        if (
          state.activity === "feed" ||
          state.activity === "drink"
        ) {
          handleCareCompleted(
            state.activity
          );
        }

        setActivityMessage(
          `${displayMessage(result.message)} ${
            result.experience_earned > 0
              ? `+${result.experience_earned} XP`
              : ""
          }`
        );

        // Refresh dashboard statistics and inventory

        await onCareCompleted?.();
      } catch (error) {
        setActivityMessage(
          careError(error)
        );
      } finally {
        savingRef.current = false;
        updateBusyStatus(false);
        setCareRequest(null);
      }

      return;
    }

    updateBusyStatus(false);
    setCareRequest(null);
  }
  // Save physical petting interactions
async function handlePetInteraction(bodyPart) {
  if (
    !petId ||
    isTraining || busyRef.current ||
    savingRef.current ||
    pettingSavingRef.current
  ) {
    return;
  }

  const now = Date.now();

  // Prevent excessive database requests
  if (now - lastPettingTime.current < 4000) {
    return;
  }

  lastPettingTime.current = now;
  pettingSavingRef.current = true;

  try {
    const result = await performCare(
      petId,
      "pet",
      1,
      bodyPart
    );

    if (!result.success) {
      throw new Error(
        result.message || "Petting could not be saved."
      );
    }

    const uncomfortable =
      bodyPart === "tail" ||
      bodyPart === "paws";

    setActivityMessage(
      uncomfortable
        ? `${petName} feels uncomfortable. Try gently petting the head or back.`
        : `${petName} enjoyed your attention! ${
            result.experience_earned > 0
              ? `+${result.experience_earned} XP`
              : ""
          }`
    );

    await onCareCompleted?.();

  } catch (error) {
    setActivityMessage(careError(error));
  } finally {
    pettingSavingRef.current = false;
  }
}
  // Clean individual waste

  function handleCleanWaste(id) {
    if (isTraining || busyRef.current) {
      return;
    }

    cleanWaste(id);

    setActivityMessage(
      `Waste cleaned successfully! Thank you for keeping ${petName}'s environment clean.`
    );
  }

  // Clean entire backyard

  function handleCleanBackyard() {
    if (isTraining || busyRef.current) {
      return;
    }

    cleanAllWaste("outdoor");

    setActivityMessage(
      `${petName}'s backyard is clean and comfortable again!`
    );
  }

  // Neighborhood environment

  if (environment === "neighborhood") {
    return (
      <PetWalkScene
        onReturn={handleWalkReturn}
        petName={petName}
        petGender={petGender}
      />
    );
  }

  const urgencyColor =
    toiletStatus.urgency === "accident" ||
    toiletStatus.urgency === "urgent"
      ? "#C0392B"
      : toiletStatus.urgency === "warning"
        ? "#D97706"
        : "#4F9145";

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "1400px",
        margin: "0 auto",
      }}
    >
      {/* Environment navigation */}

      <div
        style={{
          ...panelStyle,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
        }}
      >
        <div>
          <h3 style={{ marginBottom: "6px" }}>
            {isOutdoor
              ? `🌳 ${petName}'s Backyard`
              : `🏡 ${petName}'s Cozy Room`}
          </h3>

          <p
            style={{
              color: "#827367",
              fontSize: "14px",
            }}
          >
            {isOutdoor
              ? "Fresh air, exploration and toilet breaks."
              : `A comfortable space to care for ${petName}.`}
          </p>
        </div>

        <button
          disabled={isTraining || isBusy || isPetting}
          onClick={
            isOutdoor
              ? handleReturnInside
              : handleGoOutside
          }
          style={{
            ...buttonStyle,
            background: isOutdoor
              ? "#A67C52"
              : "#4F9145",
            opacity:
              isBusy || isPetting ? 0.5 : 1,
          }}
        >
          {isOutdoor
            ? "🏡 Return Inside"
            : "🌳 Go Outside"}
        </button>
      </div>

      {/* Indoor grooming and hygiene */}
      {!isOutdoor && (
        <div style={panelStyle}>
          <h3>🪮 Grooming &amp; Hygiene</h3>
          <p style={{ color: "#827367", fontSize: "14px", marginTop: "8px" }}>
            Keep {petName} fresh, clean and comfortable.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "15px" }}>
            {[
              { activity: "groom", label: `🪮 Brush ${petName}`, color: "#9678B6", detail: "+15 cleanliness · 6 seconds" },
              { activity: "bathe", label: `🛁 Bathe ${petName}`, color: "#5BA7D1", detail: "+35 cleanliness · 10 seconds" },
            ].map((item) => (
              <div key={item.activity}>
                <button
                  type="button"
                  disabled={isTraining || isBusy || isPetting}
                  onClick={() => handleCareAction(item.activity)}
                  style={{
                    ...buttonStyle,
                    background: item.color,
                    opacity: isTraining || isBusy || isPetting ? 0.5 : 1,
                    cursor: isTraining || isBusy || isPetting ? "not-allowed" : "pointer",
                  }}
                >
                  {item.label}
                </button>
                <p style={{ fontSize: "12px", color: "#827367", marginTop: "6px" }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
          <p style={{ fontSize: "12px", color: "#827367", marginTop: "12px" }}>
            Brushing requires a Hair Brush. Bathing uses one Pet Shampoo.
          </p>
        </div>
      )}

      {/* Neighborhood walk button */}

      {isOutdoor && (
        <div style={panelStyle}>
          <button
            disabled={isTraining || isBusy || isPetting}
            onClick={handleWalkRequest}
            style={{
              ...buttonStyle,
              background: "#657E53",
              opacity:
                isBusy || isPetting ? 0.5 : 1,
            }}
          >
            🐾 Take {petName} for a Walk
          </button>
        </div>
      )}

      {/* Toilet needs */}

      <div style={panelStyle}>
        <h3>
          🐾 {petName}'s Toilet Needs
        </h3>

        <p
          style={{
            fontSize: "13px",
            color: "#827367",
            marginTop: "6px",
          }}
        >
          Higher percentages mean {petName} needs a
          toilet break soon.
        </p>

        <ToiletIndicator
          label="Bladder Fullness"
          value={toiletNeeds.bladder}
          color="#5BA7D1"
          icon="💧"
        />

        <ToiletIndicator
          label="Bowel Fullness"
          value={toiletNeeds.bowel}
          color="#A67C52"
          icon="💩"
        />

        <div
          style={{
            marginTop: "15px",
            padding: "12px",
            background: "#FAF7F2",
            borderRadius: "10px",
            color: urgencyColor,
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          {displayMessage(toiletStatus.message)}
        </div>
      </div>

      {/* Outdoor toilet controls */}

      {isOutdoor && showPottyControls && (
        <div style={panelStyle}>
          <h3>🌿 Potty Area</h3>

          <p
            style={{
              color: "#827367",
              marginTop: "8px",
              fontSize: "14px",
            }}
          >
            Choose an activity and watch {petName}
            {" "}walk to {possessive} potty area.
          </p>

          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "15px",
            }}
          >
            <button
              onClick={() =>
                handleToilet("urinate")
              }
              disabled={
                isTraining || isBusy ||
                isPetting ||
                toiletNeeds.bladder < 1
              }
              style={{
                ...buttonStyle,
                background: "#5BA7D1",
                opacity:
                  isBusy ||
                  isPetting ||
                  toiletNeeds.bladder < 1
                    ? 0.5
                    : 1,
              }}
            >
              💧 Pee
            </button>

            <button
              onClick={() =>
                handleToilet("poop")
              }
              disabled={
                isTraining || isBusy ||
                isPetting ||
                toiletNeeds.bowel < 1
              }
              style={{
                ...buttonStyle,
                background: "#A67C52",
                opacity:
                  isBusy ||
                  isPetting ||
                  toiletNeeds.bowel < 1
                    ? 0.5
                    : 1,
              }}
            >
              💩 Poop
            </button>

            <button
              onClick={() =>
                setShowPottyControls(false)
              }
              disabled={isTraining || isBusy}
              style={{
                ...buttonStyle,
                background: "#827367",
                opacity: isBusy ? 0.5 : 1,
              }}
            >
              Close
            </button>
          </div>

          {isBusy && (
            <p
              style={{
                marginTop: "14px",
                color: "#A67C52",
                fontWeight: "600",
                fontSize: "14px",
              }}
            >
              Please wait while {petName} finishes
              {" "}{possessive} activity.
            </p>
          )}
        </div>
      )}

      {/* Reopen potty controls */}

      {isOutdoor && !showPottyControls && (
        <div style={panelStyle}>
          <button
            disabled={isTraining || isBusy}
            onClick={handlePottyArea}
            style={{
              ...buttonStyle,
              background: "#4F9145",
              opacity: isBusy ? 0.5 : 1,
            }}
          >
            🌿 Open Potty Controls
          </button>
        </div>
      )}

      {/* Backyard cleanup */}

      {isOutdoor && (
        <div style={panelStyle}>
          <h3>🧹 Backyard Cleanup</h3>

          {outdoorWaste.length === 0 ? (
            <p
              style={{
                color: "#4F9145",
                fontSize: "14px",
                marginTop: "10px",
              }}
            >
              ✓ {petName}'s backyard is clean!
            </p>
          ) : (
            <>
              <p
                style={{
                  marginTop: "8px",
                  color: "#827367",
                  fontSize: "14px",
                }}
              >
                Waste to clean: {outdoorWaste.length}.
                Click the waste in the backyard
                or use the buttons below.
              </p>

              {outdoorWaste.map((waste) => (
                <div
                  key={`cleanup-${waste.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#FAF7F2",
                    padding: "12px",
                    borderRadius: "10px",
                    marginTop: "10px",
                  }}
                >
                  <span>
                    {waste.type === "poop"
                      ? "💩 Poop"
                      : "💧 Pee puddle"}
                  </span>

                  <button
                    disabled={isTraining || isBusy}
                    onClick={() =>
                      handleCleanWaste(waste.id)
                    }
                    style={{
                      ...buttonStyle,
                      background: "#4F9145",
                      padding: "8px 14px",
                      opacity: isBusy ? 0.5 : 1,
                    }}
                  >
                    Clean
                  </button>
                </div>
              ))}

              <button
                disabled={isTraining || isBusy}
                onClick={handleCleanBackyard}
                style={{
                  ...buttonStyle,
                  background: "#4F9145",
                  marginTop: "15px",
                  opacity: isBusy ? 0.5 : 1,
                }}
              >
                🧹 Clean Entire Backyard
              </button>
            </>
          )}
        </div>
      )}

      {/* Current activity status */}

      <div
        style={{
          ...panelStyle,
          background: "#FFF8EC",
          borderColor: "#E7CDA8",
        }}
      >
        <h4 style={{ marginBottom: "8px" }}>
          🐶 {petName}'s Activity
        </h4>

        <p
          style={{
            fontSize: "14px",
            lineHeight: "1.6",
          }}
        >
          {activityMessage}
        </p>

        {isBusy && (
          <div
            style={{
              marginTop: "8px",
              color: "#A67C52",
              fontSize: "12px",
              fontWeight: "bold",
            }}
          >
            ● Activity in progress
          </div>
        )}
      </div>

      {/* 3D interactive environment */}

      <div
        style={{
          width: "100%",
          height: "650px",
          borderRadius: "24px",
          overflow: "hidden",
          border: "1px solid #E8D8C5",
          background: isOutdoor
            ? "#C8E5F5"
            : "#F5EBDD",
          boxShadow:
            "0 8px 30px rgba(0,0,0,0.08)",
        }}
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            position: [8, 6, 10],
            fov: 45,
          }}
        >
          <color
            attach="background"
            args={[
              isOutdoor
                ? "#C8E5F5"
                : "#F5EBDD",
            ]}
          />

          <ambientLight
            intensity={isOutdoor ? 1.5 : 1.3}
          />

          <directionalLight
            position={[5, 8, 5]}
            intensity={isOutdoor ? 2.5 : 2}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />

          <hemisphereLight
            args={
              isOutdoor
                ? ["#D6EEFF", "#789B58", 1]
                : ["#FFF4E5", "#B9A58D", 0.8]
            }
          />

          {!isOutdoor && (
            <pointLight
              position={[-3, 4, 2]}
              intensity={0.7}
              color="#FFE4BD"
            />
          )}

          {/* Selected environment */}

          {isOutdoor ? (
            <PetBackyard
              onReturnInside={handleReturnInside}
              onPottyArea={handlePottyArea}
              onWalkRequest={handleWalkRequest}
              disabled={isTraining || isBusy}
            />
          ) : (
            <PetRoom
              petName={petName}
              onCareAction={handleCareAction}
              onGoOutside={handleGoOutside}
              disabled={isTraining || isBusy}
            />
          )}

          {/* Interactive 3D pet */}

          <Bruno
            petName={petName}
            petGender={petGender}
            key={`pet-${environment}`}
            environment={environment}
            onPettingChange={setIsPetting}
            onPetInteraction={handlePetInteraction}
            careRequest={careRequest}
            onCareStateChange={handleCareStateChange}
            trainingAction={
              trainingUnavailable ? null : trainingAction
            }
            onTrainingAnimationCompleted={
              onTrainingAnimationCompleted
            }
          />

          {/* Visible waste */}

          {currentWaste.map((waste) => (
            <WasteObject
              key={`waste-${waste.id}`}
              waste={waste}
              onClean={handleCleanWaste}
              disabled={isTraining || isBusy}
            />
          ))}

          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.45}
            scale={12}
            blur={2.5}
            far={5}
            resolution={256}
          />

          <OrbitControls
            makeDefault
            enabled={!isPetting}
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            minDistance={5}
            maxDistance={18}
            minPolarAngle={Math.PI / 8}
            maxPolarAngle={Math.PI / 2.1}
            target={[0, 1, 0]}
          />
        </Canvas>
      </div>

      {/* Interaction instructions */}

      <div
        style={{
          textAlign: "center",
          padding: "14px",
          color: "#827367",
          fontSize: "13px",
        }}
      >
        Drag to rotate • Scroll or pinch to zoom
        • Tap {petName} to interact
        {isOutdoor && " • Tap waste to clean"}
      </div>
    </div>
  );
}

export default PetScene;