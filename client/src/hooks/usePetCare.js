import { useRef, useState } from "react";

import { getCareActivity } from "../utils/petCare";

function usePetCare(environment = "indoor") {
  const activityRef = useRef(null);
  const phaseRef = useRef("idle");
  const elapsedRef = useRef(0);
  const progressRef = useRef(0);
  const animationRef = useRef(null);
  const travelElapsedRef = useRef(0);

  const [careState, setCareState] = useState({
    activity: null,
    phase: "idle",
    animation: null,
    message: "",
    progress: 0,
  });

  // Reset activity references
  function resetActivity() {
    activityRef.current = null;
    phaseRef.current = "idle";
    elapsedRef.current = 0;
    progressRef.current = 0;
    animationRef.current = null;
    travelElapsedRef.current = 0;
  }

  // Handle unsuccessful activities
  function failCare(activityName, message) {
    resetActivity();

    setCareState({
      activity: activityName,
      phase: "failed",
      animation: null,
      message,
      progress: 0,
    });

    return false;
  }

  // Start a care activity
  function startCare(activityName, moveTo) {
    // Prevent overlapping activities
    if (activityRef.current) {
      return false;
    }

    const activity = getCareActivity(activityName);

    if (!activity) {
      return failCare(
        activityName,
        "This activity is not available."
      );
    }

    // Check whether the activity is allowed here
    const requiredEnvironment =
      activity.environment || "indoor";

    if (requiredEnvironment !== environment) {
      return failCare(
        activityName,
        requiredEnvironment === "outdoor"
          ? "Take Bruno outside first."
          : "Take Bruno inside first."
      );
    }

    if (
      activity.destination &&
      typeof moveTo !== "function"
    ) {
      return failCare(
        activityName,
        "Bruno's movement is unavailable."
      );
    }

    activityRef.current = {
      id: activityName,
      ...activity,
    };

    elapsedRef.current = 0;
    progressRef.current = 0;
    travelElapsedRef.current = 0;
    animationRef.current = null;

    if (activity.destination) {
      // Calculate the walking route
      const movementStarted = moveTo(
        activity.destination
      );

      // Prevent Bruno from getting stuck
      if (!movementStarted) {
        return failCare(
          activityName,
          "Bruno could not find a safe path. Please try again."
        );
      }

      phaseRef.current = "moving";

      setCareState({
        activity: activityName,
        phase: "moving",
        animation: null,
        message: activity.startMessage,
        progress: 0,
      });
    } else {
      phaseRef.current = "performing";
      animationRef.current = activity.animation;

      setCareState({
        activity: activityName,
        phase: "performing",
        animation: activity.animation,
        message: activity.actionMessage,
        progress: 0,
      });
    }

    return true;
  }

  // Update the activity during each frame
  function updateCare(
    delta,
    movement,
    onComplete,
    paused = false
  ) {
    const activity = activityRef.current;

    if (!activity) {
      return {
        active: false,
        phase: "idle",
        animation: null,
        progress: 0,
      };
    }

    const dt = Math.min(
      Math.max(delta, 0),
      0.1
    );

    const isToiletActivity =
      activity.id === "urinate" ||
      activity.id === "poop";

    // Wait until Bruno reaches her destination
    if (
      phaseRef.current === "moving" &&
      movement
    ) {
      if (!paused) {
        travelElapsedRef.current += dt * 1000;
      }

      const distance = Math.hypot(
        activity.destination.x - movement.x,
        activity.destination.z - movement.z
      );

      if (
        distance <= 0.16 &&
        movement.state === "idle"
      ) {
        phaseRef.current = "performing";
        elapsedRef.current = 0;

        // Toilet activities begin with sniffing
        animationRef.current =
          isToiletActivity
            ? "toilet_sniffing"
            : activity.animation;

        setCareState({
          activity: activity.id,
          phase: "performing",
          animation: animationRef.current,
          message: isToiletActivity
            ? activity.sniffMessage
            : activity.actionMessage,
          progress: 0,
        });
      } else if (
        !paused &&
        (
          (
            movement.state === "idle" &&
            distance > 0.16
          ) ||
          travelElapsedRef.current >= 60000
        )
      ) {
        // Stop an unsuccessful activity
        failCare(
          activity.id,
          "Bruno could not reach her destination. Please try again."
        );

        return {
          active: false,
          phase: "failed",
          animation: null,
          progress: 0,
        };
      }
    }

    // Perform the care animation
    if (
      phaseRef.current === "performing" &&
      !paused
    ) {
      elapsedRef.current += dt * 1000;

      let currentAnimation = activity.animation;
      let currentMessage = activity.actionMessage;

      // Toilet animation stages
      if (isToiletActivity) {
        const sniffDuration =
          activity.sniffDuration || 0;

        if (
          elapsedRef.current < sniffDuration
        ) {
          currentAnimation = "toilet_sniffing";
          currentMessage = activity.sniffMessage;
        } else {
          currentAnimation = activity.animation;
          currentMessage = activity.actionMessage;
        }
      }

      const progress = Math.min(
        elapsedRef.current / activity.duration,
        1
      );

      const percentage = Math.floor(
        progress * 100
      );

      const animationChanged =
        animationRef.current !== currentAnimation;

      animationRef.current = currentAnimation;

      // Update React only when necessary
      if (
        percentage !== progressRef.current ||
        animationChanged
      ) {
        progressRef.current = percentage;

        setCareState({
          activity: activity.id,
          phase: "performing",
          animation: currentAnimation,
          message: currentMessage,
          progress: percentage,
        });
      }

      // Finish the activity
      if (progress >= 1) {
        const completedActivity = {
          ...activity,

          completedPosition: movement
            ? {
                x: movement.x,
                z: movement.z,
              }
            : activity.destination,
        };

        resetActivity();

        setCareState({
          activity: completedActivity.id,
          phase: "completed",
          animation: null,
          message: completedActivity.completeMessage,
          progress: 100,
          position:
            completedActivity.completedPosition,
        });

        onComplete?.(completedActivity);

        return {
          active: false,
          activity: completedActivity.id,
          phase: "completed",
          animation: null,
          progress: 100,
          position:
            completedActivity.completedPosition,
        };
      }
    }

    return {
      active: true,
      activity: activity.id,
      phase: phaseRef.current,

      animation:
        phaseRef.current === "performing"
          ? animationRef.current
          : null,

      progress: progressRef.current,
    };
  }

  // Cancel the current activity
  function cancelCare(stopMovement) {
    if (!activityRef.current) return;

    resetActivity();

    stopMovement?.();

    setCareState({
      activity: null,
      phase: "idle",
      animation: null,
      message: "Activity cancelled.",
      progress: 0,
    });
  }

  // Check whether Bruno is busy
  function isBusy() {
    return activityRef.current !== null;
  }

  return {
    careState,
    startCare,
    updateCare,
    cancelCare,
    isBusy,
    activityRef,
    phaseRef,
  };
}

export default usePetCare;