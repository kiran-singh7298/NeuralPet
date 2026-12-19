import {
  ROOM_LOCATIONS,
  BACKYARD_LOCATIONS,
} from "./petMovement";

export const CARE_ACTIVITIES = {
  feed: {
    name: "Feeding",
    icon: "🍖",
    destination: ROOM_LOCATIONS.foodBowl,
    animation: "eating",
    duration: 5000,
    requiredItem: "Puppy Food",
    quantity: 1,
    effects: {
      hunger: -25,
      happiness: 5,
    },
    startMessage: "Bruno is going to her food bowl!",
    actionMessage: "Yummy! Bruno is eating.",
    completeMessage: "Bruno enjoyed her meal!",
  },

  drink: {
    name: "Drinking",
    icon: "💧",
    destination: ROOM_LOCATIONS.waterBowl,
    animation: "drinking",
    duration: 4000,
    requiredItem: null,
    effects: {
      thirst: -30,
    },
    startMessage: "Bruno is going to drink water.",
    actionMessage: "Bruno is drinking water.",
    completeMessage: "Bruno feels refreshed!",
  },

  sleep: {
    name: "Sleeping",
    icon: "💤",
    destination: ROOM_LOCATIONS.bed,
    animation: "sleeping",
    duration: 15000,
    requiredItem: null,
    effects: {
      energy: 30,
      stress: -10,
    },
    startMessage: "Bruno is going to her bed.",
    actionMessage: "Shhh... Bruno is sleeping.",
    completeMessage: "Bruno feels well rested!",
  },

  play: {
    name: "Playing with Ball",
    icon: "🎾",
    destination: ROOM_LOCATIONS.tennisBall,
    animation: "playing",
    duration: 8000,
    requiredItem: "Tennis Ball",
    quantity: 0,
    effects: {
      happiness: 15,
      energy: -10,
      hunger: 5,
      thirst: 5,
      bond: 3,
    },
    startMessage: "Bruno is running towards her ball!",
    actionMessage: "Bruno is playing with her ball.",
    completeMessage: "That was fun!",
  },

  chew: {
    name: "Chewing Bone",
    icon: "🦴",
    destination: ROOM_LOCATIONS.chewToy,
    animation: "chewing",
    duration: 10000,
    requiredItem: "Chew Toy",
    quantity: 0,
    effects: {
      happiness: 10,
      stress: -5,
      bond: 2,
    },
    startMessage: "Bruno is going to her chew bone!",
    actionMessage: "Bruno is enjoying her chew toy.",
    completeMessage: "Bruno feels happy and relaxed!",
  },

  groom: {
    name: "Brushing",
    icon: "🪮",
    destination: null,
    animation: "grooming",
    duration: 6000,
    requiredItem: "Hair Brush",
    quantity: 0,
    effects: {
      cleanliness: 15,
      happiness: 5,
      bond: 3,
    },
    startMessage: "Time to brush Bruno's fur.",
    actionMessage: "Bruno is enjoying her grooming.",
    completeMessage: "Bruno looks clean and beautiful!",
  },

  bathe: {
    name: "Bathing",
    icon: "🛁",
    destination: null,
    animation: "bathing",
    duration: 10000,
    requiredItem: "Pet Shampoo",
    quantity: 1,
    effects: {
      cleanliness: 35,
    },
    startMessage: "It's bath time!",
    actionMessage: "Bruno is getting a bath.",
    completeMessage: "Bruno is fresh and clean!",
  },

  // Outdoor urination activity
  urinate: {
    name: "Pee",
    icon: "💧",

    environment: "outdoor",

    destination: BACKYARD_LOCATIONS.peeSpot,

    animation: "urinating",

    sniffDuration: 2000,
    squatDuration: 4000,
    duration: 6000,

    requiredItem: null,
    quantity: 0,

    toiletType: "urinate",

    effects: {
      stress: -5,
      happiness: 3,
    },

    startMessage:
      "Bruno is walking towards her potty area.",

    sniffMessage:
      "Bruno is sniffing the ground to find a spot.",

    actionMessage:
      "Bruno is having a toilet break.",

    completeMessage:
      "Good girl! Bruno feels comfortable again.",
  },

  // Outdoor defecation activity
  poop: {
    name: "Poop",
    icon: "💩",

    environment: "outdoor",

    destination: BACKYARD_LOCATIONS.poopSpot,

    animation: "pooping",

    sniffDuration: 3000,
    squatDuration: 6000,
    duration: 9000,

    requiredItem: null,
    quantity: 0,

    toiletType: "poop",

    effects: {
      stress: -10,
      happiness: 5,
    },

    startMessage:
      "Bruno is walking towards her potty area.",

    sniffMessage:
      "Bruno is searching for a comfortable spot.",

    actionMessage:
      "Bruno is using her potty area.",

    completeMessage:
      "Good girl, Bruno! Remember to clean up her waste.",
  },
};

// Get a specific care activity
export function getCareActivity(activityName) {
  return CARE_ACTIVITIES[activityName] || null;
}

// Get all available care activities
export function getAllCareActivities() {
  return Object.entries(CARE_ACTIVITIES).map(
    ([id, activity]) => ({
      id,
      ...activity,
    })
  );
}