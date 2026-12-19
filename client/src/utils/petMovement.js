// Indoor movement boundaries
export const ROOM_BOUNDS = {
  minX: -4.1,
  maxX: 4.1,
  minZ: -4.1,
  maxZ: 4.1,
};

// Outdoor movement boundaries
export const BACKYARD_BOUNDS = {
  minX: -4.1,
  maxX: 4.1,
  minZ: -4.1,
  maxZ: 4.1,
};

// Bruno's movement settings
export const MOVEMENT_SETTINGS = {
  walkSpeed: 0.8,
  runSpeed: 1.8,
  rotationSpeed: 4,
  arrivalDistance: 0.15,
  minIdleTime: 3,
  maxIdleTime: 7,
  petRadius: 0.65,
};

// Indoor activity destinations
export const ROOM_LOCATIONS = {
  center: { x: 0, z: 0 },

  foodBowl: { x: -3, z: 3.05 },

  waterBowl: { x: -2, z: 3.05 },

  bed: { x: 2.8, z: -2.8 },

  tennisBall: { x: 2.8, z: 0.3 },

  chewToy: { x: 2.4, z: 3.7 },

  outdoorDoor: { x: -3.6, z: -0.5 },
};

// Outdoor activity destinations
export const BACKYARD_LOCATIONS = {
  center: { x: 0, z: 0 },

  homeEntrance: { x: 0, z: -3.3 },

  pottyArea: { x: 2.8, z: 2.5 },

  peeSpot: { x: 2.5, z: 2.3 },

  poopSpot: { x: 3.1, z: 2.3 },

  tennisBall: { x: -2.5, z: 0.3 },

  waterBowl: { x: -2.8, z: -0.3 },

  walkingGate: { x: 0, z: 3.7 },
};

// Indoor obstacles
export const ROOM_OBSTACLES = [
  {
    name: "foodBowl",
    x: -3,
    z: 1.8,
    radius: 0.42,
  },
  {
    name: "waterBowl",
    x: -2,
    z: 1.8,
    radius: 0.42,
  },
  {
    name: "bed",
    x: 2.8,
    z: -2.8,
    radius: 1.55,
  },
  {
    name: "plant",
    x: 4,
    z: -4.3,
    radius: 0.4,
  },
  {
    name: "tennisBall",
    x: 2.8,
    z: 1.5,
    radius: 0.23,
  },
  {
    name: "chewToy",
    x: 2.4,
    z: 2.5,
    radius: 0.4,
  },
  {
    name: "sofa",
    type: "rectangle",
    x: -2.3,
    z: -3.5,
    width: 3.3,
    depth: 1.7,
  },
];

// Outdoor obstacles
export const BACKYARD_OBSTACLES = [
  {
    name: "leftTree",
    x: -3.8,
    z: -3.7,
    radius: 0.35,
  },
  {
    name: "rightTree",
    x: 3.8,
    z: -3.7,
    radius: 0.35,
  },
  {
    name: "outdoorBall",
    x: -2.5,
    z: 1.5,
    radius: 0.23,
  },
  {
    name: "outdoorWaterBowl",
    x: -2.8,
    z: -1.5,
    radius: 0.42,
  },
  {
    name: "houseWall",
    type: "rectangle",
    x: 0,
    z: -4.7,
    width: 3,
    depth: 0.3,
  },
  {
    name: "pottyLeftBorder",
    type: "rectangle",
    x: 1.55,
    z: 2.5,
    width: 0.15,
    depth: 2.5,
  },
  {
    name: "pottyRightBorder",
    type: "rectangle",
    x: 4.05,
    z: 2.5,
    width: 0.15,
    depth: 2.5,
  },
  {
    name: "pottyBackBorder",
    type: "rectangle",
    x: 2.8,
    z: 3.75,
    width: 2.5,
    depth: 0.15,
  },
];

// Indoor exploration destinations
export const EXPLORE_POINTS = [
  { x: 0, z: 0 },
  { x: -1.5, z: 0 },
  { x: 1.5, z: 0 },
  { x: 0, z: 2 },
  { x: 0.8, z: 3 },
  { x: -1.5, z: -0.8 },
  { x: 0, z: -1.5 },
];

// Outdoor exploration destinations
export const BACKYARD_EXPLORE_POINTS = [
  { x: 0, z: 0 },
  { x: -1.5, z: 0 },
  { x: 1.5, z: 0 },
  { x: 0, z: 2 },
  { x: -1.5, z: 3 },
  { x: 2.5, z: -1.5 },
  { x: 0, z: -2.5 },
  { x: -1.5, z: -2.5 },
  { x: 3, z: -0.5 },
];

// Environment configurations
export const ENVIRONMENTS = {
  indoor: {
    bounds: ROOM_BOUNDS,
    locations: ROOM_LOCATIONS,
    obstacles: ROOM_OBSTACLES,
    explorePoints: EXPLORE_POINTS,
  },

  outdoor: {
    bounds: BACKYARD_BOUNDS,
    locations: BACKYARD_LOCATIONS,
    obstacles: BACKYARD_OBSTACLES,
    explorePoints: BACKYARD_EXPLORE_POINTS,
  },
};

// Get the current environment configuration
export function getEnvironmentConfig(
  environment = "indoor"
) {
  return (
    ENVIRONMENTS[environment] ||
    ENVIRONMENTS.indoor
  );
}

// Check whether a position is inside the environment
export function isInsideRoom(
  position,
  environment = "indoor"
) {
  const { bounds } =
    getEnvironmentConfig(environment);

  return (
    position.x >= bounds.minX &&
    position.x <= bounds.maxX &&
    position.z >= bounds.minZ &&
    position.z <= bounds.maxZ
  );
}

// Check whether Bruno would collide with an object
export function isPositionBlocked(
  position,
  ignoredObstacles = [],
  environment = "indoor"
) {
  if (!isInsideRoom(position, environment)) {
    return true;
  }

  const petRadius = MOVEMENT_SETTINGS.petRadius;

  const { obstacles } =
    getEnvironmentConfig(environment);

  return obstacles.some((obstacle) => {
    if (ignoredObstacles.includes(obstacle.name)) {
      return false;
    }

    // Rectangular obstacles
    if (obstacle.type === "rectangle") {
      const nearestX = Math.max(
        obstacle.x - obstacle.width / 2,
        Math.min(
          position.x,
          obstacle.x + obstacle.width / 2
        )
      );

      const nearestZ = Math.max(
        obstacle.z - obstacle.depth / 2,
        Math.min(
          position.z,
          obstacle.z + obstacle.depth / 2
        )
      );

      return (
        Math.hypot(
          position.x - nearestX,
          position.z - nearestZ
        ) < petRadius
      );
    }

    // Circular obstacles
    const distance = Math.hypot(
      position.x - obstacle.x,
      position.z - obstacle.z
    );

    return distance < obstacle.radius + petRadius;
  });
}

// Check whether a walking path is clear
export function isPathClear(
  start,
  end,
  ignoredObstacles = [],
  environment = "indoor"
) {
  const distance = getDistance(start, end);

  const steps = Math.max(
    1,
    Math.ceil(distance / 0.1)
  );

  for (let i = 1; i <= steps; i++) {
    const progress = i / steps;

    const position = {
      x: start.x + (end.x - start.x) * progress,
      z: start.z + (end.z - start.z) * progress,
    };

    if (
      isPositionBlocked(
        position,
        ignoredObstacles,
        environment
      )
    ) {
      return false;
    }
  }

  return true;
}

// Select a safe exploration destination
export function getRandomDestination(
  currentPosition,
  environment = "indoor"
) {
  const { explorePoints, locations } =
    getEnvironmentConfig(environment);

  const availablePoints = explorePoints.filter(
    (point) =>
      getDistance(currentPosition, point) > 1 &&
      !isPositionBlocked(
        point,
        [],
        environment
      )
  );

  if (!availablePoints.length) {
    return { ...locations.center };
  }

  return {
    ...availablePoints[
      Math.floor(
        Math.random() * availablePoints.length
      )
    ],
  };
}

// Random resting duration
export function getRandomIdleTime() {
  const {
    minIdleTime,
    maxIdleTime,
  } = MOVEMENT_SETTINGS;

  return (
    minIdleTime +
    Math.random() *
      (maxIdleTime - minIdleTime)
  );
}

// Calculate distance
export function getDistance(position, target) {
  return Math.hypot(
    target.x - position.x,
    target.z - position.z
  );
}

// Calculate facing direction
export function getTargetRotation(
  position,
  target
) {
  return Math.atan2(
    target.x - position.x,
    target.z - position.z
  );
}