export const PET_REACTIONS = {
  head: {
    emotion: "happy",
    message: "Bruno loves gentle head scratches!",
    animation: "head_tilt",
    sound: "happy_whimper",
    happiness: 3,
    bond: 2,
    stress: -2,
    duration: 2500,
  },

  face: {
    emotion: "affectionate",
    message: "Bruno leans into your touch.",
    animation: "lean",
    sound: "soft_whine",
    happiness: 2,
    bond: 2,
    stress: -1,
    duration: 2500,
  },

  nose: {
    emotion: "curious",
    message: "Bruno is sniffing your hand!",
    animation: "sniff",
    sound: "sniff",
    happiness: 1,
    bond: 1,
    stress: 0,
    duration: 1800,
  },

  ears: {
    emotion: "curious",
    message: "Bruno wiggles her ears.",
    animation: "ear_wiggle",
    sound: "soft_whine",
    happiness: 1,
    bond: 1,
    stress: 0,
    duration: 2000,
  },

  chest: {
    emotion: "relaxed",
    message: "Bruno feels safe and comfortable.",
    animation: "relax",
    sound: "content_sigh",
    happiness: 3,
    bond: 3,
    stress: -3,
    duration: 3000,
  },

  back: {
    emotion: "happy",
    message: "Bruno enjoys being petted!",
    animation: "happy_wag",
    sound: "happy_pant",
    happiness: 3,
    bond: 2,
    stress: -2,
    duration: 2500,
  },

  belly: {
    emotion: "playful",
    message: "Bruno is enjoying the attention!",
    animation: "belly_rub",
    sound: "playful_bark",
    happiness: 4,
    bond: 3,
    stress: -2,
    duration: 3000,
  },

  paws: {
    emotion: "uncertain",
    message: "Bruno is unsure about paw touching.",
    animation: "paw_pull",
    sound: "soft_whine",
    happiness: 0,
    bond: 0,
    stress: 1,
    duration: 2000,
  },

  tail: {
    emotion: "uncomfortable",
    message: "Bruno prefers not to have her tail touched.",
    animation: "avoid_touch",
    sound: "warning_growl",
    happiness: -2,
    bond: 0,
    stress: 3,
    duration: 2000,
  },
};

export function getPetReaction(bodyPart) {
  return PET_REACTIONS[bodyPart] || null;
}