import { useState } from "react";

import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Footprints,
  Timer,
  MapPin,
  Droplets,
  Home,
  Pause,
  Play,
  Search,
  Armchair,
  Zap,
} from "lucide-react";

import {
  formatWalkDuration,
  formatWalkDistance,
} from "../utils/petWalk";

const panelStyle = {
  background: "#FFFFFF",
  border: "1px solid #E8D8C5",
  borderRadius: "18px",
  padding: "20px",
  marginBottom: "15px",
  color: "#49382D",
};

const buttonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  padding: "12px 16px",
  border: "none",
  borderRadius: "12px",
  background: "#C58A36",
  color: "#FFFFFF",
  fontWeight: "600",
  cursor: "pointer",
  touchAction: "none",
  userSelect: "none",
};

function StatCard({ icon, label, value }) {
  return (
    <div
      style={{
        background: "#FAF7F2",
        borderRadius: "14px",
        padding: "16px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          color: "#827367",
          fontSize: "13px",
        }}
      >
        {icon}
        {label}
      </div>

      <div
        style={{
          fontSize: "23px",
          fontWeight: "bold",
          marginTop: "8px",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function WalkDashboard({ controller, petName = "Bruno", petGender = "female" }) {
  const isMale = petGender?.toLowerCase() === "male";
  const displayMessage = (message = "") => String(message ?? "")
    .replace(/\bher\b/g, isMale ? "his" : "her")
    .replace(/\bBruno\b/g, () => petName);
  const [running, setRunning] = useState(false);

  const {
    walkStats,
    walkActivity,
    walkMessage,
    leashStatus,
    nearbyLocation,
    setTouchMovement,
    stopTouchMovement,
    setRunning: setControllerRunning,
    stopMovement,
    startSniffing,
    startResting,
    startWaterBreak,
    returnHome,
  } = controller;

  const busy = [
    "sniffing",
    "resting",
    "drinking",
    "urinating",
    "pooping",
  ].includes(walkActivity);

  function toggleRunning() {
    const next = !running;

    setRunning(next);
    setControllerRunning(next);
  }

  function handleStop() {
    setRunning(false);
    setControllerRunning(false);
    stopMovement();
  }

  function directionHandlers(x, z) {
    return {
      onPointerDown: (event) => {
        event.preventDefault();

        if (busy) return;

        event.currentTarget.setPointerCapture(
          event.pointerId
        );

        setTouchMovement(x, z);
      },

      onPointerUp: stopTouchMovement,
      onPointerCancel: stopTouchMovement,
      onLostPointerCapture: stopTouchMovement,
    };
  }

  const directionStyle = {
    ...buttonStyle,
    width: "65px",
    height: "58px",
    background: "#657E53",
    opacity: busy ? 0.5 : 1,
  };

  const activityButtonStyle = {
    ...buttonStyle,
    background: "#F0E7DA",
    color: "#49382D",
    opacity: busy ? 0.5 : 1,
  };

  return (
    <div>
      {/* Walking overview */}
      <section style={panelStyle}>
        <h2 style={{ marginBottom: "8px" }}>
          🐾 Walking with {petName}
        </h2>

        <p
          style={{
            color: "#827367",
            marginBottom: "18px",
          }}
        >
          Explore the neighborhood together.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "12px",
          }}
        >
          <StatCard
            icon={<Footprints size={18} />}
            label="Distance"
            value={formatWalkDistance(
              walkStats.distance
            )}
          />

          <StatCard
            icon={<Timer size={18} />}
            label="Duration"
            value={formatWalkDuration(
              walkStats.duration
            )}
          />

          <StatCard
            icon={<MapPin size={18} />}
            label="Places explored"
            value={walkStats.exploredLocations}
          />

          <StatCard
            icon={<Footprints size={18} />}
            label="Steps"
            value={walkStats.steps}
          />

          <StatCard
            icon={<Droplets size={18} />}
            label="Water breaks"
            value={walkStats.waterBreaks}
          />

          <StatCard
            icon={<Zap size={18} />}
            label="Experience"
            value={`${walkStats.experiencePoints} XP`}
          />
        </div>
      </section>

      {/* Leash status */}
      <section style={panelStyle}>
        <h3 style={{ marginBottom: "12px" }}>
          Leash Status
        </h3>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <strong
            style={{
              color:
                leashStatus?.color || "#4F9145",
              textTransform: "capitalize",
            }}
          >
            {leashStatus?.status || "Relaxed"}
          </strong>

          <span>
            {(leashStatus?.distance || 0).toFixed(1)}
            {" "}m
          </span>
        </div>

        <div
          style={{
            height: "10px",
            background: "#EFE5D8",
            borderRadius: "10px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${Math.min(
                ((leashStatus?.distance || 0) /
                  2.5) *
                  100,
                100
              )}%`,
              background:
                leashStatus?.color || "#4F9145",
              transition: "width 0.2s",
              borderRadius: "10px",
            }}
          />
        </div>

        <p
          style={{
            fontSize: "13px",
            marginTop: "10px",
            color: "#827367",
          }}
        >
          {displayMessage(leashStatus?.message || "Bruno is walking comfortably.")}
        </p>
      </section>

      {/* Movement controls */}
      <section style={panelStyle}>
        <h3 style={{ marginBottom: "15px" }}>
          Movement Controls
        </h3>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: "30px",
          }}
        >
          {/* Touchscreen directional pad */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 65px)",
              gap: "8px",
            }}
          >
            <div />

            <button
              aria-label="Move forward"
              style={directionStyle}
              disabled={busy}
              {...directionHandlers(0, -1)}
            >
              <ArrowUp size={28} />
            </button>

            <div />

            <button
              aria-label="Move left"
              style={directionStyle}
              disabled={busy}
              {...directionHandlers(-1, 0)}
            >
              <ArrowLeft size={28} />
            </button>

            <button
              aria-label="Stop movement"
              style={{
                ...directionStyle,
                background: "#C75D52",
              }}
              onClick={handleStop}
            >
              <Pause size={25} />
            </button>

            <button
              aria-label="Move right"
              style={directionStyle}
              disabled={busy}
              {...directionHandlers(1, 0)}
            >
              <ArrowRight size={28} />
            </button>

            <div />

            <button
              aria-label="Move backward"
              style={directionStyle}
              disabled={busy}
              {...directionHandlers(0, 1)}
            >
              <ArrowDown size={28} />
            </button>

            <div />
          </div>

          {/* Walk and run controls */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <button
              style={{
                ...buttonStyle,
                background: running
                  ? "#D98A35"
                  : "#657E53",
              }}
              disabled={busy}
              onClick={toggleRunning}
            >
              {running ? (
                <Footprints size={20} />
              ) : (
                <Zap size={20} />
              )}

              {running
                ? "Switch to Walking"
                : "Switch to Running"}
            </button>

            <button
              style={{
                ...buttonStyle,
                background: "#C75D52",
              }}
              onClick={handleStop}
            >
              <Pause size={20} />
              Stop
            </button>

            <div
              style={{
                fontSize: "13px",
                color: "#827367",
                lineHeight: "1.8",
              }}
            >
              W A S D — Move
              <br />
              Arrow keys — Move
              <br />
              Shift — Run
              <br />
              Space — Stop
            </div>
          </div>
        </div>

        <p
          style={{
            textAlign: "center",
            marginTop: "18px",
            fontSize: "13px",
            color: "#827367",
          }}
        >
          Hold an arrow button or tap a destination
          in the neighborhood.
        </p>
      </section>

      {/* Outdoor activities */}
      <section style={panelStyle}>
        <h3 style={{ marginBottom: "15px" }}>
          Outdoor Activities
        </h3>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <button
            style={activityButtonStyle}
            disabled={busy}
            onClick={() => startSniffing()}
          >
            <Search size={19} />
            Let {petName} Sniff
          </button>

          <button
            style={activityButtonStyle}
            disabled={busy}
            onClick={() => startResting()}
          >
            <Armchair size={19} />
            Take a Rest
          </button>

          <button
            style={activityButtonStyle}
            disabled={busy}
            onClick={() => startWaterBreak()}
          >
            <Droplets size={19} />
            Drink Water
          </button>

          <button
            style={{
              ...buttonStyle,
              background: "#657E53",
            }}
            disabled={busy}
            onClick={() => {
              setRunning(false);
              setControllerRunning(false);
              returnHome();
            }}
          >
            <Home size={19} />
            Return Home
          </button>
        </div>

        {nearbyLocation?.name && (
          <div
            style={{
              marginTop: "15px",
              background: "#EDF3E7",
              padding: "12px",
              borderRadius: "10px",
            }}
          >
            📍 Nearby: {displayMessage(nearbyLocation.name)}
          </div>
        )}
      </section>

      {/* Pet current activity */}
      <section
        style={{
          ...panelStyle,
          background: "#FFF7E8",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "10px",
          }}
        >
          <Play size={20} color="#C58A36" />

          <strong
            style={{
              textTransform: "capitalize",
            }}
          >
            {petName} is {walkActivity || "idle"}
          </strong>
        </div>

        <p style={{ lineHeight: "1.6" }}>
          {displayMessage(walkMessage || "Bruno is enjoying her outdoor adventure!")}
        </p>
      </section>
    </div>
  );
}

export default WalkDashboard;
