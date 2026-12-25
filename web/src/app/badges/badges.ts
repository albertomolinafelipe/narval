export interface Badge {
  id: string;
  name: string;
  blurb: string;
  art: "domain" | "instagram";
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
];

export const LOCKED_COUNT = 0;
