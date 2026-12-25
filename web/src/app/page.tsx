import Link from "next/link";
import AppHeader from "@/app/_components/layout/app-header";
import { HomeHero } from "@/app/home-hero";
import { HomeWindows } from "@/app/home-windows";
import { BackgroundBlobs } from "@/app/_components/shared/background-blobs";
import { HomeWaves } from "@/app/home-waves";
import { HomeWordmark } from "@/app/home-wordmark";
import { HomeLogo } from "@/app/home-logo";
import { HomeStartupWheel, HomeWheelWords } from "@/app/home-startup-wheel";
import { HomeScrollCue } from "@/app/home-scroll-cue";
import { AboutScene01 } from "@/app/_scenes/about-scene-01";
import { AboutScene02 } from "@/app/_scenes/about-scene-02";
import { AboutScene03 } from "@/app/_scenes/about-scene-03";
import { AboutScene04 } from "@/app/_scenes/about-scene-04";
import { AboutScene05 } from "@/app/_scenes/about-scene-05";
import { AboutScene06 } from "@/app/_scenes/about-scene-06";
import { AboutScene07 } from "@/app/_scenes/about-scene-07";
import { StoryPlayer } from "@/app/_scenes/story-player";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      {/* Full-screen banner */}
      <div
        className="relative flex min-h-screen flex-1 flex-col overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, var(--color-brand-subtle) 0%, var(--color-bg-raised) 60%, var(--color-bg-subtle) 100%)",
        }}
      >
        {/* Animated decorative blobs */}
        <BackgroundBlobs />

        {/* Wave horizon, over the blobs so it reads as water lit from behind */}
        <HomeWaves />

        {/* Floating decorative windows — desktop only, behind hero content */}
        <HomeWindows />

        {/* Header sits on top of the banner */}
        <AppHeader />

        {/* Hero content — centered in remaining space */}
        <main className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
          <HomeLogo className="mb-8 h-64 w-64 max-md:h-44 max-md:w-44" />
          <HomeWordmark />
          <HomeHero />
          <HomeStartupWheel />
        </main>

        {/* Scroll cue — a sibling of <main>, which takes no pointer events */}
        <div className="pointer-events-none relative z-20 md:absolute md:inset-x-0 md:bottom-16 md:[@media(max-height:790px)]:static flex justify-center">
          <HomeScrollCue targetId="about" />
        </div>

        {/* Footer */}
        <footer className="relative z-10 flex h-14 flex-shrink-0 items-center justify-center gap-4 text-sm text-text-muted">
          <span>© {new Date().getFullYear()} Narval</span>
          <span>·</span>
          <Link
            href="/about"
            className="hover:text-text-muted transition-colors"
          >
            About
          </Link>
        </footer>
      </div>

      {/* Second screen — what the hero's arrow scrolls down to: the story of
          what Narval is, told as a scene rather than a block of copy. */}
      <div id="about">
        {/* The wheel's underside gets its own clipping box. `overflow-hidden`
            anywhere above the scene would stop its stage pinning to the
            viewport, and the scene is nothing without that. */}
        <div className="relative h-64 overflow-hidden bg-bg md:hidden">
          <HomeWheelWords />
        </div>

        {/* The story runs dark whatever the reader's theme is: `dark` is where
            the navy palette is declared, so scoping it here recolours this
            stretch with the tokens the rest of the app already uses. */}
        <div className="dark overflow-x-clip bg-bg text-text">
          <AboutScene01 />
          <AboutScene02 />
          <AboutScene03 />
          <AboutScene04 />
          <AboutScene05 />
          <AboutScene06 />
          <AboutScene07 />

          {/* Inside the dark wrapper so the pill takes the story's palette. */}
          <StoryPlayer targetId="about" />
        </div>
      </div>
    </div>
  );
}
