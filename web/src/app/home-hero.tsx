"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SpecularEdge } from "@/app/_components/shared/specular-edge";

const slogans = [
  "Discover startups. Connect with investors.",
  "Where builders meet backers.",
  "The startup ecosystem, all in one place.",
  "Fund the future. Build what matters.",
];

export function HomeHero() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let next: ReturnType<typeof setTimeout>;
    const interval = setInterval(() => {
      setVisible(false);
      next = setTimeout(() => {
        setIndex((i) => (i + 1) % slogans.length);
        setVisible(true);
      }, 350);
    }, 3200);
    return () => {
      clearInterval(interval);
      clearTimeout(next);
    };
  }, []);

  return (
    <>
      <p
        className="mt-6 h-10 max-w-2xl text-xl xl:text-2xl text-text-muted max-md:text-xl"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(10px)",
          transition: "opacity 350ms ease, transform 350ms ease",
        }}
      >
        {slogans[index]}
      </p>

      <div className="pointer-events-auto mt-10 flex">
        <Button
          asChild
          size="lg"
          className="relative w-full text-base sm:w-auto"
        >
          <Link href="/startups">
            Browse Startups
            {/* Sits inside the link so the light traces its exact edge; the
                layer takes no pointer events, so the link still behaves like
                a link. White reads on the brand fill in either theme. */}
            <SpecularEdge radius={8} intensity={1.7} thickness={1.6} />
          </Link>
        </Button>
      </div>
    </>
  );
}
