import { useRef, useEffect, useCallback } from "react";

function usePetting(onPet, onPettingChange) {
  const isPetting = useRef(false);
  const activeBodyPart = useRef(null);
  const lastPosition = useRef(null);
  const lastReaction = useRef(0);

  const stopPetting = useCallback(() => {
    if (!isPetting.current) return;

    isPetting.current = false;
    activeBodyPart.current = null;
    lastPosition.current = null;

    onPettingChange?.(false);
  }, [onPettingChange]);

  useEffect(() => {
    window.addEventListener("pointerup", stopPetting);
    window.addEventListener("pointercancel", stopPetting);
    window.addEventListener("blur", stopPetting);

    return () => {
      window.removeEventListener("pointerup", stopPetting);
      window.removeEventListener("pointercancel", stopPetting);
      window.removeEventListener("blur", stopPetting);
    };
  }, [stopPetting]);

  function startPetting(event, bodyPart) {
    if (event.button !== 0) return;

    event.stopPropagation();

    isPetting.current = true;
    activeBodyPart.current = bodyPart;

    lastPosition.current = {
      x: event.clientX,
      y: event.clientY,
    };

    lastReaction.current = performance.now();

    onPettingChange?.(true);
  }

  function movePetting(event, bodyPart) {
    if (!isPetting.current) return;

    event.stopPropagation();

    if (!lastPosition.current) return;

    const currentPosition = {
      x: event.clientX,
      y: event.clientY,
    };

    const distance = Math.hypot(
      currentPosition.x - lastPosition.current.x,
      currentPosition.y - lastPosition.current.y
    );

    // Ignore tiny accidental movements
    if (distance < 8) return;

    lastPosition.current = currentPosition;
    activeBodyPart.current = bodyPart;

    const now = performance.now();

    // Prevent excessive reaction triggers
    if (now - lastReaction.current < 900) return;

    lastReaction.current = now;

    onPet?.(event, bodyPart);
  }

  function getPettingHandlers(bodyPart) {
    return {
      onPointerDown: (event) =>
        startPetting(event, bodyPart),

      onPointerMove: (event) =>
        movePetting(event, bodyPart),

      onPointerUp: stopPetting,
    };
  }

  return {
    getPettingHandlers,
    stopPetting,
    isPetting,
    activeBodyPart,
  };
}

export default usePetting;