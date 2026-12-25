import shareCard from "@/app/_og/narval.png";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://gonarval.com";
export const SITE_NAME = "Narval";
export const SITE_DESCRIPTION =
  "The startups being built right now — who they are, who's hiring, and who's raising.";

// Pre-rendered to keep the OG renderer and its WASM out of the Worker bundle.
export const SITE_IMAGE = {
  url: shareCard.src,
  width: shareCard.width,
  height: shareCard.height,
  type: "image/png",
  alt: "Narval — the startup directory",
};
