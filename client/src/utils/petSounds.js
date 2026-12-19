const SOUND_FILES = {
  happy_whimper: "/sounds/happy_whimper.mp3",
  soft_whine: "/sounds/soft_whine.mp3",
  sniff: "/sounds/sniff.mp3",
  content_sigh: "/sounds/content_sigh.mp3",
  happy_pant: "/sounds/happy_pant.mp3",
  playful_bark: "/sounds/playful_bark.mp3",
  warning_growl: "/sounds/warning_growl.mp3",

  bark: "/sounds/bark.mp3",
  eating: "/sounds/eating.mp3",
  drinking: "/sounds/drinking.mp3",
  sleeping: "/sounds/sleeping.mp3",
  walking: "/sounds/walking.mp3",
  yawning: "/sounds/yawning.mp3",
};

let currentAudio = null;
let soundEnabled = true;
let soundVolume = 0.5;

export function playPetSound(soundName) {
  if (!soundEnabled) return;

  const soundPath = SOUND_FILES[soundName];

  if (!soundPath) return;

  stopPetSound();

  const audio = new Audio(soundPath);

  audio.volume = soundVolume;
  currentAudio = audio;

  audio.play().catch((error) => {
    console.warn(
      `Unable to play sound: ${soundName}`,
      error.message
    );
  });

  audio.onended = () => {
    if (currentAudio === audio) {
      currentAudio = null;
    }
  };
}

export function stopPetSound() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);

  if (!soundEnabled) {
    stopPetSound();
  }
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSoundVolume(volume) {
  const value = Number(volume);

  if (!Number.isFinite(value)) return;

  soundVolume = Math.max(0, Math.min(1, value));

  if (currentAudio) {
    currentAudio.volume = soundVolume;
  }
}

export function getSoundVolume() {
  return soundVolume;
}