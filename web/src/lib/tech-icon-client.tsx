"use client";

import { Code2 } from "lucide-react";
import { Icon, addCollection, type IconifyJSON } from "@iconify/react";
import deviconJson from "@iconify-json/devicon/icons.json";

// Register the Devicon set offline (no runtime network requests).
// SAFETY: the package declares its JSON as {}, but ships an Iconify collection.
const collection = deviconJson as IconifyJSON;
addCollection(collection);

const SLUGS = new Set(Object.keys(collection.icons));

// Only irregular names need an alias; everything else resolves by probing the
// set below. We own zero colours/paths — those come from the Devicon package.
const ALIASES: Record<string, string> = {
  golang: "go",
  k8s: "kubernetes",
  postgres: "postgresql",
  node: "nodejs",
  tailwind: "tailwindcss",
  aws: "amazonwebservices",
  kafka: "apachekafka",
};

/** Resolve a free-form tech name to a `devicon:` slug, or null if unknown. */
function resolveSlug(name: string): string | null {
  const normalized = name
    .toLowerCase()
    .trim()
    .replace(/[.\s/]/g, "");
  const base =
    ALIASES[normalized] ?? ALIASES[name.toLowerCase().trim()] ?? normalized;
  if (SLUGS.has(base)) return base;
  return null;
}

export default function TechIconClient({
  name,
  size,
}: {
  name: string;
  size: number;
}) {
  const slug = resolveSlug(name);
  return slug ? (
    <Icon icon={`devicon:${slug}`} width={size} height={size} />
  ) : (
    <Code2 size={size} className="text-text-subtle" />
  );
}
