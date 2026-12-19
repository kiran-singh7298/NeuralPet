import api from "./api";

// Get available training commands
export async function getTrainingCommands(petId) {
  const response = await api.get(
    `/training/${petId}/commands`
  );

  return response.data;
}

// Start a training session
export async function startTraining(petId, commandId) {
  const response = await api.post(
    `/training/${petId}/start`,
    {
      command_id: Number(commandId),
    }
  );

  return response.data;
}

// Ask the AI pet to perform an action
export async function performTrainingAttempt(sessionId) {
  const response = await api.post(
    `/training/session/${sessionId}/attempt`
  );

  return response.data;
}

// Provide reinforcement learning feedback
export async function submitTrainingFeedback(
  sessionId,
  attemptId,
  feedback
) {
  const response = await api.post(
    `/training/session/${sessionId}/feedback`,
    {
      attempt_id: Number(attemptId),
      feedback: feedback,
    }
  );

  return response.data;
}

// Finish the current training session
export async function finishTraining(sessionId) {
  const response = await api.post(
    `/training/session/${sessionId}/finish`
  );

  return response.data;
}

// Get learned behaviours and mastery progress
export async function getTrainingProgress(petId) {
  const response = await api.get(
    `/training/${petId}/progress`
  );

  return response.data;
}

// Recover an unfinished training session
export const getActiveTrainingSession = async (petId) => {
    const response = await api.get(
        `/training/${petId}/active-session`
    );

    return response.data;
};
