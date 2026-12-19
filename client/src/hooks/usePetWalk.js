import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

import {
  WALK_SETTINGS,
  WALK_START_POSITION,
  WALK_LOCATIONS,
  WALK_KEYS,
  INITIAL_WALK_STATS,
  clampWalkPosition,
  getWalkDistance,
  getWalkRotation,
  getRotationDifference,
  getNearestSniffLocation,
  calculateWalkEffects,
  calculateWalkXP,
  getLeashStatus,
  isNearWalkLocation,
} from "../utils/petWalk";

// ==========================================
// NEURALPET - INDEPENDENT WALKING CONTROLLER
// ==========================================

function usePetWalk() {
  const [isWalking, setIsWalking] = useState(false);
  const [walkActivity, setWalkActivity] = useState("idle");
  const [walkMessage, setWalkMessage] = useState(
    "Bruno is ready for a walk!"
  );

  const [walkStats, setWalkStats] = useState({
    ...INITIAL_WALK_STATS,
  });

  const [leashStatus, setLeashStatus] = useState(
    getLeashStatus(
      WALK_START_POSITION.owner,
      WALK_START_POSITION.pet
    )
  );

  const [nearbyLocation, setNearbyLocation] =
    useState(null);

  const [walkSummary, setWalkSummary] =
    useState(null);

  // ==========================================
  // MOVEMENT REFERENCES
  // ==========================================

  const ownerPosition = useRef({
    ...WALK_START_POSITION.owner,
  });

  const petPosition = useRef({
    ...WALK_START_POSITION.pet,
  });

  const ownerRotation = useRef(Math.PI);
  const petRotation = useRef(Math.PI);

  const destination = useRef(null);
  const interaction = useRef(null);

  const activeWalk = useRef(false);
  const activityRef = useRef("idle");

  const keysPressed = useRef(new Set());

  const touchDirection = useRef({
    x: 0,
    z: 0,
  });

  const runningRef = useRef(false);
  const activityTimer = useRef(0);
  const updateTimer = useRef(0);

  const exploredLocations = useRef(new Set());

  const statsRef = useRef({
    ...INITIAL_WALK_STATS,
  });

  const walkPhase = useRef(0);
  const returningHome = useRef(false);

  // ==========================================
  // UPDATE ACTIVITY
  // ==========================================

  const updateActivity = useCallback(
    (activity, message = null) => {
      if (activityRef.current !== activity) {
        activityRef.current = activity;
        setWalkActivity(activity);
      }

      if (message) {
        setWalkMessage(message);
      }
    },
    []
  );

  // ==========================================
  // START WALK
  // ==========================================

  const startWalk = useCallback(() => {
    ownerPosition.current = {
      ...WALK_START_POSITION.owner,
    };

    petPosition.current = {
      ...WALK_START_POSITION.pet,
    };

    ownerRotation.current = Math.PI;
    petRotation.current = Math.PI;

    statsRef.current = {
      ...INITIAL_WALK_STATS,
    };

    exploredLocations.current.clear();
    keysPressed.current.clear();

    destination.current = null;
    interaction.current = null;

    touchDirection.current = {
      x: 0,
      z: 0,
    };

    returningHome.current = false;
    runningRef.current = false;

    activityTimer.current = 0;
    updateTimer.current = 0;
    walkPhase.current = 0;

    activeWalk.current = true;

    setIsWalking(true);
    setWalkSummary(null);
    setNearbyLocation(null);

    setWalkStats({
      ...INITIAL_WALK_STATS,
    });

    setLeashStatus(
      getLeashStatus(
        ownerPosition.current,
        petPosition.current
      )
    );

    updateActivity(
      "idle",
      "Bruno is excited to explore the neighborhood!"
    );
  }, [updateActivity]);

  // ==========================================
  // STOP MOVEMENT
  // ==========================================

  const stopMovement = useCallback(() => {
    destination.current = null;
    interaction.current = null;

    keysPressed.current.clear();

    touchDirection.current = {
      x: 0,
      z: 0,
    };

    runningRef.current = false;
    returningHome.current = false;

    activityTimer.current = 0;

    updateActivity("idle");
  }, [updateActivity]);

  // ==========================================
  // CLICK OR TAP TO MOVE
  // ==========================================

  const moveTo = useCallback(
    (position) => {
      if (
        !activeWalk.current ||
        interaction.current ||
        activityTimer.current > 0
      ) {
        return false;
      }

      if (
        !position ||
        !Number.isFinite(position.x) ||
        !Number.isFinite(position.z)
      ) {
        return false;
      }

      destination.current =
        clampWalkPosition(position);

      returningHome.current = false;

      updateActivity(
        "walking",
        "Bruno is following you."
      );

      return true;
    },
    [updateActivity]
  );

  // ==========================================
  // TOUCHSCREEN MOVEMENT
  // ==========================================

  const setTouchMovement = useCallback(
    (x, z) => {
      if (
        !activeWalk.current ||
        interaction.current ||
        activityTimer.current > 0
      ) {
        return;
      }

      touchDirection.current = {
        x: Number.isFinite(x) ? x : 0,
        z: Number.isFinite(z) ? z : 0,
      };

      if (x !== 0 || z !== 0) {
        destination.current = null;
        returningHome.current = false;
      }
    },
    []
  );

  const stopTouchMovement = useCallback(() => {
    touchDirection.current = {
      x: 0,
      z: 0,
    };
  }, []);

  // ==========================================
  // RUNNING
  // ==========================================

  const setRunning = useCallback((value) => {
    runningRef.current = Boolean(value);
  }, []);

  // ==========================================
  // KEYBOARD CONTROLS
  // ==========================================

  useEffect(() => {
    const supportedKeys = Object.values(
      WALK_KEYS
    ).flat();

    function normalizeKey(key) {
      return key.length === 1
        ? key.toLowerCase()
        : key;
    }

    function handleKeyDown(event) {
      if (!activeWalk.current) return;

      const tagName =
        event.target?.tagName?.toLowerCase();

      if (
        ["input", "textarea", "select"].includes(
          tagName
        ) ||
        event.target?.isContentEditable
      ) {
        return;
      }

      const key = normalizeKey(event.key);

      if (!supportedKeys.includes(key)) return;

      event.preventDefault();

      if (WALK_KEYS.stop.includes(key)) {
        stopMovement();
        return;
      }

      if (
        interaction.current ||
        activityTimer.current > 0
      ) {
        return;
      }

      keysPressed.current.add(key);

      if (!WALK_KEYS.run.includes(key)) {
        destination.current = null;
        returningHome.current = false;
      }
    }

    function handleKeyUp(event) {
      keysPressed.current.delete(
        normalizeKey(event.key)
      );
    }

    function handleBlur() {
      keysPressed.current.clear();

      touchDirection.current = {
        x: 0,
        z: 0,
      };

      runningRef.current = false;
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    window.addEventListener(
      "keyup",
      handleKeyUp
    );

    window.addEventListener(
      "blur",
      handleBlur
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      window.removeEventListener(
        "keyup",
        handleKeyUp
      );

      window.removeEventListener(
        "blur",
        handleBlur
      );
    };
  }, [stopMovement]);

  // ==========================================
  // INDEPENDENT OUTDOOR INTERACTIONS
  // ==========================================

  const requestInteraction = useCallback(
    (kind, location) => {
      if (
        !activeWalk.current ||
        !location ||
        !Number.isFinite(location.x) ||
        !Number.isFinite(location.z)
      ) {
        return false;
      }

      const durations = {
        sniffing:
          WALK_SETTINGS.sniffDuration / 1000,

        resting:
          WALK_SETTINGS.restDuration / 1000,

        drinking: 4,
      };

      if (!(kind in durations)) {
        return false;
      }

      stopMovement();

      // Owner waits away from the object.
      const ownerTarget = clampWalkPosition(
        location.ownerTarget || {
          x: location.x,
          z: location.z + 3.2,
        }
      );

      // Bruno approaches the object independently.
      const petTarget = clampWalkPosition(
        location.petTarget || {
          x: location.x,
          z: location.z + 1.0,
        }
      );

      interaction.current = {
        kind,
        location,
        ownerTarget,
        petTarget,
        duration: durations[kind],
        stage: "approaching",
      };

      updateActivity(
        "approaching",
        "Walking towards the activity area."
      );

      return true;
    },
    [stopMovement, updateActivity]
  );

  // ==========================================
  // SNIFFING
  // ==========================================

  const startSniffing = useCallback(
    (location) => {
      const target =
        location ||
        getNearestSniffLocation(
          petPosition.current,
          4
        ) ||
        getNearestSniffLocation(
          ownerPosition.current,
          4
        );

      if (!target) {
        setWalkMessage(
          "Choose a nearby tree or flower bed."
        );

        return false;
      }

      return requestInteraction(
        "sniffing",
        target
      );
    },
    [requestInteraction]
  );

  // ==========================================
  // RESTING
  // ==========================================

  const startResting = useCallback(() => {
    return requestInteraction(
      "resting",
      WALK_LOCATIONS.restingArea
    );
  }, [requestInteraction]);

  // ==========================================
  // DRINKING WATER
  // ==========================================

  const startWaterBreak = useCallback(() => {
    return requestInteraction(
      "drinking",
      WALK_LOCATIONS.waterStation
    );
  }, [requestInteraction]);

  // ==========================================
  // RECORD TOILET BREAKS
  // ==========================================

  const recordToiletBreak = useCallback(() => {
    statsRef.current.toiletBreaks += 1;

    setWalkStats({
      ...statsRef.current,
    });
  }, []);

  // ==========================================
  // RECORD WASTE CLEANUP
  // ==========================================

  const recordWasteCleanup = useCallback(() => {
    statsRef.current.wasteCleaned += 1;

    setWalkStats({
      ...statsRef.current,
    });
  }, []);

  // ==========================================
  // FINISH WALK
  // ==========================================

  const finishWalk = useCallback(() => {
    if (!activeWalk.current) return null;

    const stats = {
      ...statsRef.current,
    };

    const effects = calculateWalkEffects(
      stats.activeSeconds
    );

    const experiencePoints = calculateWalkXP(
      stats.distance,
      stats.activeSeconds,
      stats.exploredLocations
    );

    const summary = {
      ...stats,
      experiencePoints,
      effects,
      completedAt: new Date().toISOString(),
    };

    activeWalk.current = false;

    stopMovement();

    setIsWalking(false);
    setWalkSummary(summary);
    setWalkStats(summary);

    updateActivity(
      "idle",
      "Great walk! Bruno enjoyed spending time with you."
    );

    return summary;
  }, [stopMovement, updateActivity]);

  // ==========================================
  // RETURN HOME
  // ==========================================

  const returnHome = useCallback(() => {
    if (!activeWalk.current) return false;

    stopMovement();

    returningHome.current = true;

    destination.current = {
      x: WALK_LOCATIONS.home.x,
      z: WALK_LOCATIONS.home.z,
    };

    updateActivity(
      "returning",
      "Bruno is walking back home."
    );

    return true;
  }, [stopMovement, updateActivity]);

  // ==========================================
  // SMOOTH ROTATION
  // ==========================================

  function rotateTowards(
    currentRotation,
    targetRotation,
    delta
  ) {
    const difference = getRotationDifference(
      currentRotation,
      targetRotation
    );

    const maximumStep =
      WALK_SETTINGS.rotationSpeed * delta;

    return (
      currentRotation +
      Math.sign(difference) *
        Math.min(
          Math.abs(difference),
          maximumStep
        )
    );
  }

  // ==========================================
  // INDEPENDENT CHARACTER MOVEMENT
  // ==========================================

  function moveCharacter(
    positionRef,
    rotationRef,
    target,
    speed,
    delta,
    stopDistance = 0.08
  ) {
    const current = positionRef.current;

    const distance = getWalkDistance(
      current,
      target
    );

    if (distance <= stopDistance) {
      return 0;
    }

    const directionX =
      (target.x - current.x) / distance;

    const directionZ =
      (target.z - current.z) / distance;

    const targetRotation = Math.atan2(
      directionX,
      directionZ
    );

    rotationRef.current = rotateTowards(
      rotationRef.current,
      targetRotation,
      delta
    );

    const step = Math.min(
      speed * delta,
      distance - stopDistance
    );

    const nextPosition = clampWalkPosition({
      x: current.x + directionX * step,
      z: current.z + directionZ * step,
    });

    positionRef.current = nextPosition;

    return getWalkDistance(
      current,
      nextPosition
    );
  }

  // ==========================================
  // UPDATE WALKING STATISTICS
  // ==========================================

  function recordMovement(
    petDistance,
    delta,
    running = false
  ) {
    if (petDistance <= 0.0001) return;

    walkPhase.current +=
      delta * (running ? 13 : 8);

    statsRef.current.distance += petDistance;
    statsRef.current.activeSeconds += delta;

    statsRef.current.steps = Math.floor(
      statsRef.current.distance / 0.35
    );
  }

  function refreshDashboard(delta) {
    updateTimer.current += delta;

    if (updateTimer.current < 0.25) return;

    updateTimer.current = 0;

    setNearbyLocation(
      getNearestSniffLocation(
        petPosition.current,
        2.5
      )
    );

    setLeashStatus(
      getLeashStatus(
        ownerPosition.current,
        petPosition.current
      )
    );

    statsRef.current.experiencePoints =
      calculateWalkXP(
        statsRef.current.distance,
        statsRef.current.activeSeconds,
        statsRef.current.exploredLocations
      );

    setWalkStats({
      ...statsRef.current,
    });
  }

  // ==========================================
  // MAIN WALKING UPDATE
  // ==========================================

  function updateWalk(delta) {
    const dt = Math.min(
      Math.max(delta, 0),
      0.05
    );

    function getMovementState(
      ownerMoving = false,
      petMoving = false
    ) {
      return {
        owner: {
          ...ownerPosition.current,
          rotation: ownerRotation.current,
          isMoving: ownerMoving,
        },

        pet: {
          ...petPosition.current,
          rotation: petRotation.current,
          isMoving: petMoving,
          walkPhase: walkPhase.current,
        },

        activity: activityRef.current,

        leash: getLeashStatus(
          ownerPosition.current,
          petPosition.current
        ),
      };
    }

    if (!activeWalk.current) {
      return getMovementState();
    }

    statsRef.current.duration += dt;

    // ======================================
    // AUTOMATIC RETURN HOME
    // ======================================

    if (
      statsRef.current.duration >=
        WALK_SETTINGS.maximumWalkMinutes * 60 &&
      !returningHome.current
    ) {
      returnHome();
    }

    // ======================================
    // INDEPENDENT INTERACTION MOVEMENT
    // ======================================

    if (interaction.current) {
      const task = interaction.current;

      let ownerStep = 0;
      let petStep = 0;

      // Stage 1:
      // Owner approaches a waiting position.
      // Bruno follows the owner normally.

      if (task.stage === "approaching") {
        const leashDistance = getWalkDistance(
          ownerPosition.current,
          petPosition.current
        );

        if (
          leashDistance <
          WALK_SETTINGS.maximumLeashLength
        ) {
          ownerStep = moveCharacter(
            ownerPosition,
            ownerRotation,
            task.ownerTarget,
            WALK_SETTINGS.ownerWalkSpeed,
            dt
          );
        }

        const distanceToOwner = getWalkDistance(
          petPosition.current,
          ownerPosition.current
        );

        if (
          distanceToOwner >
          WALK_SETTINGS.minimumFollowDistance
        ) {
          petStep = moveCharacter(
            petPosition,
            petRotation,
            ownerPosition.current,
            distanceToOwner >
              WALK_SETTINGS.leashLength
              ? WALK_SETTINGS.petRunSpeed
              : WALK_SETTINGS.petWalkSpeed,
            dt,
            WALK_SETTINGS.minimumFollowDistance
          );
        }

        if (
          getWalkDistance(
            ownerPosition.current,
            task.ownerTarget
          ) <= 0.12
        ) {
          task.stage = "positioning";

          updateActivity(
            "positioning",
            "Bruno is approaching the activity."
          );
        }
      }

      // Stage 2:
      // Owner remains stationary.
      // Bruno moves towards her own destination.

      else if (task.stage === "positioning") {
        petStep = moveCharacter(
          petPosition,
          petRotation,
          task.petTarget,
          WALK_SETTINGS.petWalkSpeed,
          dt
        );

        if (
          getWalkDistance(
            petPosition.current,
            task.petTarget
          ) <= 0.12
        ) {
          task.stage = "facing";
        }
      }

      // Stage 3:
      // Bruno turns towards the interactive object.

      else if (task.stage === "facing") {
        const targetAngle = getWalkRotation(
          petPosition.current,
          task.location
        );

        petRotation.current = rotateTowards(
          petRotation.current,
          targetAngle,
          dt
        );

        const difference = Math.abs(
          getRotationDifference(
            petRotation.current,
            targetAngle
          )
        );

        if (difference <= 0.12) {
          interaction.current = null;

          activityTimer.current =
            task.duration;

          if (task.kind === "sniffing") {
            exploredLocations.current.add(
              task.location.id ??
                `${task.location.x},${task.location.z}`
            );

            statsRef.current.exploredLocations =
              exploredLocations.current.size;
          }

          let message = "";

          if (task.kind === "drinking") {
            message =
              "Bruno is drinking fresh water.";
          } else if (task.kind === "resting") {
            message =
              "Bruno is taking a comfortable rest.";
          } else {
            message =
              task.location.message ||
              "Bruno is exploring the scent.";
          }

          updateActivity(
            task.kind,
            message
          );
        }
      }

      recordMovement(
        petStep,
        dt,
        false
      );

      refreshDashboard(dt);

      return getMovementState(
        ownerStep > 0.0001,
        petStep > 0.0001
      );
    }

    // ======================================
    // PERFORM OUTDOOR ACTIVITIES
    // ======================================

    if (activityTimer.current > 0) {
      activityTimer.current -= dt;

      if (activityTimer.current <= 0) {
        const completedActivity =
          activityRef.current;

        activityTimer.current = 0;

        if (
          completedActivity === "drinking"
        ) {
          statsRef.current.waterBreaks += 1;
        }

        let message =
          "Bruno is ready to continue walking.";

        if (
          completedActivity === "sniffing"
        ) {
          message =
            "Bruno finished exploring the scent.";
        }

        if (
          completedActivity === "drinking"
        ) {
          message =
            "Bruno feels refreshed!";
        }

        if (
          completedActivity === "resting"
        ) {
          message =
            "Bruno has finished resting.";
        }

        updateActivity(
          "idle",
          message
        );
      }

      refreshDashboard(dt);

      return getMovementState();
    }

    // ======================================
    // DETERMINE MOVEMENT DIRECTION
    // ======================================

    let directionX =
      touchDirection.current.x;

    let directionZ =
      touchDirection.current.z;

    const pressed = keysPressed.current;

    const hasKey = (keys) =>
      keys.some((key) => pressed.has(key));

    if (hasKey(WALK_KEYS.forward)) {
      directionZ -= 1;
    }

    if (hasKey(WALK_KEYS.backward)) {
      directionZ += 1;
    }

    if (hasKey(WALK_KEYS.left)) {
      directionX -= 1;
    }

    if (hasKey(WALK_KEYS.right)) {
      directionX += 1;
    }

    const manualMovement =
      directionX !== 0 ||
      directionZ !== 0;

    if (
      !manualMovement &&
      destination.current
    ) {
      directionX =
        destination.current.x -
        ownerPosition.current.x;

      directionZ =
        destination.current.z -
        ownerPosition.current.z;

      const remainingDistance =
        Math.hypot(
          directionX,
          directionZ
        );

      if (remainingDistance < 0.12) {
        destination.current = null;

        directionX = 0;
        directionZ = 0;
      }
    }

    const directionLength = Math.hypot(
      directionX,
      directionZ
    );

    if (directionLength > 0) {
      directionX /= directionLength;
      directionZ /= directionLength;
    }

    // ======================================
    // DETERMINE WALKING SPEED
    // ======================================

    const running =
      runningRef.current ||
      hasKey(WALK_KEYS.run);

    let ownerSpeed = running
      ? WALK_SETTINGS.ownerRunSpeed
      : WALK_SETTINGS.ownerWalkSpeed;

    const currentLeashDistance =
      getWalkDistance(
        ownerPosition.current,
        petPosition.current
      );

    if (
      currentLeashDistance >=
      WALK_SETTINGS.maximumLeashLength
    ) {
      ownerSpeed = 0;
    }

    // ======================================
    // MOVE OWNER
    // ======================================

    const previousOwnerPosition = {
      ...ownerPosition.current,
    };

    if (directionLength > 0) {
      let movementStep =
        ownerSpeed * dt;

      if (
        destination.current &&
        !manualMovement
      ) {
        movementStep = Math.min(
          movementStep,
          getWalkDistance(
            ownerPosition.current,
            destination.current
          )
        );
      }

      ownerPosition.current =
        clampWalkPosition({
          x:
            ownerPosition.current.x +
            directionX * movementStep,

          z:
            ownerPosition.current.z +
            directionZ * movementStep,
        });

      const targetRotation = Math.atan2(
        directionX,
        directionZ
      );

      ownerRotation.current =
        rotateTowards(
          ownerRotation.current,
          targetRotation,
          dt
        );
    }

    const ownerDistance = getWalkDistance(
      previousOwnerPosition,
      ownerPosition.current
    );

    const ownerMoving =
      ownerDistance > 0.0001;

    // ======================================
    // BRUNO FOLLOWS OWNER
    // ======================================

    const previousPetPosition = {
      ...petPosition.current,
    };

    const distanceToOwner =
      getWalkDistance(
        petPosition.current,
        ownerPosition.current
      );

    // Use a shorter distance when returning
    // home so both characters reach the gate.

    const followDistance =
      returningHome.current
        ? 0.9
        : WALK_SETTINGS.minimumFollowDistance;

    if (
      distanceToOwner > followDistance
    ) {
      const petSpeed =
        running ||
        distanceToOwner >
          WALK_SETTINGS.leashLength
          ? WALK_SETTINGS.petRunSpeed
          : WALK_SETTINGS.petWalkSpeed;

      moveCharacter(
        petPosition,
        petRotation,
        ownerPosition.current,
        petSpeed,
        dt,
        followDistance
      );
    }

    const petDistance = getWalkDistance(
      previousPetPosition,
      petPosition.current
    );

    const petMoving =
      petDistance > 0.0001;

    // ======================================
    // UPDATE WALKING ANIMATION
    // ======================================

    recordMovement(
      petDistance,
      dt,
      running
    );

    // ======================================
    // UPDATE CURRENT ACTIVITY
    // ======================================

    if (returningHome.current) {
      updateActivity("returning");
    } else if (ownerMoving || petMoving) {
      updateActivity(
        running ? "running" : "walking"
      );
    } else {
      updateActivity("idle");
    }

    // ======================================
    // UPDATE DASHBOARD
    // ======================================

    refreshDashboard(dt);

    // ======================================
    // ARRIVE HOME
    // ======================================

    if (
      returningHome.current &&
      isNearWalkLocation(
        ownerPosition.current,
        WALK_LOCATIONS.home,
        0.3
      ) &&
      isNearWalkLocation(
        petPosition.current,
        WALK_LOCATIONS.home,
        1.5
      )
    ) {
      finishWalk();

      return getMovementState();
    }

    return getMovementState(
      ownerMoving,
      petMoving
    );
  }

  // ==========================================
  // EXPOSE WALKING CONTROLLER
  // ==========================================

  return {
    isWalking,
    walkActivity,
    walkMessage,
    walkStats,
    leashStatus,
    nearbyLocation,
    walkSummary,

    ownerPosition,
    petPosition,
    ownerRotation,
    petRotation,

    startWalk,
    finishWalk,
    returnHome,

    moveTo,
    stopMovement,

    setTouchMovement,
    stopTouchMovement,
    setRunning,

    requestInteraction,
    startSniffing,
    startResting,
    startWaterBreak,

    recordToiletBreak,
    recordWasteCleanup,

    updateWalk,
  };
}

export default usePetWalk;