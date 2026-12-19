import api from "./api";

export const recognizeVoiceCommand = async () => {
  const response = await api.post(
    "/voice/recognize",
    null,
    {
      timeout: 30000
    }
  );

  return response.data;
};