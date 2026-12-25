"use client";

import dynamic from "next/dynamic";

// Keep the full Devicon collection out of the Worker and directory's initial JS.
const ClientIcon = dynamic(() => import("./tech-icon-client"), { ssr: false });

export function TechIcon({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0"
      style={{ width: size, height: size }}
    >
      <ClientIcon name={name} size={size} />
    </span>
  );
}

/** Small icon node for inline use (e.g. compact panel pills). */
export function getTechIcon(name: string): React.ReactNode {
  return <TechIcon name={name} size={14} />;
}

/** Parse a comma-separated tech stack string into trimmed names. */
export function parseTechStack(techStack: string | null | undefined): string[] {
  if (!techStack) return [];
  return techStack
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}
