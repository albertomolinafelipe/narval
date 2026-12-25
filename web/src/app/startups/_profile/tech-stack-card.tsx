"use client";

import { Code2 } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { parseTechStack, TechIcon } from "@/lib/tech-icons";
import { ProfileCard } from "./ui";

/**
 * What the product is built with, as named pills.
 *
 * The same stack is editable on the Contributing tab, where it is laid out as a
 * grid of large icons for a reader who came to contribute. Here it is one line
 * of a profile among several, so it reads as pills: this card is for the
 * passer-by who wants to know in two seconds, not the developer.
 */
export function TechStackCard({ startup }: { startup: Startup }) {
  const tags = parseTechStack(startup.tech_stack);
  if (tags.length === 0) return null;

  return (
    <ProfileCard title="Technologies" icon={<Code2 size={17} />}>
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li
            key={tag}
            className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-bg-subtle/60 py-1 pl-1.5 pr-3 text-xs font-medium text-text"
          >
            <TechIcon name={tag} size={18} />
            {tag}
          </li>
        ))}
      </ul>
    </ProfileCard>
  );
}
