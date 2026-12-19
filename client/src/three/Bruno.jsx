import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";

import { getPetReaction } from "../utils/petReactions";
import usePetting from "../hooks/usePetting";
import usePetMovement from "../hooks/usePetMovement";
import usePetCare from "../hooks/usePetCare";

const CARE_TARGETS = {
  feed: [-3, 1.8],
  drink: [-2, 1.8],
  sleep: [3, -2.8],
  play: [2.8, 1.5],
  chew: [2.4, 2.5],
};

function Bruno({
  petName = "Bruno",
  petGender = "female",
  onPettingChange,
  onPetInteraction,
  trainingAction = null,
  onTrainingAnimationCompleted,
  careRequest,
  onCareStateChange,
  environment = "indoor",
  walkController = null,
}) {
  const neighborhoodMode = environment === "neighborhood" && walkController !== null;
  const displayMessage = (message = "") => {
  const isMale = petGender?.toLowerCase() === "male";

  return message
    .replace(/\bher\b/g, isMale ? "his" : "her")
    .replace(/\bGood girl\b/g, isMale ? "Good boy" : "Good girl")
    .replace(/\bBruno\b/g, () => petName);
};
  const rootRef = useRef();
  const modelRef = useRef();
  const bodyRef = useRef();
  const chestRef = useRef();
  const tailRef = useRef();
  const headRef = useRef();

  const leftEarRef = useRef();
  const rightEarRef = useRef();

  const leftEyeRef = useRef();
  const rightEyeRef = useRef();

  const tongueRef = useRef();
  const mouthRef = useRef();
  const pawRefs = useRef([]);

  const nextBlink = useRef(3);
  const blinkStart = useRef(-1);

  const reactionRef = useRef(null);
  const reactionStart = useRef(0);
  const clockTime = useRef(0);
  const lastTouch = useRef(-10);
  const selectedPaw = useRef(0);
  const trainingRef = useRef(null);
  const lastTrainingId = useRef(null);
  const trainingStart = useRef(0);
  const trainingBallRef = useRef();
  const barkAudioRef = useRef(null);

  useEffect(() => {
    return () => {
      barkAudioRef.current?.pause();
      barkAudioRef.current = null;
    };
  }, []);

  const [reaction, setReaction] = useState(null);

  // Movement controller
  const {
    updateMovement,
    moveTo,
    stopMovement,
    rotation,
  } = usePetMovement(environment);

  // Care activity controller
  const {
    careState,
    startCare,
    updateCare,
    isBusy,
    phaseRef,
    activityRef,
  } = usePetCare(environment);

  const lastRequest = useRef(null);
  const careTime = useRef(0);

  const statusCallback = useRef(onCareStateChange);

  useEffect(() => {
    statusCallback.current = onCareStateChange;
  }, [onCareStateChange]);

  useEffect(() => {
    statusCallback.current?.(careState);
  }, [careState]);

  // Receive activity requests from PetScene
  useEffect(() => {
    if (
      neighborhoodMode ||
      !careRequest ||
      lastRequest.current === careRequest.id
    ) {
      return;
    }

    lastRequest.current = careRequest.id;

    if (startCare(careRequest.activity, moveTo)) {
      reactionRef.current = null;
      setReaction(null);
      careTime.current = 0;
    }
  }, [careRequest, startCare, moveTo, neighborhoodMode]);

  useEffect(() => {
    if (!trainingAction || neighborhoodMode ||
        lastTrainingId.current === trainingAction.id) return;
    lastTrainingId.current = trainingAction.id;
    if (isBusy()) {
      onTrainingAnimationCompleted?.(
        trainingAction.id,
        false
      );
      return;
    }
    const action = String(trainingAction.action).toLowerCase().replaceAll(" ", "_");
    reactionRef.current = null;
    setReaction(null);
    const durations = {
      stay: 5,
      come: 12,
      fetch: 25,
      roll_over: 4,
      spin: 3,
      lie_down: 4,
      shake: 4,
      bark: 3
    };

    trainingRef.current = {
      id: trainingAction.id,
      action,
      duration: durations[action] ?? 3,
      stage: "start"
    };

    stopMovement();
    trainingStart.current = clockTime.current;

    if (action === "bark") {
      const barkSound = new Audio("/sounds/bark.mp3");
      barkSound.volume = 0.65;
      barkAudioRef.current = barkSound;

      barkSound.play().catch((error) => {
        console.warn("Bark audio could not play:", error);
      });
    }
  }, [
    trainingAction,
    neighborhoodMode,
    isBusy,
    stopMovement,
    onTrainingAnimationCompleted
  ]);

  const fur = "#C58A36";
  const lightFur = "#E8B86D";
  const darkFur = "#996022";

  const emotionIcons = {
    happy: "😊",
    affectionate: "🥰",
    curious: "🐶",
    relaxed: "😌",
    playful: "😄",
    uncertain: "😟",
    uncomfortable: "😣",
  };

  // Individual touch reactions
  function handleTouch(event, bodyPart, pawIndex = 0) {
    event.stopPropagation();

    if (neighborhoodMode || isBusy() || trainingRef.current) return;

    const now = clockTime.current;

    if (now - lastTouch.current < 0.8) return;

    const result = getPetReaction(bodyPart);

    if (!result) return;

    lastTouch.current = now;
    selectedPaw.current = pawIndex;

    reactionRef.current = result;
    reactionStart.current = now;

    setReaction(result);
    onPetInteraction?.(bodyPart);
  }

  // Continuous petting
  const {
    getPettingHandlers,
    isPetting,
    activeBodyPart,
  } = usePetting(handleTouch, onPettingChange);

  function interactionHandlers(bodyPart, pawIndex = 0) {
    return {
      ...getPettingHandlers(bodyPart),

      onPointerDown: (event) => {
        if (neighborhoodMode || isBusy() || trainingRef.current) {
          event.stopPropagation();
          return;
        }

        getPettingHandlers(bodyPart).onPointerDown(event);
      },

      onClick: (event) => {
        if (event.delta > 5) return;

        handleTouch(event, bodyPart, pawIndex);
      },
    };
  }

  // Main animation loop
  useFrame(({ clock }, delta) => {
    const time = clock.getElapsedTime();

    clockTime.current = time;

    let active = reactionRef.current;

    const elapsed = time - reactionStart.current;

    // Finish temporary reactions
    if (active && elapsed >= active.duration / 1000) {
      reactionRef.current = null;
      active = null;
      setReaction(null);
    }

    let animation = active?.animation || "idle";

    const strength = active
      ? Math.sin(
          Math.PI *
            Math.min(
              elapsed / (active.duration / 1000),
              1
            )
        )
      : 0;

    let training = trainingRef.current;
    const trainingElapsed = time - trainingStart.current;
    if (training) {
      const travelingAction =
        ["come", "fetch"].includes(training.action);

      const interrupted =
        isBusy() ||
        neighborhoodMode ||
        trainingAction?.id !== training.id;

      const expired =
        trainingElapsed >= training.duration;

      const completed =
        travelingAction
          ? training.stage === "done"
          : expired;

      if (interrupted || expired || completed) {
        const success =
          !interrupted && completed;

        const completedId = training.id;

        if (!isBusy() && travelingAction) {
          stopMovement();
        }

        if (barkAudioRef.current) {
          barkAudioRef.current.pause();
          barkAudioRef.current.currentTime = 0;
          barkAudioRef.current = null;
        }

        trainingRef.current = null;
        training = null;

        onTrainingAnimationCompleted?.(
          completedId,
          success
        );
      }
    }
    const trainingSitting = training?.action === "sit";

    const lying = training?.action === "lie_down";
    const shaking = training?.action === "shake";
    const rolling = training?.action === "roll_over";
    const spinning = training?.action === "spin";
    const barking = training?.action === "bark";

    const traveling =
      training?.action === "come" ||
      training?.action === "fetch";

    if (
      traveling &&
      training.stage === "start" &&
      rootRef.current
    ) {
      training.origin = {
        x: rootRef.current.position.x,
        z: rootRef.current.position.z
      };

      training.destination =
        training.action === "come"
          ? { x: 0, z: 1.6 }
          : environment === "outdoor"
            ? { x: -2.5, z: 0.3 }
            : { x: 2.8, z: 0.3 };

      training.stage = "outbound";
      moveTo(training.destination);
    }
    const trainingStaying = training?.action === "stay";
    const trainingJumping = training?.action === "jump";
    const trainingBlend = training ? Math.max(0, Math.min(1, trainingElapsed * 4, (training.duration - trainingElapsed) * 4)) : 0;
    const jumpStrength = trainingJumping ? Math.sin(Math.min(trainingElapsed / 1.2, 1) * Math.PI) : 0;

    // Pause movement during training, petting and care
    const movementPaused =
      isPetting.current ||
      Boolean(active) ||
      (Boolean(training) &&
        (!traveling ||
          training.stage === "pickup" ||
          training.stage === "done")) ||
      phaseRef.current === "performing";

    const walkFrame = neighborhoodMode
      ? walkController.updateWalk(delta)
      : null;

    const movement = neighborhoodMode
      ? {
          x: walkFrame.pet.x,
          z: walkFrame.pet.z,
          rotation: walkFrame.pet.rotation,
          isWalking: walkFrame.pet.isMoving,
          walkPhase: walkFrame.pet.walkPhase,
          state: walkFrame.pet.isMoving ? "walking" : "idle",
        }
      : updateMovement(delta, movementPaused);

    if (traveling && training.destination) {
      const distance = Math.hypot(
        movement.x - training.destination.x,
        movement.z - training.destination.z
      );

      if (
        training.stage === "outbound" &&
        distance < 0.25
      ) {
        stopMovement();

        training.stage =
          training.action === "fetch"
            ? "pickup"
            : "done";

        training.pickupTime = time;
      } else if (
        training.stage === "pickup" &&
        time - training.pickupTime > 0.8
      ) {
        training.stage = "returning";
        training.destination = training.origin;
        moveTo(training.origin);
      } else if (
        training.stage === "returning" &&
        distance < 0.25
      ) {
        stopMovement();
        training.stage = "done";
      }
    }

    const pickingUp =
      training?.action === "fetch" &&
      training.stage === "pickup";

    const carrying =
      training?.action === "fetch" &&
      ["returning", "done"].includes(training.stage);

    if (trainingBallRef.current) {
      trainingBallRef.current.visible = carrying;
    }

    // Turn towards the selected care object
    const target =
      CARE_TARGETS[activityRef.current?.id];

    let facing = true;

    if (
      !neighborhoodMode &&
      target &&
      movement.state === "idle" &&
      phaseRef.current === "moving"
    ) {
      const destination =
        activityRef.current.destination;

      const distance = Math.hypot(
        destination.x - movement.x,
        destination.z - movement.z
      );

      if (distance <= 0.16) {
        const targetAngle = Math.atan2(
          target[0] - movement.x,
          target[1] - movement.z
        );

        const difference = Math.atan2(
          Math.sin(targetAngle - rotation.current),
          Math.cos(targetAngle - rotation.current)
        );

        const step = Math.min(
          Math.abs(difference),
          delta * 4
        );

        rotation.current +=
          Math.sign(difference) * step;

        movement.rotation = rotation.current;

        facing =
          Math.abs(difference) <= step + 0.001;

        if (!facing) {
          stopMovement();
          movement.state = "turning";
        }
      }
    }

    // Update current care activity
    const care = neighborhoodMode
      ? { active: false, phase: "idle", animation: null }
      : updateCare(
      delta,
      movement,
      () => {
        stopMovement();
        careTime.current = 0;
      },
      isPetting.current || !facing
    );

    if (care.phase === "failed") {
      stopMovement();
      careTime.current = 0;
    }

    if (care.animation) {
      animation = care.animation;

      careTime.current += Math.min(delta, 0.1);
    }

    if (neighborhoodMode) {
      const outdoorAnimations = {
        sniffing: "toilet_sniffing",
        resting: "sleeping",
        drinking: "drinking",
        urinating: "urinating",
        pooping: "pooping",
      };
      const outdoorAnimation = outdoorAnimations[walkFrame.activity];
      if (outdoorAnimation) {
        animation = outdoorAnimation;
        careTime.current += Math.min(delta, 0.1);
      } else {
        careTime.current = 0;
      }
    }

    const running = neighborhoodMode && walkFrame.activity === "running";
    const t = careTime.current;

    // Existing care animations
    const eating = animation === "eating";
    const drinking = animation === "drinking";
    const sleeping = animation === "sleeping";
    const playing = animation === "playing";
    const chewing = animation === "chewing";
    const grooming = animation === "grooming";
    const bathing = animation === "bathing";

    // Toilet animations
    const toiletSniffing =
      animation === "toilet_sniffing";

    const urinating =
      animation === "urinating";

    const pooping =
      animation === "pooping";

    const squatting = urinating || pooping;

    const usingToilet =
      toiletSniffing || squatting;

    // Excitement when approaching toys
    const excited =
      ["chew", "play"].includes(
        activityRef.current?.id
      ) &&
      phaseRef.current === "moving";

    const walking = (!training || traveling) && movement.isWalking;
    const phase = movement.walkPhase;

    // Update Bruno's position and rotation
    if (rootRef.current) {
      rootRef.current.position.x = movement.x;
      rootRef.current.position.z = movement.z;

      rootRef.current.rotation.y =
        movement.rotation +
        (spinning
          ? Math.PI * 2 *
            Math.min(trainingElapsed / 2.5, 1)
          : 0);
    }

    // Body movement
    if (modelRef.current) {
      let targetHeight = 0;

      if (toiletSniffing) {
        targetHeight = -0.06;
      } else if (urinating) {
        targetHeight = -0.18;
      } else if (pooping) {
        targetHeight = -0.25;
      } else if (sleeping) {
        targetHeight = -0.12;
      } else if (chewing) {
        targetHeight = -0.12;
      } else if (excited) {
        targetHeight =
          Math.abs(Math.sin(time * 7)) * 0.18;
      } else if (playing) {
        targetHeight =
          Math.abs(Math.sin(t * 4)) * 0.23;
      } else if (walking) {
        targetHeight =
          Math.abs(Math.sin(phase)) * 0.045;
      }

      if (trainingSitting) targetHeight = -0.24 * trainingBlend;
      if (trainingStaying) targetHeight = 0;
      if (trainingJumping) targetHeight = jumpStrength * 0.95;

      if (lying) {
        targetHeight = -0.34 * trainingBlend;
      }

      if (rolling) {
        const rollAngle =
          Math.PI * 2 *
          Math.min(trainingElapsed / 3.5, 1);

        targetHeight =
          0.85 * (1 - Math.cos(rollAngle)) +
          0.55 * Math.abs(Math.sin(rollAngle));
      }

      if (shaking) {
        targetHeight = -0.12 * trainingBlend;
      }

      const targetTilt = excited
        ? Math.sin(time * 6) * 0.05
        : walking
          ? Math.sin(phase) * 0.025
          : animation === "belly_rub"
            ? 0.12 * strength
            : 0;

      const targetOffset =
        animation === "avoid_touch"
          ? -0.25 * strength
          : 0;

      const smoothing = Math.min(delta * 12, 1);

      // Lower rear body while squatting
      const targetPitch = trainingSitting ? -0.40 * trainingBlend : pooping
        ? -0.20
        : urinating
          ? -0.12
          : toiletSniffing
            ? 0.10
            : 0;

      modelRef.current.rotation.x +=
        (targetPitch -
          modelRef.current.rotation.x) *
        smoothing;

      modelRef.current.position.y +=
        (targetHeight -
          modelRef.current.position.y) *
        smoothing;

      if (rolling) {
        const angle =
          Math.PI * 2 *
          Math.min(trainingElapsed / 3.5, 1);

        modelRef.current.rotation.z =
          angle >= Math.PI
            ? angle - Math.PI * 2
            : angle;
      } else {
        modelRef.current.rotation.z +=
          (targetTilt -
            modelRef.current.rotation.z) *
          smoothing;
      }

      modelRef.current.position.z +=
        (targetOffset -
          modelRef.current.position.z) *
        smoothing;
    }

    // Affectionate petting
    const gentlePetting =
      isPetting.current &&
      ["head", "face", "chest", "back"].includes(
        activeBodyPart.current
      );

    // Natural breathing
    const breathing =
      Math.sin(time * (sleeping ? 0.9 : 2)) *
      0.018;

    if (bodyRef.current) {
      bodyRef.current.scale.set(
        1 + breathing,
        1 + breathing,
        1 + breathing
      );
    }

    if (chestRef.current) {
      chestRef.current.scale.set(
        0.7 + breathing,
        1 + breathing,
        0.6 + breathing
      );
    }

    // Tail animation
    let wagSpeed = walking ? 6 : 5;
    let wagAmount = walking ? 0.5 : 0.45;

    if (
      gentlePetting ||
      animation === "happy_wag" ||
      animation === "head_tilt" ||
      animation === "lean" ||
      animation === "belly_rub"
    ) {
      wagSpeed = 9;
      wagAmount = 0.75;
    }

    if (
      animation === "avoid_touch" ||
      animation === "paw_pull"
    ) {
      wagSpeed = 2;
      wagAmount = 0.1;
    }

    if (sleeping) {
      wagSpeed = 0;
      wagAmount = 0;
    }

    // Excited tail wagging
    if (playing || excited) {
      wagSpeed = 14;
      wagAmount = 0.95;
    }

    // Happy chewing tail movement
    if (chewing) {
      wagSpeed = 9;
      wagAmount = 0.65;
    }
    // Grooming and bathing tail movement
if (grooming) {
  wagSpeed = 8;
  wagAmount = 0.65;
}

if (bathing) {
  wagSpeed = 6;
  wagAmount = 0.4;
}
    // Focused tail movement while sniffing
    if (toiletSniffing) {
      wagSpeed = 3;
      wagAmount = 0.18;
    }

    // Reduce tail wagging while squatting
    if (squatting) {
      wagSpeed = 1;
      wagAmount = 0.04;
    }

    if (tailRef.current) {
      tailRef.current.rotation.y =
        Math.sin(time * wagSpeed) * wagAmount;

      const targetTailPitch = pooping
        ? 0.65
        : urinating
          ? 0.35
          : sleeping
            ? 0
            : excited
              ? Math.sin(time * 5) * 0.15
              : Math.sin(time * 2) * 0.06;

      tailRef.current.rotation.x +=
        (targetTailPitch -
          tailRef.current.rotation.x) *
        Math.min(delta * 8, 1);
    }

    // Natural head movement
    let headX = Math.sin(time * 1.1) * 0.04;
    let headY = Math.sin(time * 0.5) * 0.18;
    let headZ = Math.sin(time * 0.8) * 0.1;

    if (walking) {
      headX += Math.sin(phase) * 0.045;
      headY *= 0.4;
      headZ *= 0.4;
    }

    if (gentlePetting) {
      headZ += Math.sin(time * 1.5) * 0.12;
      headX -= 0.08;
    }

    // Emotional reactions
    switch (animation) {
      case "head_tilt":
        headZ += 0.3 * strength;
        headX -= 0.12 * strength;
        break;

      case "lean":
        headZ -= 0.3 * strength;
        headY += 0.15 * strength;
        break;

      case "sniff":
        headX -=
          Math.sin(elapsed * 12) * 0.12 * strength;

        headY +=
          Math.sin(elapsed * 5) * 0.15 * strength;
        break;

      case "ear_wiggle":
        headZ +=
          Math.sin(elapsed * 5) * 0.15 * strength;
        break;

      case "relax":
        headX += 0.15 * strength;
        break;

      case "happy_wag":
        headY +=
          Math.sin(elapsed * 5) * 0.15 * strength;
        break;

      case "belly_rub":
        headZ += 0.25 * strength;
        break;

      case "paw_pull":
        headX += 0.2 * strength;
        headY -= 0.2 * strength;
        break;

      case "avoid_touch":
        headY += 0.65 * strength;
        headX += 0.12 * strength;
        break;

      default:
        break;
    }
    // Relaxed grooming animation
if (grooming) {
  headX = -0.08;
  headY = Math.sin(t * 2) * 0.12;
  headZ = Math.sin(t * 3) * 0.15;
}

// Gentle bathing animation
if (bathing) {
  headX = Math.sin(t * 3) * 0.08;
  headY = Math.sin(t * 4) * 0.15;
  headZ = Math.sin(t * 5) * 0.08;
}
    // Eating and drinking animations
    if (eating || drinking) {
      headX =
        0.85 +
        Math.sin(t * (eating ? 9 : 12)) * 0.07;

      headY = 0;
      headZ = 0;
    }

    // Sleeping animation
    if (sleeping) {
      headX = 0.25;
      headY = 0;
      headZ = 0.12;
    }

    // Playing animation
    if (playing) {
      headX =
        0.18 + Math.sin(t * 5) * 0.18;
    }

    // Excited head movement
    if (excited) {
      headX -= 0.12;

      headZ +=
        Math.sin(time * 6) * 0.12;
    }

    // Dedicated chewing animation
    if (chewing) {
      headX =
        0.85 + Math.sin(t * 10) * 0.09;

      headY =
        Math.sin(t * 2) * 0.06;

      headZ =
        Math.sin(t * 3) * 0.04;
    }

    // Sniff the ground before using the potty
    if (toiletSniffing) {
      headX =
        0.95 + Math.sin(t * 12) * 0.07;

      headY =
        Math.sin(t * 4) * 0.22;

      headZ =
        Math.sin(t * 3) * 0.04;
    }

    // Focused head posture while squatting
    if (squatting) {
      headX = -0.08;
      headY = 0;
      headZ = 0;
    }

    if (lying) {
      headX = 0.25 * trainingBlend;
      headY = 0;
      headZ = 0;
    }

    if (barking) {
      headX =
        -0.22 *
        Math.abs(Math.sin(trainingElapsed * 9));
    }

    if (pickingUp) {
      headX = 0.85;
    }

    if (carrying) {
      headX = -0.08;
    }

    // Smooth head positioning
    if (headRef.current) {
      const low =
        eating || drinking || chewing;

      const targetY = lying
        ? 1.65 - 0.45 * trainingBlend
        : pickingUp
          ? 0.85
          : toiletSniffing
        ? 0.78
        : squatting
          ? 1.48
          : chewing
            ? 0.8
            : low
              ? 0.95
              : sleeping
                ? 1.05
                : excited
                  ? 1.72
                  : 1.65;

      const targetZ = toiletSniffing
        ? 0.85
        : chewing
          ? 0.78
          : low
            ? 0.72
            : sleeping
              ? 0.65
              : 0.45;

      const blend = Math.min(delta * 8, 1);

      headRef.current.position.y +=
        (targetY - headRef.current.position.y) *
        blend;

      headRef.current.position.z +=
        (targetZ - headRef.current.position.z) *
        blend;

      headRef.current.rotation.x +=
        (headX - headRef.current.rotation.x) *
        blend;

      headRef.current.rotation.y +=
        (headY - headRef.current.rotation.y) *
        blend;

      headRef.current.rotation.z +=
        (headZ - headRef.current.rotation.z) *
        blend;
    }

    // Ear movement
    let earSpeed = walking ? 5 : 1.8;
    let earAmount = walking ? 0.12 : 0.08;

    if (animation === "ear_wiggle") {
      earSpeed = 9;
      earAmount = 0.25;
    }

    if (sleeping) {
      earSpeed = 0.5;
      earAmount = 0.02;
    }

    if (playing || excited) {
      earSpeed = 10;
      earAmount = 0.25;
    }

    if (chewing) {
      earSpeed = 4;
      earAmount = 0.1;
    }

    if (toiletSniffing) {
      earSpeed = 3;
      earAmount = 0.08;
    }

    if (squatting) {
      earSpeed = 1;
      earAmount = 0.03;
    }

    if (leftEarRef.current) {
      leftEarRef.current.rotation.z =
        -0.25 +
        Math.sin(time * earSpeed) * earAmount;

      leftEarRef.current.rotation.x =
        Math.sin(time * 1.5) * 0.05;
    }

    if (rightEarRef.current) {
      rightEarRef.current.rotation.z =
        0.25 +
        Math.sin(time * earSpeed + 0.5) *
          earAmount;

      rightEarRef.current.rotation.x =
        Math.sin(time * 1.5 + 0.5) * 0.05;
    }

    // Automatic blinking
    if (
      time >= nextBlink.current &&
      blinkStart.current < 0
    ) {
      blinkStart.current = time;
    }

    let eyeScale = 1;

    if (blinkStart.current >= 0) {
      const blinkElapsed =
        time - blinkStart.current;

      const blinkDuration = 0.22;

      if (blinkElapsed < blinkDuration) {
        eyeScale =
          1 -
          Math.sin(
            (blinkElapsed / blinkDuration) *
              Math.PI
          ) * 0.95;
      } else {
        blinkStart.current = -1;

        nextBlink.current =
          time + 2.5 + Math.random() * 3.5;
      }
    }

    if (gentlePetting) {
      eyeScale = Math.min(eyeScale, 0.25);
    }

    if (
      animation === "head_tilt" ||
      animation === "relax" ||
      animation === "lean"
    ) {
      eyeScale = Math.min(
        eyeScale,
        1 - strength * 0.85
      );
    }
    // Relaxed expression during grooming and bathing
if (grooming) {
  eyeScale = Math.min(eyeScale, 0.55);
}

if (bathing) {
  eyeScale = Math.min(eyeScale, 0.75);
}
    // Relaxed eyes while chewing
    if (chewing) {
      eyeScale = Math.min(eyeScale, 0.75);
    }

    // Focused expression while squatting
    if (squatting) {
      eyeScale = Math.min(
        eyeScale,
        pooping ? 0.65 : 0.85
      );
    }

    // Close eyes while sleeping
    if (sleeping) {
      eyeScale = 0.05;
    }

    if (leftEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScale;
    }

    if (rightEyeRef.current) {
      rightEyeRef.current.scale.y = eyeScale;
    }

    // Animated mouth
    if (mouthRef.current) {
      mouthRef.current.scale.y = barking
        ? 0.25 + 1.1 *
          Math.abs(Math.sin(trainingElapsed * 9))
        : carrying
          ? 0.65
          : usingToilet
        ? 0.2
        : chewing
          ? 0.3 +
            Math.abs(Math.sin(t * 12)) * 0.55
          : eating
            ? 0.35 +
              Math.abs(Math.sin(t * 9)) * 0.35
            : sleeping
              ? 0.2
              : excited || playing
                ? 0.75
                : 0.45;
    }

    // Tongue and drinking animation
    if (tongueRef.current) {
      tongueRef.current.visible =
        !carrying &&
        !barking &&
        !sleeping &&
        !eating &&
        !chewing &&
        !usingToilet;

      tongueRef.current.position.z = drinking
        ? 0.57 +
          Math.max(0, Math.sin(t * 12)) * 0.17
        : 0.57;

      const pantSpeed =
        walking ||
        gentlePetting ||
        animation === "happy_wag" ||
        playing ||
        excited
          ? 10
          : 6;

      tongueRef.current.position.y =
        -0.39 +
        Math.sin(time * pantSpeed) * 0.015;

      tongueRef.current.scale.y =
        1 + Math.sin(time * pantSpeed) * 0.08;
    }

    // Four-leg animation
    pawRefs.current.forEach((paw, index) => {
      if (!paw) return;

      let targetY = 0.35;
      let targetRotation = 0;

      // Walking
      if (walking) {
        const phaseOffset =
          index === 0 || index === 3
            ? 0
            : Math.PI;

        const legPhase = phase + phaseOffset;

        targetRotation =
          Math.sin(legPhase) *
          (running ? 0.65 : excited ? 0.48 : 0.35);

        targetY +=
          Math.max(0, Math.cos(legPhase)) *
          (running ? 0.18 : excited ? 0.13 : 0.09);
      }

      // Paw touch reaction
      if (
        animation === "paw_pull" &&
        index === selectedPaw.current
      ) {
        targetY = 0.35 + 0.18 * strength;
        targetRotation = -0.2 * strength;
      }

      // Fold legs while sleeping
      if (sleeping) {
        targetY = 0.48;

        targetRotation =
          index < 2 ? -1.05 : 1.05;
      }

      // Comfortable chewing posture
      if (chewing) {
        targetY = index < 2 ? 0.42 : 0.48;

        targetRotation =
          index < 2 ? -0.8 : 0.9;
      }

      // Bend front legs while sniffing
      if (toiletSniffing) {
        targetY = index < 2 ? 0.39 : 0.35;

        targetRotation =
          index < 2 ? -0.15 : 0;
      }

      // Natural toilet squatting posture
      if (squatting) {
        const rearLeg = index >= 2;

        if (rearLeg) {
          targetY = pooping ? 0.49 : 0.44;

          targetRotation =
            pooping ? 1.05 : 0.75;
        } else {
          targetY = pooping ? 0.56 : 0.50;

          targetRotation = -0.08;
        }
      }

      // Playful leg movement
      if (playing) {
        targetRotation =
          Math.sin(
            t * 4 + (index < 2 ? 0 : Math.PI)
          ) * 0.25;
      }

      if (trainingSitting) {
        const rearLeg = index >= 2;
        targetY = 0.35 + (rearLeg ? 0.14 : 0.08) * trainingBlend;
        targetRotation = (rearLeg ? 1.25 : 0.40) * trainingBlend;
      }
      if (trainingStaying) {
        targetY = 0.35;
        targetRotation = 0;
      }
      if (trainingJumping) {
        targetY = 0.35 + 0.12 * jumpStrength;
        targetRotation = (index < 2 ? -0.65 : 0.65) * jumpStrength;
      }

      if (lying) {
        targetY =
          0.35 + 0.22 * trainingBlend;

        targetRotation =
          (index < 2 ? -1.35 : 1.2) *
          trainingBlend;
      }

      if (shaking && index === 0) {
        targetY =
          0.35 + 0.42 * trainingBlend;

        targetRotation =
          (-1.1 +
            0.15 * Math.sin(trainingElapsed * 7)) *
          trainingBlend;
      }

      if (rolling) {
        targetY =
          0.35 + 0.14 * trainingBlend;

        targetRotation =
          (index < 2 ? -0.65 : 0.65) *
          trainingBlend;
      }

      if (spinning) {
        targetY =
          0.35 + 0.09 *
          Math.max(
            0,
            Math.sin(
              trainingElapsed * 12 +
              index * Math.PI
            )
          );

        targetRotation =
          0.25 *
          Math.sin(
            trainingElapsed * 12 +
            index * Math.PI
          );
      }

      const smoothing = Math.min(delta * 15, 1);

      paw.position.y +=
        (targetY - paw.position.y) *
        smoothing;

      paw.rotation.x +=
        (targetRotation - paw.rotation.x) *
        smoothing;
    });
  });

  return (
    <group ref={rootRef}>
      <group ref={modelRef}>

        {/* Excitement bubble */}
        {careState.phase === "moving" &&
          ["chew", "play"].includes(
            careState.activity
          ) && (
            <Html
              position={[0, 2.65, 0]}
              center
              style={{ pointerEvents: "none" }}
            >
              <div
                style={{
                  background: "#FFFFFF",
                  padding: "12px 18px",
                  borderRadius: "18px",
                  textAlign: "center",
                  minWidth: "150px",
                  color: "#49382D",
                  boxShadow:
                    "0 5px 20px rgba(0,0,0,0.12)",
                }}
              >
                <div style={{ fontSize: "32px" }}>
                  {careState.activity === "chew"
                    ? "🤩 🦴"
                    : "🤩 🎾"}
                </div>

                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "13px",
                    marginTop: "5px",
                  }}
                >
                  {careState.activity === "chew"
                    ? "Yay! My chew bone!"
                    : "Yay! Playtime!"}
                </div>
              </div>
            </Html>
          )}

        {/* Walking towards the potty area */}
        {careState.phase === "moving" &&
          ["urinate", "poop"].includes(
            careState.activity
          ) && (
            <Html
              position={[0, 2.65, 0]}
              center
              style={{ pointerEvents: "none" }}
            >
              <div
                style={{
                  background: "#FFFFFF",
                  padding: "12px 18px",
                  borderRadius: "18px",
                  textAlign: "center",
                  minWidth: "180px",
                  color: "#49382D",
                  boxShadow:
                    "0 5px 20px rgba(0,0,0,0.12)",
                }}
              >
                <div style={{ fontSize: "30px" }}>
                  🐾 🌳
                </div>

                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "13px",
                    marginTop: "5px",
                  }}
                >
                  Going to my potty area!
                </div>
              </div>
            </Html>
          )}

        {/* Care activity bubble */}
        {careState.phase === "performing" && (
          <Html
            position={[0, 2.65, 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <div
              style={{
                background: "#FFFFFF",
                padding: "12px 18px",
                borderRadius: "18px",
                textAlign: "center",
                minWidth: "180px",
                color: "#49382D",
                boxShadow:
                  "0 5px 20px rgba(0,0,0,0.12)",
              }}
            >
              <div style={{ fontSize: "30px" }}>
                {careState.animation === "toilet_sniffing"
                  ? "🐶"
                  : {
                      feed: "🍖",
                      drink: "💧",
                      sleep: "💤",
                      play: "🎾",
                      chew: "🦴",
                      groom: "🪮",
                      bathe: "🛁",
                      urinate: "💧",
                      poop: "💩",
                    }[careState.activity] || "🐾"}
              </div>

              <div
                style={{
                  fontWeight: "bold",
                  margin: "6px 0",
                  fontSize: "13px",
                }}
              >
                {displayMessage(careState.message)}
              </div>

              {/* Activity progress bar */}
              <div
                style={{
                  width: "100%",
                  height: "7px",
                  background: "#EFE5D8",
                  borderRadius: "10px",
                  overflow: "hidden",
                  marginTop: "8px",
                }}
              >
                <div
                  style={{
                    width: `${careState.progress}%`,
                    height: "100%",
                    background: "#C58A36",
                    borderRadius: "10px",
                    transition: "width 0.1s linear",
                  }}
                />
              </div>

              <div
                style={{
                  fontSize: "11px",
                  marginTop: "5px",
                  color: "#827367",
                }}
              >
                {careState.progress}%
              </div>
            </div>
          </Html>
        )}

        {/* Emotion bubble */}
        {reaction && (
          <Html
            position={[0, 2.65, 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <div
              style={{
                background:
                  "rgba(255,255,255,0.95)",
                padding: "12px 18px",
                borderRadius: "18px",
                textAlign: "center",
                minWidth: "180px",
                maxWidth: "240px",
                boxShadow:
                  "0 5px 20px rgba(0,0,0,0.12)",
                color: "#49382D",
              }}
            >
              <div style={{ fontSize: "32px" }}>
                {emotionIcons[reaction.emotion] ||
                  "🐾"}
              </div>

              <div
                style={{
                  fontWeight: "bold",
                  textTransform: "capitalize",
                  margin: "5px 0",
                }}
              >
                {reaction.emotion}
              </div>

              <div style={{ fontSize: "12px" }}>
                {displayMessage(reaction.message)}
              </div>
            </div>
          </Html>
        )}

        {/* Main body */}
        <mesh
          ref={bodyRef}
          position={[0, 0.85, 0]}
          {...interactionHandlers("back")}
          castShadow
        >
          <sphereGeometry args={[0.65, 32, 32]} />

          <meshStandardMaterial
            color={fur}
            roughness={0.85}
          />
        </mesh>

        {/* Belly */}
        <mesh
          position={[0, 0.43, 0.05]}
          scale={[0.85, 0.55, 0.95]}
          {...interactionHandlers("belly")}
        >
          <sphereGeometry args={[0.5, 32, 32]} />

          <meshStandardMaterial
            color={lightFur}
          />
        </mesh>

        {/* Chest */}
        <mesh
          ref={chestRef}
          position={[0, 0.85, 0.43]}
          scale={[0.7, 1, 0.6]}
          {...interactionHandlers("chest")}
          castShadow
        >
          <sphereGeometry args={[0.5, 32, 32]} />

          <meshStandardMaterial
            color={lightFur}
            roughness={0.85}
          />
        </mesh>

        {/* Head */}
        <group
          ref={headRef}
          position={[0, 1.65, 0.45]}
        >
          <mesh
            {...interactionHandlers("head")}
            castShadow
          >
            <sphereGeometry
              args={[0.55, 32, 32]}
            />

            <meshStandardMaterial
              color={fur}
              roughness={0.85}
            />
          </mesh>

          {/* Left ear */}
          <mesh
            ref={leftEarRef}
            position={[-0.49, -0.1, 0]}
            rotation={[0, 0, -0.25]}
            scale={[0.48, 1.3, 0.65]}
            {...interactionHandlers("ears")}
            castShadow
          >
            <sphereGeometry
              args={[0.35, 32, 32]}
            />

            <meshStandardMaterial
              color={darkFur}
            />
          </mesh>

          {/* Right ear */}
          <mesh
            ref={rightEarRef}
            position={[0.49, -0.1, 0]}
            rotation={[0, 0, 0.25]}
            scale={[0.48, 1.3, 0.65]}
            {...interactionHandlers("ears")}
            castShadow
          >
            <sphereGeometry
              args={[0.35, 32, 32]}
            />

            <meshStandardMaterial
              color={darkFur}
            />
          </mesh>

          {/* Face */}
          <mesh
            position={[0, -0.2, 0.43]}
            scale={[1.2, 0.75, 0.85]}
            {...interactionHandlers("face")}
          >
            <sphereGeometry
              args={[0.3, 32, 32]}
            />

            <meshStandardMaterial
              color={lightFur}
            />
          </mesh>

          {/* Nose */}
          <mesh
            position={[0, -0.1, 0.69]}
            scale={[1.3, 0.8, 0.7]}
            {...interactionHandlers("nose")}
          >
            <sphereGeometry
              args={[0.12, 24, 24]}
            />

            <meshStandardMaterial
              color="#241A14"
              roughness={0.3}
            />
          </mesh>

          {/* Eyes */}
          {[-1, 1].map((side) => (
            <group
              key={side}
              ref={
                side === -1
                  ? leftEyeRef
                  : rightEyeRef
              }
              position={[
                side * 0.23,
                0.12,
                0.46,
              ]}
              {...interactionHandlers("face")}
            >
              <mesh>
                <sphereGeometry
                  args={[0.105, 24, 24]}
                />

                <meshStandardMaterial
                  color="#302019"
                  roughness={0.2}
                />
              </mesh>

              {/* Eye reflection */}
              <mesh
                position={[-0.025, 0.035, 0.09]}
              >
                <sphereGeometry
                  args={[0.028, 16, 16]}
                />

                <meshBasicMaterial
                  color="#FFFFFF"
                />
              </mesh>
            </group>
          ))}

          {/* Animated mouth */}
          <mesh
            ref={mouthRef}
            position={[0, -0.34, 0.55]}
            scale={[1.2, 0.45, 0.5]}
            {...interactionHandlers("face")}
          >
            <sphereGeometry
              args={[0.16, 24, 24]}
            />

            <meshStandardMaterial
              color="#493027"
            />
          </mesh>

          {/* Training fetch ball */}
          <mesh
            ref={trainingBallRef}
            visible={false}
            position={[0, -0.34, 0.76]}
            castShadow
          >
            <sphereGeometry args={[0.15, 20, 20]} />

            <meshStandardMaterial
              color="#B5D94C"
              roughness={0.85}
            />
          </mesh>

          {/* Animated tongue */}
          <mesh
            ref={tongueRef}
            position={[0, -0.39, 0.57]}
            scale={[0.7, 1, 0.5]}
            {...interactionHandlers("face")}
          >
            <sphereGeometry
              args={[0.13, 24, 24]}
            />

            <meshStandardMaterial
              color="#E98A98"
            />
          </mesh>
        </group>

        {/* Four animated legs */}
        {[
          [-0.32, 0.35, 0.38],
          [0.32, 0.35, 0.38],
          [-0.35, 0.35, -0.35],
          [0.35, 0.35, -0.35],
        ].map((position, index) => (
          <group
            key={index}
            ref={(element) => {
              pawRefs.current[index] = element;
            }}
            position={position}
            {...interactionHandlers("paws", index)}
          >
            <mesh
              scale={[0.7, 1.4, 0.7]}
              castShadow
            >
              <sphereGeometry
                args={[0.25, 24, 24]}
              />

              <meshStandardMaterial
                color={fur}
              />
            </mesh>

            {/* Paw */}
            <mesh
              position={[0, -0.18, 0.08]}
              scale={[1, 0.55, 1.2]}
              castShadow
            >
              <sphereGeometry
                args={[0.22, 24, 24]}
              />

              <meshStandardMaterial
                color={lightFur}
              />
            </mesh>
          </group>
        ))}

        {/* Tail */}
        <group
          ref={tailRef}
          position={[0, 1, -0.52]}
          {...interactionHandlers("tail")}
        >
          <mesh
            position={[0, 0.25, -0.35]}
            rotation={[-0.9, 0, 0]}
            scale={[0.45, 1.6, 0.45]}
            castShadow
          >
            <sphereGeometry
              args={[0.35, 24, 24]}
            />

            <meshStandardMaterial
              color={darkFur}
            />
          </mesh>
        </group>

        {/* Pink collar */}
        <mesh
          position={[0, 1.27, 0.34]}
          rotation={[Math.PI / 2, 0, 0]}
          {...interactionHandlers("chest")}
        >
          <torusGeometry
            args={[0.36, 0.055, 16, 48]}
          />

          <meshStandardMaterial
            color="#DB528B"
          />
        </mesh>

        {/* Golden collar tag */}
        <mesh
          position={[0, 1.14, 0.72]}
          {...interactionHandlers("chest")}
        >
          <sphereGeometry
            args={[0.085, 24, 24]}
          />

          <meshStandardMaterial
            color="#FFD700"
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>

      </group>
    </group>
  );
}

export default Bruno;