export interface Badge {
  id: string;
  name: string;
  blurb: string;
  art: "domain" | "instagram" | "early-adopter";
}

export const UNLOCKED: Badge[] = [
  {
    id: "domain",
    name: "Verified domain",
    blurb: "Narval has verified the startup’s website domain.",
    art: "domain",
  },
  {
    id: "instagram",
    name: "Verified Instagram",
    blurb: "Narval has verified the startup’s Instagram account.",
    art: "instagram",
  },
  {
    id: "early-adopter",
    name: "Early adopter",
    art: "early-adopter",
    blurb:
      "Awarded to the first 50 startups published on Narval, claimed or not. If a startup is deleted, the next one in line earns a badge.",
  },
];

export const LOCKED_COUNT = 0;
