import json
import queue
import time
from pathlib import Path
from functools import lru_cache
from threading import Lock

import sounddevice as sd
from vosk import Model, KaldiRecognizer, SetLogLevel


SetLogLevel(-1)

MODEL_PATH = (
    Path(__file__).resolve().parent
    / "models"
    / "vosk-model-small-en-us-0.15"
)

COMMAND_MAP = {
    "sit": "sit",
    "stay": "stay",
    "come": "come",
    "jump": "jump",
    "fetch": "fetch",
    "roll over": "roll_over",
    "shake": "shake",
    "lie down": "lie_down",
    "spin": "spin",
    "bark": "bark"
}

COMMAND_VOCABULARY = [
    *COMMAND_MAP.keys(),
    "[unk]"
]

microphone_lock = Lock()


@lru_cache(maxsize=1)
def load_voice_model():
    if not MODEL_PATH.is_dir():
        raise FileNotFoundError(
            "Vosk speech recognition model not found."
        )

    return Model(str(MODEL_PATH))


def process_result(result):
    text = result.get("text", "").strip().lower()

    if text == "rollover":
        text = "roll over"

    if text in COMMAND_MAP:
        return {
            "success": True,
            "recognized_text": text,
            "command": COMMAND_MAP[text],
            "message": "Voice command recognized."
        }

    return None


def recognize_voice_command(timeout=8):

    if not microphone_lock.acquire(blocking=False):
        return {
            "success": False,
            "command": None,
            "message": "Microphone is already in use."
        }

    try:
        model = load_voice_model()

        audio_queue = queue.Queue()

        device_info = sd.query_devices(kind="input")
        sample_rate = int(
            device_info["default_samplerate"]
        )

        recognizer = KaldiRecognizer(
            model,
            sample_rate,
            json.dumps(COMMAND_VOCABULARY)
        )

        def audio_callback(indata, frames, timing, status):
            audio_queue.put(bytes(indata))

        with sd.RawInputStream(
            samplerate=sample_rate,
            blocksize=4000,
            dtype="int16",
            channels=1,
            callback=audio_callback
        ):
            deadline = time.monotonic() + timeout

            while time.monotonic() < deadline:

                try:
                    data = audio_queue.get(timeout=0.2)

                except queue.Empty:
                    continue

                if recognizer.AcceptWaveform(data):

                    result = json.loads(
                        recognizer.Result()
                    )

                    command = process_result(result)

                    if command:
                        return command

            final_result = json.loads(
                recognizer.FinalResult()
            )

            command = process_result(final_result)

            if command:
                return command

        return {
            "success": False,
            "recognized_text": "",
            "command": None,
            "message": "No valid command detected. Try again."
        }

    finally:
        microphone_lock.release()