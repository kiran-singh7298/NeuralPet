// ==========================================
// NEURALPET - OUTDOOR WALKING CONFIGURATION
// ==========================================

// Walking settings
export const WALK_SETTINGS = {
  ownerWalkSpeed: 1.8,
  ownerRunSpeed: 3.2,

  petWalkSpeed: 2.0,
  petRunSpeed: 3.5,

  leashLength: 3.5,
  maximumLeashLength: 4.5,
  minimumFollowDistance: 2.5,

  rotationSpeed: 5,

  recommendedWalkMinutes: 5,
  maximumWalkMinutes: 15,

  sniffDuration: 3000,
  restDuration: 5000,

  distancePerWorldUnit: 1,
};

// Neighborhood boundaries
export const NEIGHBORHOOD_BOUNDS = {
  minX: -18,
  maxX: 18,
  minZ: -22,
  maxZ: 22,
};

// Starting positions
export const WALK_START_POSITION = {
  owner: {
    x: 0,
    z: 18,
  },

  pet: {
    x: 3.2,
    z: 18,
  },
};

// Important neighborhood locations
export const WALK_LOCATIONS = {
  home: {
    name: "Bruno's Home",
    x: 0,
    z: 18,
    icon: "🏡",
  },

  footpath: {
    name: "Neighborhood Footpath",
    x: -5,
    z: 5,
    icon: "🐾",
  },

  dogPark: {
    name: "Dog Park",
    x: 10,
    z: -12,
    icon: "🌳",
  },

  waterStation: {
    name: "Water Station",
    x: 12,
    z: -10,
    icon: "💧",
  },

  pottyArea: {
    name: "Outdoor Potty Area",
    x: 14,
    z: -16,
    icon: "🌿",
  },

  restingArea: {
    name: "Resting Area",
    x: 8,
    z: -8,
    icon: "🪑",
  },
};

// Places Bruno can explore
export const SNIFF_LOCATIONS = [
  {
    id: 1,
    name: "Neighborhood Tree",
    x: -7,
    z: 10,
    message: "Bruno discovered an interesting scent!",
  },

  {
    id: 2,
    name: "Flower Garden",
    x: -8,
    z: -5,
    message: "Bruno is curiously sniffing the flowers.",
  },

  {
    id: 3,
    name: "Park Tree",
    x: 10,
    z: -16,
    message: "Bruno is exploring new scents.",
  },

  {
    id: 4,
    name: "Grass Patch",
    x: 13,
    z: -8,
    message: "Bruno is enjoying the fresh grass.",
  },

  {
    id: 5,
    name: "Park Entrance",
    x: 7,
    z: -5,
    message: "Bruno is excited to explore the park!",
  },
];

// Exercise effects for each simulated minute
export const WALK_EFFECTS_PER_MINUTE = {
  happiness: 4,
  bond: 2,
  energy: -4,
  stress: -3,
  hunger: 2,
  thirst: 3,
  cleanliness: -1,
};

// Supported walking activities
export const WALK_ACTIVITIES = {
  idle: {
    name: "Standing",
    icon: "🐶",
  },

  walking: {
    name: "Walking",
    icon: "🐾",
  },

  running: {
    name: "Running",
    icon: "🏃",
  },

  sniffing: {
    name: "Exploring Scents",
    icon: "🐽",
  },

  resting: {
    name: "Resting",
    icon: "😌",
  },

  drinking: {
    name: "Drinking Water",
    icon: "💧",
  },

  urinating: {
    name: "Peeing",
    icon: "💧",
  },

  pooping: {
    name: "Pooping",
    icon: "💩",
  },

  returning: {
    name: "Returning Home",
    icon: "🏡",
  },
};

// Keyboard movement controls
export const WALK_KEYS = {
  forward: ["w", "ArrowUp"],
  backward: ["s", "ArrowDown"],
  left: ["a", "ArrowLeft"],
  right: ["d", "ArrowRight"],
  run: ["Shift"],
  stop: [" "],
};

// Limit a number to a specified range
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// Keep positions inside neighborhood boundaries
export function clampWalkPosition(position) {
  return {
    x: clamp(
      position.x,
      NEIGHBORHOOD_BOUNDS.minX,
      NEIGHBORHOOD_BOUNDS.maxX
    ),

    z: clamp(
      position.z,
      NEIGHBORHOOD_BOUNDS.minZ,
      NEIGHBORHOOD_BOUNDS.maxZ
    ),
  };
}

// Calculate distance between two positions
export function getWalkDistance(positionA, positionB) {
  return Math.hypot(
    positionB.x - positionA.x,
    positionB.z - positionA.z
  );
}

// Calculate the direction Bruno should face
export function getWalkRotation(from, to) {
  return Math.atan2(
    to.x - from.x,
    to.z - from.z
  );
}

// Calculate the shortest rotation difference
export function getRotationDifference(
  currentRotation,
  targetRotation
) {
  return Math.atan2(
    Math.sin(targetRotation - currentRotation),
    Math.cos(targetRotation - currentRotation)
  );
}

// Find the closest exploration point
export function getNearestSniffLocation(
  position,
  maximumDistance = 2
) {
  let nearest = null;
  let nearestDistance = maximumDistance;

  for (const location of SNIFF_LOCATIONS) {
    const distance = getWalkDistance(
      position,
      location
    );

    if (distance <= nearestDistance) {
      nearest = location;
      nearestDistance = distance;
    }
  }

  return nearest;
}

// Check whether Bruno is near a location
export function isNearWalkLocation(
  position,
  location,
  radius = 2
) {
  return (
    getWalkDistance(position, location) <= radius
  );
}

// Calculate exercise benefits
export function calculateWalkEffects(activeSeconds) {
  const minutes = Math.max(0, activeSeconds) / 60;

  const effects = {};

  for (const [stat, value] of Object.entries(
    WALK_EFFECTS_PER_MINUTE
  )) {
    effects[stat] = Math.round(value * minutes);
  }

  return effects;
}

// Calculate leash tension
export function getLeashStatus(ownerPosition, petPosition) {
  const distance = getWalkDistance(
    ownerPosition,
    petPosition
  );

  if (distance >= WALK_SETTINGS.maximumLeashLength) {
    return {
      status: "tight",
      distance,
      color: "#DC3545",
      message: "Slow down! Bruno needs to catch up.",
    };
  }

  if (distance >= WALK_SETTINGS.leashLength) {
    return {
      status: "extended",
      distance,
      color: "#F59E0B",
      message: "Bruno is following you.",
    };
  }

  return {
    status: "relaxed",
    distance,
    color: "#4F9145",
    message: "Bruno is walking comfortably.",
  };
}

// Calculate walking experience points
export function calculateWalkXP(
  distance,
  activeSeconds,
  exploredLocations = 0
) {
  const distanceXP = Math.floor(
    Math.max(0, distance) / 5
  );

  const timeXP = Math.floor(
    Math.max(0, activeSeconds) / 30
  );

  const explorationXP =
    Math.max(0, exploredLocations) * 5;

  return distanceXP + timeXP + explorationXP;
}

// Format walking duration
export function formatWalkDuration(seconds) {
  const totalSeconds = Math.floor(
    Math.max(0, seconds)
  );

  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

// Format walking distance
export function formatWalkDistance(distance) {
  const meters =
    Math.max(0, distance) *
    WALK_SETTINGS.distancePerWorldUnit;

  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }

  return `${meters.toFixed(1)} m`;
}

// Initial walking statistics
export const INITIAL_WALK_STATS = {
  distance: 0,
  duration: 0,
  activeSeconds: 0,
  steps: 0,
  exploredLocations: 0,
  toiletBreaks: 0,
  wasteCleaned: 0,
  waterBreaks: 0,
  experiencePoints: 0,
};