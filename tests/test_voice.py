import json
import queue
from pathlib import Path

import sounddevice as sd
from vosk import Model, KaldiRecognizer, SetLogLevel

SetLogLevel(-1)

MODEL_PATH = (
    Path(__file__).resolve().parents[1]
    / "ai_engine"
    / "models"
    / "vosk-model-small-en-us-0.15"
)

COMMAND_VOCABULARY = [
    "sit",
    "stay",
    "come",
    "jump",
    "fetch",
    "roll over",
    "shake",
    "lie down",
    "spin",
    "bark",
    "[unk]"
]

audio_queue = queue.Queue()

print("Loading voice recognition model...")

model = Model(str(MODEL_PATH))

device_info = sd.query_devices(kind="input")
sample_rate = int(device_info["default_samplerate"])

recognizer = KaldiRecognizer(
    model,
    sample_rate,
    json.dumps(COMMAND_VOCABULARY)
)

recognizer.SetWords(True)


def audio_callback(indata, frames, time, status):
    if status:
        print(status)

    audio_queue.put(bytes(indata))


print("Model loaded successfully!")
print("Microphone:", device_info["name"])
print("Sample rate:", sample_rate)

print("\nSpeak a pet command.")
print("Press Ctrl+C to stop.\n")

try:
    with sd.RawInputStream(
        samplerate=sample_rate,
        blocksize=4000,
        dtype="int16",
        channels=1,
        callback=audio_callback
    ):
        while True:
            data = audio_queue.get()

            if recognizer.AcceptWaveform(data):
                result = json.loads(recognizer.Result())

                text = result.get("text", "").strip()

                if text == "rollover":
                    text = "roll over"

                if (
                    text in COMMAND_VOCABULARY
                    and text != "[unk]"
                ):
                    print("Command recognized:", text)

                elif text:
                    print("Unknown command. Please try again.")

except KeyboardInterrupt:
    print("\nVoice recognition stopped.")