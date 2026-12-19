import { useRef } from "react";

import {
  MOVEMENT_SETTINGS,
  ROOM_LOCATIONS,
  getEnvironmentConfig,
  getRandomDestination,
  getRandomIdleTime,
  getDistance,
  getTargetRotation,
  isPathClear,
} from "../utils/petMovement";

import { findPath } from "../utils/petPathfinding";

function usePetMovement(environment = "indoor") {
  const position = useRef({
    x: 0,
    z: 0,
  });

  const rotation = useRef(0);
  const destination = useRef(null);

  const movementState = useRef("idle");

  const idleTimer = useRef(
    getRandomIdleTime()
  );

  const walkPhase = useRef(0);

  // Current environment configuration
  const { bounds } =
    getEnvironmentConfig(environment);

  const isIndoor = environment === "indoor";

  // Pathfinding references
  const path = useRef([]);
  const waypointIndex = useRef(0);
  const ignoredObstacles = useRef([]);

  // Remember whether Bruno is inside her bed
  const insideBed = useRef(false);

  // Calculate a safe path
  function moveTo(target) {
    if (
      !target ||
      !Number.isFinite(target.x) ||
      !Number.isFinite(target.z)
    ) {
      return false;
    }

    const safeTarget = {
      x: Math.max(
        bounds.minX,
        Math.min(bounds.maxX, target.x)
      ),

      z: Math.max(
        bounds.minZ,
        Math.min(bounds.maxZ, target.z)
      ),
    };

    // Bed entry and exit only apply indoors
    const goingToBed =
      isIndoor &&
      getDistance(
        safeTarget,
        ROOM_LOCATIONS.bed
      ) < 0.2;

    const leavingBed =
      isIndoor &&
      (
        insideBed.current ||
        getDistance(
          position.current,
          ROOM_LOCATIONS.bed
        ) < 2.2
      );

    const ignored =
      goingToBed || leavingBed
        ? ["bed"]
        : [];

    // Calculate a path in the current environment
    const calculatedPath = findPath(
      position.current,
      safeTarget,
      ignored,
      environment
    );

    if (!calculatedPath.length) {
      console.warn(
        "Bruno could not find a safe path:",
        safeTarget,
        "Environment:",
        environment
      );

      stopMovement();

      return false;
    }

    destination.current = safeTarget;
    path.current = calculatedPath;
    waypointIndex.current = 0;
    ignoredObstacles.current = ignored;

    movementState.current = "turning";

    return true;
  }

  // Stop walking and return to idle
  function stopMovement() {
    destination.current = null;
    path.current = [];
    waypointIndex.current = 0;
    ignoredObstacles.current = [];

    movementState.current = "idle";

    idleTimer.current = getRandomIdleTime();
  }

  // Finish the current route
  function finishMovement() {
    insideBed.current =
      isIndoor &&
      getDistance(
        position.current,
        ROOM_LOCATIONS.bed
      ) < 0.2;

    stopMovement();
  }

  // Move to the next waypoint
  function nextWaypoint() {
    waypointIndex.current += 1;

    if (
      waypointIndex.current >=
      path.current.length
    ) {
      finishMovement();
    } else {
      movementState.current = "turning";
    }
  }

  // Update movement during each animation frame
  function updateMovement(
    delta,
    paused = false
  ) {
    const dt = Math.min(
      Math.max(delta, 0),
      0.05
    );

    // Pause movement during interactions
    if (paused) {
      return {
        ...position.current,
        rotation: rotation.current,
        isWalking: false,
        walkPhase: walkPhase.current,
        state: "paused",
      };
    }

    // Independent exploration
    if (movementState.current === "idle") {
      idleTimer.current -= Math.min(
        Math.max(delta, 0),
        0.25
      );

      if (idleTimer.current <= 0) {
        const randomTarget =
          getRandomDestination(
            position.current,
            environment
          );

        const started = moveTo(randomTarget);

        if (!started) {
          idleTimer.current =
            getRandomIdleTime();
        }
      }
    }

    const currentWaypoint =
      path.current[waypointIndex.current];

    // Turn towards the current waypoint
    if (
      movementState.current === "turning" &&
      currentWaypoint
    ) {
      const distance = getDistance(
        position.current,
        currentWaypoint
      );

      if (distance < 0.001) {
        nextWaypoint();
      } else {
        const targetAngle = getTargetRotation(
          position.current,
          currentWaypoint
        );

        const angleDifference = Math.atan2(
          Math.sin(
            targetAngle - rotation.current
          ),
          Math.cos(
            targetAngle - rotation.current
          )
        );

        const rotationStep =
          MOVEMENT_SETTINGS.rotationSpeed *
          dt;

        if (
          Math.abs(angleDifference) <=
          rotationStep
        ) {
          rotation.current = targetAngle;

          movementState.current = "walking";
        } else {
          rotation.current +=
            Math.sign(angleDifference) *
            rotationStep;
        }
      }
    }

    // Walk along the calculated route
    if (
      movementState.current === "walking"
    ) {
      const waypoint =
        path.current[waypointIndex.current];

      if (!waypoint) {
        finishMovement();
      } else {
        const distance = getDistance(
          position.current,
          waypoint
        );

        if (distance < 0.001) {
          nextWaypoint();
        } else {
          const directionX =
            (waypoint.x - position.current.x) /
            distance;

          const directionZ =
            (waypoint.z - position.current.z) /
            distance;

          const step = Math.min(
            MOVEMENT_SETTINGS.walkSpeed * dt,
            distance
          );

          const nextPosition = {
            x:
              position.current.x +
              directionX * step,

            z:
              position.current.z +
              directionZ * step,
          };

          // Check obstacles in the current environment
          const safeMovement = isPathClear(
            position.current,
            nextPosition,
            ignoredObstacles.current,
            environment
          );

          if (!safeMovement) {
            const originalTarget =
              destination.current;

            if (originalTarget) {
              moveTo(originalTarget);
            } else {
              stopMovement();
            }
          } else {
            position.current.x =
              nextPosition.x;

            position.current.z =
              nextPosition.z;

            walkPhase.current += dt * 8;

            // Reach the exact waypoint
            if (step >= distance - 0.001) {
              position.current.x = waypoint.x;
              position.current.z = waypoint.z;

              nextWaypoint();
            }
          }
        }
      }
    }

    return {
      ...position.current,

      rotation: rotation.current,

      isWalking:
        movementState.current === "walking",

      walkPhase: walkPhase.current,

      state: movementState.current,
    };
  }

  return {
    updateMovement,
    moveTo,
    stopMovement,
    position,
    rotation,
    movementState,
  };
}

export default usePetMovement;