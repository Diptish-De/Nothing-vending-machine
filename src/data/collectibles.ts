export type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "ABSURDLY RARE";

/** Lowercase key used for `data-rarity` attributes and CSS theming. */
export type RarityKey = "common" | "uncommon" | "rare" | "absurd";

export type Shape =
  | "blob"
  | "rock"
  | "duck"
  | "can"
  | "clock"
  | "trophy"
  | "tie"
  | "stick"
  | "sock"
  | "cloud"
  | "key"
  | "cone";

export interface Collectible {
  id: string;
  name: string;
  description: string;
  lore: string;
  rarity: Rarity;
  shape: Shape;
  color: string;
  accent: string;
}

export interface RarityInfo {
  id: Rarity;
  key: RarityKey;
  /** Chance (in percent) that a vend lands on this tier. */
  odds: number;
}

/** Ordered from most to least common. Odds must sum to 100. */
export const RARITIES: RarityInfo[] = [
  { id: "COMMON", key: "common", odds: 55 },
  { id: "UNCOMMON", key: "uncommon", odds: 28 },
  { id: "RARE", key: "rare", odds: 13 },
  { id: "ABSURDLY RARE", key: "absurd", odds: 4 },
];

export const RARITY_KEY: Record<Rarity, RarityKey> = {
  COMMON: "common",
  UNCOMMON: "uncommon",
  RARE: "rare",
  "ABSURDLY RARE": "absurd",
};

export const COLLECTIBLES: Collectible[] = [
  { id: "potato", name: "Digital Potato", description: "Has absolutely no nutritional value.", lore: "Harvested from a server farm with very poor soil.", rarity: "COMMON", shape: "blob", color: "#D79B5B", accent: "#6E442B" },
  { id: "rock", name: "Emotional Support Rock", description: "It understands. It just doesn't care.", lore: "A great listener with a flawless record of keeping secrets.", rarity: "RARE", shape: "rock", color: "#A9E8C5", accent: "#30203D" },
  { id: "duck", name: "Suspicious Duck", description: "It knows what you did last Tuesday.", lore: "No alibi. Tiny hat. Refuses all further questions.", rarity: "UNCOMMON", shape: "duck", color: "#FFD84D", accent: "#F04438" },
  { id: "air", name: "Certified Air", description: "100% breathable. Probably.", lore: "Bottled at an undisclosed altitude by trained professionals.", rarity: "COMMON", shape: "can", color: "#C8B8FF", accent: "#30203D" },
  { id: "monday", name: "Expired Monday", description: "Valid yesterday.", lore: "May contain traces of calendar-related disappointment.", rarity: "COMMON", shape: "clock", color: "#F58C81", accent: "#30203D" },
  { id: "trophy", name: "The Invisible Trophy", description: "You won something. We cannot show you.", lore: "Awarded for exceptional participation in absolutely nothing.", rarity: "ABSURDLY RARE", shape: "trophy", color: "#FFF2D8", accent: "#FFD84D" },
  { id: "ceo", name: "CEO of Nothing", description: "Your company has no employees.", lore: "Quarterly results remain impressively nonexistent.", rarity: "RARE", shape: "tie", color: "#F04438", accent: "#FFD84D" },
  { id: "stick", name: "A Very Important Stick", description: "Handle with no responsibility.", lore: "Promoted twice. Still fundamentally a stick.", rarity: "UNCOMMON", shape: "stick", color: "#A96D3D", accent: "#A9E8C5" },
  { id: "sock", name: "The Other Sock", description: "The prophecy is complete.", lore: "Last seen escaping a tumble dryer in 2017.", rarity: "RARE", shape: "sock", color: "#C8B8FF", accent: "#F04438" },
  { id: "cloud", name: "Pocket Cloud", description: "Weather sold separately.", lore: "A small overcast feeling for your digital pocket.", rarity: "COMMON", shape: "cloud", color: "#A9E8C5", accent: "#30203D" },
  { id: "key", name: "Key to Nowhere", description: "Opens absolutely no doors.", lore: "Excellent teeth. Terrible career prospects.", rarity: "UNCOMMON", shape: "key", color: "#FFD84D", accent: "#F04438" },
  { id: "cone", name: "Indoor Traffic Cone", description: "Danger: mild inconvenience ahead.", lore: "Protecting your desk from imaginary roadworks.", rarity: "COMMON", shape: "cone", color: "#F58C81", accent: "#FFF2D8" },
  { id: "idea", name: "Half an Idea", description: "The other half left early.", lore: "Almost brilliant from several carefully chosen angles.", rarity: "COMMON", shape: "blob", color: "#FFD84D", accent: "#30203D" },
  { id: "pebble", name: "Premium Pebble", description: "Like a rock, but with ambition.", lore: "Polished for six whole seconds by a very small river.", rarity: "UNCOMMON", shape: "rock", color: "#C8B8FF", accent: "#211B27" },
  { id: "goose", name: "Management Goose", description: "Circles back aggressively.", lore: "Has added three honks to your calendar.", rarity: "RARE", shape: "duck", color: "#FFF2D8", accent: "#F04438" },
  { id: "silence", name: "Canned Silence", description: "Best served awkwardly.", lore: "Packed during a conversation that ran out of things to say.", rarity: "UNCOMMON", shape: "can", color: "#A9E8C5", accent: "#30203D" },
  { id: "minute", name: "Spare Minute", description: "You already wasted it.", lore: "Mint condition until you looked at this description.", rarity: "COMMON", shape: "clock", color: "#FFD84D", accent: "#F04438" },
  { id: "second", name: "Second Place Air", description: "Almost the best nothing.", lore: "A proud runner-up in a competition with one entrant.", rarity: "RARE", shape: "trophy", color: "#C8B8FF", accent: "#30203D" },
  { id: "intern", name: "Unpaid Thought", description: "Working for exposure.", lore: "Makes coffee, takes notes, dreams of becoming an idea.", rarity: "COMMON", shape: "tie", color: "#A9E8C5", accent: "#30203D" },
  { id: "twig", name: "Wi-Fi Twig", description: "Zero bars. Great bark.", lore: "Connects instantly to nearby trees, probably.", rarity: "UNCOMMON", shape: "stick", color: "#D79B5B", accent: "#C8B8FF" },
  { id: "sock2", name: "Formal Sock", description: "Business on the ankle.", lore: "Wore a tie once and has never stopped mentioning it.", rarity: "COMMON", shape: "sock", color: "#30203D", accent: "#FFD84D" },
  { id: "fog", name: "Artisanal Fog", description: "Locally obscured.", lore: "Hand-misted in small batches for maximum confusion.", rarity: "RARE", shape: "cloud", color: "#C8B8FF", accent: "#F04438" },
  { id: "password", name: "Forgotten Password", description: "Incorrect. Try again.", lore: "Contains one uppercase regret and a special character.", rarity: "ABSURDLY RARE", shape: "key", color: "#F04438", accent: "#FFD84D" },
  { id: "cone2", name: "Cone of Uncertainty", description: "Maybe do not stand here.", lore: "A monument to plans made without checking the calendar.", rarity: "UNCOMMON", shape: "cone", color: "#FFD84D", accent: "#F04438" },
  { id: "crumb", name: "Legendary Crumb", description: "Origin unknown. Texture concerning.", lore: "The final survivor of a sandwich nobody remembers.", rarity: "ABSURDLY RARE", shape: "blob", color: "#D79B5B", accent: "#FFD84D" },
  { id: "moon", name: "Backup Moon", description: "For cloudy emergencies.", lore: "Slightly dented. Still controls several small puddles.", rarity: "ABSURDLY RARE", shape: "rock", color: "#FFD84D", accent: "#C8B8FF" },
];

export const CATALOG_SIZE = COLLECTIBLES.length;

const byId = new Map(COLLECTIBLES.map((item, index) => [item.id, { item, index }]));

export function getCollectible(id: string): Collectible | undefined {
  return byId.get(id)?.item;
}

/** Two-digit catalog number ("01"–"26"), stable across releases as long as the list order is. */
export function catalogNumber(id: string): string {
  const index = byId.get(id)?.index ?? -1;
  return String(index + 1).padStart(2, "0");
}

/** Weighted draw: pick a rarity tier by its odds, then a random item within that tier. */
export function pickRandomCollectible(random: () => number = Math.random): Collectible {
  let roll = random() * 100;
  const tier = RARITIES.find((r) => (roll -= r.odds) < 0) ?? RARITIES[RARITIES.length - 1];
  const pool = COLLECTIBLES.filter((c) => c.rarity === tier.id);
  return pool[Math.floor(random() * pool.length)];
}
