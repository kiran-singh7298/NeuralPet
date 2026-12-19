import api from "./api";

// Get available care activities
export const getCareActivities = async () => {
  const response = await api.get("/care/activities");
  return response.data;
};

// Get current pet statistics
export const getPetStats = async (petId) => {
  const response = await api.get(
    `/care/${petId}/stats`
  );

  return response.data;
};

// Perform a care activity
export const performCare = async (
  petId,
  activityType,
  durationSeconds = 0,
  bodyPart = null
) => {
  const response = await api.post(
    `/care/${petId}/perform`,
    {
      activity_type: activityType,
      duration_seconds: durationSeconds,
      body_part: bodyPart,
    }
  );

  return response.data;
};

// Get pet care history
export const getCareHistory = async (petId) => {
  const response = await api.get(
    `/care/${petId}/history`
  );

  return response.data;
};