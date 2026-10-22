/**
 * Curated 60 kid-friendly symbols for the 3-Icon Passcode system.
 * 60 symbols ^ 3 slots = 216,000 unique room combinations.
 */

export interface PasscodeIcon {
  id: string;
  label: string;
  emoji: string;
  category: "animals" | "space" | "food" | "nature" | "fun";
}

export const PASSCODE_ICONS: PasscodeIcon[] = [
  // Animals (15)
  { id: "tiger", label: "Tiger", emoji: "🐯", category: "animals" },
  { id: "panda", label: "Panda", emoji: "🐼", category: "animals" },
  { id: "lion", label: "Lion", emoji: "🦁", category: "animals" },
  { id: "fox", label: "Fox", emoji: "🦊", category: "animals" },
  { id: "bear", label: "Bear", emoji: "🐻", category: "animals" },
  { id: "koala", label: "Koala", emoji: "🐨", category: "animals" },
  { id: "rabbit", label: "Rabbit", emoji: "🐰", category: "animals" },
  { id: "frog", label: "Frog", emoji: "🐸", category: "animals" },
  { id: "penguin", label: "Penguin", emoji: "🐧", category: "animals" },
  { id: "owl", label: "Owl", emoji: "🦉", category: "animals" },
  { id: "turtle", label: "Turtle", emoji: "🐢", category: "animals" },
  { id: "dolphin", label: "Dolphin", emoji: "🐬", category: "animals" },
  { id: "whale", label: "Whale", emoji: "🐳", category: "animals" },
  { id: "butterfly", label: "Butterfly", emoji: "🦋", category: "animals" },
  { id: "unicorn", label: "Unicorn", emoji: "🦄", category: "animals" },

  // Space & Adventure (12)
  { id: "rocket", label: "Rocket", emoji: "🚀", category: "space" },
  { id: "star", label: "Star", emoji: "⭐", category: "space" },
  { id: "moon", label: "Moon", emoji: "🌙", category: "space" },
  { id: "sun", label: "Sun", emoji: "☀️", category: "space" },
  { id: "planet", label: "Planet", emoji: "🪐", category: "space" },
  { id: "comet", label: "Comet", emoji: "☄️", category: "space" },
  { id: "telescope", label: "Telescope", emoji: "🔭", category: "space" },
  { id: "satellite", label: "Satellite", emoji: "🛰️", category: "space" },
  { id: "alien", label: "Alien", emoji: "👽", category: "space" },
  { id: "flying-saucer", label: "UFO", emoji: "🛸", category: "space" },
  { id: "crown", label: "Crown", emoji: "👑", category: "space" },
  { id: "shield", label: "Shield", emoji: "🛡️", category: "space" },

  // Food & Treats (12)
  { id: "pizza", label: "Pizza", emoji: "🍕", category: "food" },
  { id: "cookie", label: "Cookie", emoji: "🍪", category: "food" },
  { id: "ice-cream", label: "Ice Cream", emoji: "🍦", category: "food" },
  { id: "apple", label: "Apple", emoji: "🍎", category: "food" },
  { id: "banana", label: "Banana", emoji: "🍌", category: "food" },
  { id: "strawberry", label: "Strawberry", emoji: "🍓", category: "food" },
  { id: "watermelon", label: "Watermelon", emoji: "🍉", category: "food" },
  { id: "donut", label: "Donut", emoji: "🍩", category: "food" },
  { id: "cake", label: "Cake", emoji: "🎂", category: "food" },
  { id: "popcorn", label: "Popcorn", emoji: "🍿", category: "food" },
  { id: "taco", label: "Taco", emoji: "🌮", category: "food" },
  { id: "cupcake", label: "Cupcake", emoji: "🧁", category: "food" },

  // Nature (11)
  { id: "sunflower", label: "Sunflower", emoji: "🌻", category: "nature" },
  { id: "flower", label: "Flower", emoji: "🌸", category: "nature" },
  { id: "tree", label: "Tree", emoji: "🌳", category: "nature" },
  { id: "leaf", label: "Leaf", emoji: "🍀", category: "nature" },
  { id: "rainbow", label: "Rainbow", emoji: "🌈", category: "nature" },
  { id: "cloud", label: "Cloud", emoji: "☁️", category: "nature" },
  { id: "lightning", label: "Lightning", emoji: "⚡", category: "nature" },
  { id: "fire", label: "Flame", emoji: "🔥", category: "nature" },
  { id: "snowflake", label: "Snowflake", emoji: "❄️", category: "nature" },
  { id: "mountain", label: "Mountain", emoji: "🏔️", category: "nature" },
  { id: "ocean", label: "Wave", emoji: "🌊", category: "nature" },

  // Fun & Toys (10)
  { id: "guitar", label: "Guitar", emoji: "🎸", category: "fun" },
  { id: "drum", label: "Drum", emoji: "🥁", category: "fun" },
  { id: "palette", label: "Art Palette", emoji: "🎨", category: "fun" },
  { id: "sparkles", label: "Sparkles", emoji: "✨", category: "fun" },
  { id: "robot", label: "Robot", emoji: "🤖", category: "fun" },
  { id: "balloon", label: "Balloon", emoji: "🎈", category: "fun" },
  { id: "kite", label: "Kite", emoji: "🪁", category: "fun" },
  { id: "bicycle", label: "Bicycle", emoji: "🚲", category: "fun" },
  { id: "soccer", label: "Soccer Ball", emoji: "⚽", category: "fun" },
  { id: "puzzle", label: "Puzzle", emoji: "🧩", category: "fun" },
];

export const ICON_BY_ID = new Map(PASSCODE_ICONS.map((icon) => [icon.id, icon]));

export function getIcon(id: string): PasscodeIcon | undefined {
  return ICON_BY_ID.get(id);
}
