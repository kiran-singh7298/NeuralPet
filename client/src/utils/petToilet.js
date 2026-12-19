// Initial toilet needs
export const INITIAL_TOILET_NEEDS = {
  bladder: 15,
  bowel: 10,
};

// Simulation settings
export const TOILET_SETTINGS = {
  bladderIncreasePerMinute: 3,
  bowelIncreasePerMinute: 2,

  drinkingIncrease: 20,
  feedingIncrease: 15,

  warningThreshold: 60,
  urgentThreshold: 85,
  accidentThreshold: 100,
};

// Keep values between 0 and 100
function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

// Increase toilet needs over time
export function updateToiletNeeds(needs, delta) {
  const minutes = Math.max(0, delta) / 60;

  return {
    bladder: clamp(
      needs.bladder +
        TOILET_SETTINGS.bladderIncreasePerMinute *
          minutes
    ),

    bowel: clamp(
      needs.bowel +
        TOILET_SETTINGS.bowelIncreasePerMinute *
          minutes
    ),
  };
}

// Update needs after care activities
export function applyToiletEffects(needs, activity) {
  const updated = { ...needs };

  if (activity === "feed") {
    updated.bowel = clamp(
      updated.bowel +
        TOILET_SETTINGS.feedingIncrease
    );
  }

  if (activity === "drink") {
    updated.bladder = clamp(
      updated.bladder +
        TOILET_SETTINGS.drinkingIncrease
    );
  }

  return updated;
}

// Determine urgency
export function getToiletUrgency(value) {
  if (value >= TOILET_SETTINGS.accidentThreshold) {
    return "accident";
  }

  if (value >= TOILET_SETTINGS.urgentThreshold) {
    return "urgent";
  }

  if (value >= TOILET_SETTINGS.warningThreshold) {
    return "warning";
  }

  return "comfortable";
}

// Determine Bruno's current toilet requirement
export function getToiletStatus(needs) {
  const type =
    needs.bladder >= needs.bowel
      ? "urinate"
      : "poop";

  const value =
    type === "urinate"
      ? needs.bladder
      : needs.bowel;

  const urgency = getToiletUrgency(value);

  const messages = {
    comfortable: "Bruno is comfortable.",
    warning: "Bruno may need a toilet break soon.",
    urgent: "Bruno needs to go outside!",
    accident: "Bruno cannot hold it any longer!",
  };

  return {
    type,
    value,
    urgency,
    needsToilet: urgency !== "comfortable",
    message: messages[urgency],
  };
}

// Relieve bladder or bowel
export function relieveToiletNeed(needs, type) {
  const updated = { ...needs };

  if (type === "urinate") {
    updated.bladder = 0;
  }

  if (type === "poop") {
    updated.bowel = 0;
  }

  return updated;
}