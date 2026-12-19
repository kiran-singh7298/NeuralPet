import {
  getEnvironmentConfig,
  isPositionBlocked,
  isPathClear,
  getDistance,
} from "./petMovement";

const GRID_SIZE = 0.2;
const MAX_ITERATIONS = 10000;

const DIRECTIONS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

// Convert world position into grid coordinates
function toGrid(position) {
  return {
    x: Math.round(position.x / GRID_SIZE),
    z: Math.round(position.z / GRID_SIZE),
  };
}

// Convert grid coordinates into world position
function toWorld(node) {
  return {
    x: node.x * GRID_SIZE,
    z: node.z * GRID_SIZE,
  };
}

// Unique identifier for each grid node
function getKey(node) {
  return `${node.x},${node.z}`;
}

// Estimated distance to destination
function heuristic(a, b) {
  return Math.hypot(
    a.x - b.x,
    a.z - b.z
  );
}

// Check whether a grid position is safe
function isWalkable(
  node,
  ignoredObstacles,
  environment
) {
  return !isPositionBlocked(
    toWorld(node),
    ignoredObstacles,
    environment
  );
}

// Reconstruct the calculated path
function reconstructPath(current, cameFrom) {
  const path = [toWorld(current)];

  let key = getKey(current);

  while (cameFrom.has(key)) {
    current = cameFrom.get(key);

    path.unshift(toWorld(current));

    key = getKey(current);
  }

  return path;
}

// Remove unnecessary waypoints
function simplifyPath(
  path,
  ignoredObstacles,
  environment
) {
  if (path.length <= 2) return path;

  const simplified = [path[0]];

  let currentIndex = 0;

  while (currentIndex < path.length - 1) {
    let nextIndex = path.length - 1;

    while (nextIndex > currentIndex + 1) {
      if (
        isPathClear(
          path[currentIndex],
          path[nextIndex],
          ignoredObstacles,
          environment
        )
      ) {
        break;
      }

      nextIndex--;
    }

    simplified.push(path[nextIndex]);

    currentIndex = nextIndex;
  }

  return simplified;
}

// Find a nearby safe grid position
function findNearestWalkable(
  position,
  ignoredObstacles,
  environment
) {
  const center = toGrid(position);

  let best = null;
  let bestDistance = Infinity;

  for (let radius = 0; radius <= 5; radius++) {
    for (let x = -radius; x <= radius; x++) {
      for (let z = -radius; z <= radius; z++) {
        const node = {
          x: center.x + x,
          z: center.z + z,
        };

        if (
          !isWalkable(
            node,
            ignoredObstacles,
            environment
          )
        ) {
          continue;
        }

        const world = toWorld(node);

        const distance = getDistance(
          position,
          world
        );

        if (
          distance < bestDistance &&
          isPathClear(
            position,
            world,
            ignoredObstacles,
            environment
          )
        ) {
          best = node;
          bestDistance = distance;
        }
      }
    }

    if (best) return best;
  }

  return null;
}

// Main environment-aware A* pathfinding function
export function findPath(
  start,
  destination,
  ignoredObstacles = [],
  environment = "indoor"
) {
  if (
    !start ||
    !destination ||
    !Number.isFinite(start.x) ||
    !Number.isFinite(start.z) ||
    !Number.isFinite(destination.x) ||
    !Number.isFinite(destination.z)
  ) {
    return [];
  }

  // Select the correct environment boundaries
  const { bounds } =
    getEnvironmentConfig(environment);

  const target = {
    x: Math.max(
      bounds.minX,
      Math.min(
        bounds.maxX,
        destination.x
      )
    ),

    z: Math.max(
      bounds.minZ,
      Math.min(
        bounds.maxZ,
        destination.z
      )
    ),
  };

  // Reject blocked destinations
  if (
    isPositionBlocked(
      target,
      ignoredObstacles,
      environment
    )
  ) {
    return [];
  }

  // Use a direct route when possible
  if (
    isPathClear(
      start,
      target,
      ignoredObstacles,
      environment
    )
  ) {
    return [target];
  }

  // Find safe starting and ending grid nodes
  const startNode = findNearestWalkable(
    start,
    ignoredObstacles,
    environment
  );

  const goalNode = findNearestWalkable(
    target,
    ignoredObstacles,
    environment
  );

  if (!startNode || !goalNode) {
    return [];
  }

  const startKey = getKey(startNode);
  const goalKey = getKey(goalNode);

  const openSet = [startNode];

  const openKeys = new Set([startKey]);
  const closedSet = new Set();

  const cameFrom = new Map();

  const gScore = new Map();
  const fScore = new Map();

  gScore.set(startKey, 0);

  fScore.set(
    startKey,
    heuristic(startNode, goalNode)
  );

  let iterations = 0;

  while (
    openSet.length > 0 &&
    iterations < MAX_ITERATIONS
  ) {
    iterations++;

    // Select the most promising node
    openSet.sort(
      (a, b) =>
        (fScore.get(getKey(a)) ?? Infinity) -
        (fScore.get(getKey(b)) ?? Infinity)
    );

    const current = openSet.shift();

    const currentKey = getKey(current);

    openKeys.delete(currentKey);

    // Destination reached
    if (currentKey === goalKey) {
      const path = reconstructPath(
        current,
        cameFrom
      );

      path.unshift({ ...start });
      path.push({ ...target });

      const simplified = simplifyPath(
        path,
        ignoredObstacles,
        environment
      );

      return simplified.slice(1);
    }

    closedSet.add(currentKey);

    // Explore neighbouring grid positions
    for (const [dx, dz] of DIRECTIONS) {
      const neighbour = {
        x: current.x + dx,
        z: current.z + dz,
      };

      const neighbourKey = getKey(neighbour);

      if (closedSet.has(neighbourKey)) {
        continue;
      }

      if (
        !isWalkable(
          neighbour,
          ignoredObstacles,
          environment
        )
      ) {
        continue;
      }

      // Prevent diagonal corner cutting
      if (dx !== 0 && dz !== 0) {
        const horizontal = {
          x: current.x + dx,
          z: current.z,
        };

        const vertical = {
          x: current.x,
          z: current.z + dz,
        };

        if (
          !isWalkable(
            horizontal,
            ignoredObstacles,
            environment
          ) ||
          !isWalkable(
            vertical,
            ignoredObstacles,
            environment
          )
        ) {
          continue;
        }
      }

      // Check the entire movement segment
      if (
        !isPathClear(
          toWorld(current),
          toWorld(neighbour),
          ignoredObstacles,
          environment
        )
      ) {
        continue;
      }

      const movementCost = Math.hypot(dx, dz);

      const tentativeScore =
        (gScore.get(currentKey) ?? Infinity) +
        movementCost;

      if (
        tentativeScore >=
        (gScore.get(neighbourKey) ?? Infinity)
      ) {
        continue;
      }

      cameFrom.set(neighbourKey, current);

      gScore.set(
        neighbourKey,
        tentativeScore
      );

      fScore.set(
        neighbourKey,
        tentativeScore +
          heuristic(neighbour, goalNode)
      );

      if (!openKeys.has(neighbourKey)) {
        openSet.push(neighbour);
        openKeys.add(neighbourKey);
      }
    }
  }

  // No safe route available
  return [];
}