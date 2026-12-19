import { useEffect, useRef } from "react";
import {
  Canvas,
  useFrame,
  useThree,
} from "@react-three/fiber";

import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

import Bruno from "./Bruno";
import PetOwner from "./PetOwner";
import PetLeash from "./PetLeash";
import PetNeighborhood from "./PetNeighborhood";

import WalkDashboard from "../components/WalkDashboard";
import usePetWalk from "../hooks/usePetWalk";

// ==========================================
// COMMON STYLES
// ==========================================

const buttonStyle = {
  padding: "12px 20px",
  border: "none",
  borderRadius: "12px",
  background: "#657E53",
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: "600",
  cursor: "pointer",
};

const BUSY_ACTIVITIES = [
  "approaching",
  "positioning",
  "sniffing",
  "resting",
  "drinking",
  "urinating",
  "pooping",
];

// ==========================================
// CAMERA FOLLOW CONTROLLER
// ==========================================

function FollowCamera({
  ownerPosition,
  controlsRef,
}) {
  const { camera } = useThree();

  const target = useRef(new THREE.Vector3());
  const previousTarget = useRef(null);
  const movement = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const owner = ownerPosition.current;
    const controls = controlsRef.current;

    if (!owner || !controls) return;

    if (!previousTarget.current) {
      previousTarget.current =
        new THREE.Vector3(
          owner.x,
          1.5,
          owner.z
        );

      controls.target.copy(
        previousTarget.current
      );
    }

    target.current.set(
      owner.x,
      1.5,
      owner.z
    );

    const smoothing = Math.min(
      delta * 5,
      1
    );

    previousTarget.current.lerp(
      target.current,
      smoothing
    );

    movement.current
      .copy(previousTarget.current)
      .sub(controls.target);

    camera.position.add(movement.current);

    controls.target.copy(
      previousTarget.current
    );

    controls.update();
  });

  return null;
}

// ==========================================
// 3D WALKING WORLD
// ==========================================

function WalkingWorld({
  petName,
  petGender,
  controller,
  onPottyRequest,
}) {
  const controlsRef = useRef();

  const busy = BUSY_ACTIVITIES.includes(
    controller.walkActivity
  );

  // ========================================
  // HANDLE NEIGHBORHOOD INTERACTIONS
  // ========================================

  function handleLocationSelect(
    locationId,
    location
  ) {
    if (busy) return;

    switch (locationId) {
      // Flowers and trees

      case "tree":
      case "flowers":
      case "sniffing":
        controller.requestInteraction(
          "sniffing",
          location
        );
        break;

      // Water station

      case "waterStation":
        controller.requestInteraction(
          "drinking",
          location
        );
        break;

      // Resting area

      case "restingArea":
        controller.requestInteraction(
          "resting",
          location
        );
        break;

      // Potty area

      case "pottyArea":
        onPottyRequest?.();
        break;

      // Normal destinations

      default:
        if (location) {
          controller.moveTo({
            x: location.x,
            z: location.z,
          });
        }
        break;
    }
  }

  return (
    <>
      {/* Outdoor sky */}

      <color
        attach="background"
        args={["#C8E5F5"]}
      />

      <fog
        attach="fog"
        args={["#C8E5F5", 30, 75]}
      />

      {/* Outdoor lighting */}

      <ambientLight intensity={1.5} />

      <hemisphereLight
        args={[
          "#E0F2FF",
          "#789B58",
          1.2,
        ]}
      />

      <directionalLight
        position={[10, 18, 8]}
        intensity={2.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-camera-far={70}
        shadow-normalBias={0.03}
      />

      {/* Neighborhood environment */}

      <PetNeighborhood
        petName={petName}
        petGender={petGender}
        onMoveTo={controller.moveTo}
        onLocationSelect={
          handleLocationSelect
        }
        onReturnHome={
          controller.returnHome
        }
        disabled={busy}
      />

      {/* Bruno */}

      <Bruno
        petName={petName}
        petGender={petGender}
        environment="neighborhood"
        walkController={controller}
      />

      {/* Owner character */}

      <PetOwner
        ownerPosition={
          controller.ownerPosition
        }
        ownerRotation={
          controller.ownerRotation
        }
        activity={
          controller.walkActivity
        }
      />

      {/* Dynamic leash */}

      <PetLeash
        ownerPosition={
          controller.ownerPosition
        }
        ownerRotation={
          controller.ownerRotation
        }
        petPosition={
          controller.petPosition
        }
        petRotation={
          controller.petRotation
        }
      />

      {/* Camera controls */}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, 1.5, 18]}
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        enableDamping={true}
        dampingFactor={0.08}
        minDistance={6}
        maxDistance={28}
        minPolarAngle={Math.PI / 8}
        maxPolarAngle={Math.PI / 2.1}
      />

      <FollowCamera
        ownerPosition={
          controller.ownerPosition
        }
        controlsRef={controlsRef}
      />
    </>
  );
}

// ==========================================
// WALKING SUMMARY
// ==========================================

function WalkSummary({
  petName,
  summary,
  onReturn,
}) {
  if (!summary) return null;

  const stats =
    summary.stats || summary;

  const distance = Number(
    stats.distance || 0
  );

  const duration = Number(
    stats.duration || 0
  );

  const minutes = Math.floor(
    duration / 60
  );

  const seconds = Math.floor(
    duration % 60
  );

  const experience =
    summary.experiencePoints ??
    stats.experiencePoints ??
    summary.xp ??
    0;

  const summaryItems = [
    {
      icon: "👣",
      label: "Distance",
      value: `${distance.toFixed(1)} m`,
    },
    {
      icon: "⏱️",
      label: "Duration",
      value: `${minutes}m ${seconds}s`,
    },
    {
      icon: "🌳",
      label: "Places explored",
      value:
        stats.exploredLocations || 0,
    },
    {
      icon: "💧",
      label: "Water breaks",
      value: stats.waterBreaks || 0,
    },
    {
      icon: "🐾",
      label: "Steps",
      value: stats.steps || 0,
    },
    {
      icon: "⭐",
      label: "Experience",
      value: `${experience} XP`,
    },
    {
      icon: "🌿",
      label: "Toilet breaks",
      value: stats.toiletBreaks || 0,
    },
    {
      icon: "🧹",
      label: "Waste cleaned",
      value: stats.wasteCleaned || 0,
    },
  ];

  return (
    <section
      style={{
        background: "#FFFFFF",
        border: "1px solid #E8D8C5",
        borderRadius: "22px",
        padding: "30px",
        textAlign: "center",
        color: "#49382D",
      }}
    >
      <div
        style={{ fontSize: "65px" }}
      >
        🐶 🏆
      </div>

      <h2
        style={{ margin: "15px 0" }}
      >
        Walk Completed!
      </h2>

      <p
        style={{
          color: "#827367",
          marginBottom: "25px",
        }}
      >
        {petName} enjoyed spending time
        outdoors with you.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "15px",
          marginBottom: "25px",
        }}
      >
        {summaryItems.map((item) => (
          <div
            key={item.label}
            style={{
              background: "#FAF7F2",
              borderRadius: "14px",
              padding: "18px",
            }}
          >
            <div
              style={{
                fontSize: "25px",
              }}
            >
              {item.icon}
            </div>

            <div
              style={{
                fontSize: "13px",
                color: "#827367",
                margin: "8px 0",
              }}
            >
              {item.label}
            </div>

            <strong
              style={{
                fontSize: "21px",
              }}
            >
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {/* Educational information */}

      <div
        style={{
          background: "#EDF3E7",
          padding: "18px",
          borderRadius: "14px",
          marginBottom: "25px",
          lineHeight: "1.7",
        }}
      >
        <strong>
          Responsible Pet Care
        </strong>

        <p>
          Regular, age-appropriate
          walks help dogs stay active,
          explore their surroundings
          and build a stronger bond
          with their owners.
        </p>

        <p>
          Always provide fresh water,
          supervise your pet and
          clean up after them.
        </p>
      </div>

      <button
        style={buttonStyle}
        onClick={() =>
          onReturn?.(summary)
        }
      >
        🏡 Return to Backyard
      </button>
    </section>
  );
}

// ==========================================
// MAIN WALKING SCENE
// ==========================================

function PetWalkScene({ onReturn, petName = "Bruno", petGender = "female" }) {
  const controller = usePetWalk();

  const initialized = useRef(false);
  const pottyNoticeRef = useRef(null);

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    controller.startWalk();
  }, [controller.startWalk]);

  // ========================================
  // POTTY AREA NOTICE
  // ========================================

  function handlePottyRequest() {
    if (pottyNoticeRef.current) {
      pottyNoticeRef.current.hidden =
        false;
    }
  }

  function closePottyNotice() {
    if (pottyNoticeRef.current) {
      pottyNoticeRef.current.hidden =
        true;
    }
  }

  // ========================================
  // COMPLETED WALK
  // ========================================

  if (
    !controller.isWalking &&
    controller.walkSummary
  ) {
    return (
      <WalkSummary
        petName={petName}
        summary={
          controller.walkSummary
        }
        onReturn={onReturn}
      />
    );
  }

  const busy =
    BUSY_ACTIVITIES.includes(
      controller.walkActivity
    );

  return (
    <div
      style={{
        width: "100%",
        color: "#49382D",
      }}
    >
      {/* Walking scene heading */}

      <div
        style={{
          background: "#EDF3E7",
          padding: "20px",
          borderRadius: "18px",
          marginBottom: "15px",
        }}
      >
        <h2
          style={{
            marginBottom: "8px",
          }}
        >
          🌳 {petName}'s Neighborhood
          Adventure
        </h2>

        <p
          style={{
            lineHeight: "1.6",
          }}
        >
          Take {petName} for a walk,
          explore new places,
          visit the dog park and
          enjoy time together.
        </p>
      </div>

      {/* Current activity */}

      <div
        style={{
          background: "#FFF7E8",
          padding: "16px",
          borderRadius: "14px",
          marginBottom: "15px",
          border: "1px solid #E8D8C5",
        }}
      >
        <strong>
          🐾 {petName}'s Activity
        </strong>

        <p
          style={{
            marginTop: "8px",
            lineHeight: "1.6",
          }}
        >
          {(controller.walkMessage || "").replace(/\bBruno\b/g, () => petName)}
        </p>

        {busy && (
          <button
            style={{
              ...buttonStyle,
              background: "#C75D52",
              marginTop: "12px",
            }}
            onClick={
              controller.stopMovement
            }
          >
            Cancel Activity
          </button>
        )}
      </div>

      {/* Potty area notice */}

      <div
        ref={pottyNoticeRef}
        hidden
        style={{
          background: "#FFF7E8",
          border: "1px solid #E8D8C5",
          borderRadius: "14px",
          padding: "18px",
          marginBottom: "15px",
        }}
      >
        <h3>
          🌿 Outdoor Potty Area
        </h3>

        <p
          style={{
            marginTop: "8px",
            lineHeight: "1.6",
          }}
        >
          Neighborhood toilet
          activities are not connected
          yet. {petName} can currently
          use the backyard potty area.
        </p>

        <button
          style={{
            ...buttonStyle,
            marginTop: "12px",
          }}
          onClick={closePottyNotice}
        >
          Close
        </button>
      </div>

      {/* Interactive 3D neighborhood */}

      <div
        style={{
          width: "100%",
          height: "650px",
          borderRadius: "22px",
          overflow: "hidden",
          border: "1px solid #D4DFC9",
          marginBottom: "18px",
          touchAction: "none",
        }}
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            position: [9, 8, 30],
            fov: 50,
            near: 0.1,
            far: 120,
          }}
          gl={{
            antialias: true,
            powerPreference: "low-power",
          }}
        >
          <WalkingWorld
            petName={petName}
            petGender={petGender}
            controller={controller}
            onPottyRequest={
              handlePottyRequest
            }
          />
        </Canvas>
      </div>

      {/* Scene instructions */}

      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "12px",
          padding: "15px",
          marginBottom: "18px",
          fontSize: "13px",
          color: "#827367",
          lineHeight: "1.8",
          textAlign: "center",
        }}
      >
        Tap the ground to walk
        • Tap flowers or trees to sniff
        • Tap the water station to drink
        • Tap the bench to rest
        • Drag to rotate the camera
        • Pinch or scroll to zoom
      </div>

      {/* Walking dashboard */}

      <WalkDashboard
        petName={petName}
        petGender={petGender}
        controller={controller}
      />

      {/* End walk */}

      <div
        style={{
          textAlign: "center",
          marginTop: "15px",
          marginBottom: "20px",
        }}
      >
        <button
          style={{
            ...buttonStyle,
            background: "#C75D52",
          }}
          onClick={() =>
            controller.finishWalk()
          }
        >
          End Walk
        </button>
      </div>
    </div>
  );
}

export default PetWalkScene;