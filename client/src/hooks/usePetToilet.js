import { useState, useRef, useEffect } from "react";

import {
  INITIAL_TOILET_NEEDS,
  updateToiletNeeds,
  applyToiletEffects,
  getToiletStatus,
  relieveToiletNeed,
} from "../utils/petToilet";

function usePetToilet() {
  const [toiletNeeds, setToiletNeeds] = useState({
    ...INITIAL_TOILET_NEEDS,
  });

  const [wasteRecords, setWasteRecords] = useState([]);

  const [toiletMessage, setToiletMessage] = useState("");

  const needsRef = useRef({
    ...INITIAL_TOILET_NEEDS,
  });

  const wasteId = useRef(0);

  // Update both state and reference
  function updateNeeds(needs) {
    needsRef.current = needs;
    setToiletNeeds(needs);
  }

  // Automatically increase toilet needs
  useEffect(() => {
    const timer = setInterval(() => {
      const updated = updateToiletNeeds(
        needsRef.current,
        1
      );

      updateNeeds(updated);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Update after feeding or drinking
  function handleCareCompleted(activity) {
    const activityName =
      typeof activity === "string"
        ? activity
        : activity?.id;

    const updated = applyToiletEffects(
      needsRef.current,
      activityName
    );

    updateNeeds(updated);
  }

  // Check current toilet requirement
  function checkToiletStatus() {
    return getToiletStatus(needsRef.current);
  }

  // Create a waste record
  function createWaste(
    type,
    position,
    location = "indoor",
    isAccident = false
  ) {
    wasteId.current += 1;

    const waste = {
      id: wasteId.current,
      type,
      position: {
        x: position.x,
        z: position.z,
      },
      location,
      isAccident,
      createdAt: new Date().toISOString(),
    };

    setWasteRecords((previous) => [
      ...previous,
      waste,
    ]);

    return waste;
  }

  // Complete a toilet activity
  function completeToilet(
    type,
    position,
    location = "outdoor",
    isAccident = false
  ) {
    if (!["urinate", "poop"].includes(type)) {
      return null;
    }

    if (
      !position ||
      !Number.isFinite(position.x) ||
      !Number.isFinite(position.z)
    ) {
      return null;
    }

    const need =
      type === "urinate" ? "bladder" : "bowel";

    if (needsRef.current[need] <= 0) {
      return null;
    }

    const updated = relieveToiletNeed(
      needsRef.current,
      type
    );

    updateNeeds(updated);

    const waste = createWaste(
      type,
      position,
      location,
      isAccident
    );

    if (isAccident) {
      setToiletMessage(
        "Bruno had an accident. Clean the area and encourage regular toilet breaks."
      );
    } else {
      setToiletMessage(
        type === "poop"
          ? "Bruno feels relieved! Remember to pick up her waste."
          : "Bruno feels comfortable again!"
      );
    }

    return waste;
  }

  // Check whether Bruno can no longer hold it
  function checkForAccident(
    position,
    location = "indoor"
  ) {
    const status = checkToiletStatus();

    if (status.urgency !== "accident") {
      return null;
    }

    return completeToilet(
      status.type,
      position,
      location,
      true
    );
  }

  // Clean individual waste
  function cleanWaste(id) {
    setWasteRecords((previous) =>
      previous.filter((waste) => waste.id !== id)
    );

    setToiletMessage(
      "Great job keeping Bruno's environment clean!"
    );
  }

  // Clean all waste in a selected environment
  function cleanAllWaste(location) {
    setWasteRecords((previous) =>
      previous.filter(
        (waste) => waste.location !== location
      )
    );

    setToiletMessage(
      "Bruno's environment is clean again!"
    );
  }

  // Reset the notification
  function clearToiletMessage() {
    setToiletMessage("");
  }

  const toiletStatus = getToiletStatus(toiletNeeds);

  return {
    toiletNeeds,
    toiletStatus,
    toiletMessage,
    wasteRecords,

    handleCareCompleted,
    checkToiletStatus,
    completeToilet,
    checkForAccident,
    cleanWaste,
    cleanAllWaste,
    clearToiletMessage,
  };
}

export default usePetToilet;