export interface Badge {
  id: string;
  name: string;
  blurb: string;
  art: "domain" | "instagram" | "early-adopter" | "month";
  preview?: boolean;
}

export const BADGES: Badge[] = [
  {
    id: "domain",
    name: "Verified domain",
    blurb: "Verify your website with a matching company sign-in email.",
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
    blurb: "awarded to the first 50 startups to sign up",
  },
  {
    id: "month",
    name: "Startup of the month",
    art: "month",
    preview: true,
    blurb: "For the startup at the top of the leaderboard when the month ends.",
  },
];

export const LOCKED_COUNT = 9;
