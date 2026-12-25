import type { Metadata } from "next";
import AppHeader from "@/app/_components/layout/app-header";
import { AboutAct01 } from "@/app/_acts/about-act-01";
import { AboutAct02 } from "@/app/_acts/about-act-02";
import { AboutAct03 } from "@/app/_acts/about-act-03";

export const metadata: Metadata = {
  title: "About",
  description: "The platform for startup discovery.",
};

/**
 * The About page, told in acts.
 *
 * A second, shorter telling of the story that runs on the home page: three
 * acts rather than seven scenes. It runs
 * dark whatever the reader's theme is — `dark` is where the navy palette is
 * declared, so scoping it here recolours the page with the tokens the rest of
 * the app already uses.
 */
export default function AboutPage() {
  return (
    <div className="dark min-h-screen overflow-x-clip bg-bg text-text">
      <AppHeader />
      <AboutAct01 />
      <AboutAct02 />
      <AboutAct03 />
    </div>
  );
}
