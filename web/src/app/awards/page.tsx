import type { Metadata } from "next";
import AwardsClient from "./awards-client";

const description =
  "See which startups have the most active boosts across Narval and in each sector. Each boost counts for 7 days.";

export const metadata: Metadata = {
  title: "Awards",
  description,
  openGraph: { title: "Awards · Narval", description },
};

export default function AwardsPage() {
  return <AwardsClient />;
}
