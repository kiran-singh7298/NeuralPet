import {
  HeartPulse,
  Smile,
  Zap,
  Sparkles,
  Utensils,
  Droplets,
  Heart,
  Brain,
} from "lucide-react";

const STAT_CONFIG = [
  {
    key: "health",
    label: "Health",
    icon: HeartPulse,
    color: "#41965A",
  },
  {
    key: "happiness",
    label: "Happiness",
    icon: Smile,
    color: "#D6A437",
  },
  {
    key: "energy",
    label: "Energy",
    icon: Zap,
    color: "#D99A36",
  },
  {
    key: "cleanliness",
    label: "Cleanliness",
    icon: Sparkles,
    color: "#519CB9",
  },
  {
    key: "hunger",
    label: "Hunger",
    icon: Utensils,
    color: "#C18B55",
    reverse: true,
  },
  {
    key: "thirst",
    label: "Thirst",
    icon: Droplets,
    color: "#498ECC",
    reverse: true,
  },
  {
    key: "bond",
    label: "Bond",
    icon: Heart,
    color: "#D7799B",
  },
  {
    key: "stress",
    label: "Stress",
    icon: Brain,
    color: "#9B83BE",
    reverse: true,
  },
];

function getStatus(value, reverse, key) {
  if (key === "bond") {
    if (value >= 80) return "Strong";
    if (value >= 40) return "Growing";
    return "Developing";
  }

  const condition = reverse ? 100 - value : value;

  if (condition >= 75) return "Excellent";
  if (condition >= 50) return "Good";
  if (condition >= 25) return "Needs attention";

  return "Critical";
}

function PetStats({ stats, petName, level, experience }) {
  if (!stats) return null;

  return (
    <section className="pet-stats-panel">
      <div className="pet-stats-header">
        <div>
          <h2>{petName}'s Vital Statistics</h2>
          <p>Monitor your companion's daily wellbeing.</p>
        </div>

        <div className="pet-level-badge">
          Level {level || 1}
        </div>
      </div>

      <div className="pet-stats-grid">
        {STAT_CONFIG.map((item) => {
          const Icon = item.icon;

          const value = Math.max(
            0,
            Math.min(100, Number(stats[item.key]) || 0)
          );

          const condition = item.reverse
            ? 100 - value
            : value;

          const barColor =
            item.key === "bond"
              ? item.color
              : condition <= 25
                ? "#DC3545"
                : condition <= 50
                  ? "#F59E0B"
                  : item.color;

          return (
            <div
              className="pet-stat-card"
              key={item.key}
            >
              <div className="pet-stat-heading">
                <div className="pet-stat-label">
                  <Icon
                    size={21}
                    color={item.color}
                  />

                  <span>{item.label}</span>
                </div>

                <strong>{Math.round(value)}%</strong>
              </div>

              <div
                className="pet-stat-track"
                role="progressbar"
                aria-label={item.label}
                aria-valuenow={value}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="pet-stat-fill"
                  style={{
                    width: `${value}%`,
                    background: barColor,
                  }}
                />
              </div>

              <div className="pet-stat-status">
                {getStatus(
                  value,
                  item.reverse,
                  item.key
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="pet-experience">
        <div className="pet-experience-heading">
          <strong>Experience Progress</strong>

          <span>{experience || 0} Total XP</span>
        </div>

        <div className="pet-stat-track">
          <div
            className="pet-stat-fill"
            style={{
              width: `${(experience || 0) % 100}%`,
              background: "#B47B43",
            }}
          />
        </div>

        <p>
          {100 - ((experience || 0) % 100)} XP
          remaining until Level {(level || 1) + 1}
        </p>
      </div>

      <div className="pet-stats-note">
        Keep hunger, thirst and stress low.
        Maintain high health, happiness, energy,
        cleanliness and bond through regular care.
      </div>
    </section>
  );
}

export default PetStats;