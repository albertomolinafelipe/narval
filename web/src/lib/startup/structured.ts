import { z } from "zod";
import type { Startup } from "./profile";

// Validate writes strictly, but tolerate malformed legacy entries on read.
function decode(raw?: string | null): unknown {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}
function entries<T>(value: unknown, schema: z.ZodType<T>): T[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const parsed = schema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}
const feature = z.object({
  title: z.string().trim().min(1),
  description: z.string().optional(),
});
export type Feature = z.infer<typeof feature>;
const milestone = z.object({
  text: z.string().trim().min(1),
  link: z.string().optional(),
  category: z.enum(["launch", "funding", "product", "team", "growth", "award"]),
});
export type Milestone = z.infer<typeof milestone>;
export type MilestoneCategory = Milestone["category"];
const milestones = z.object({
  items: z.array(milestone).max(50),
  achieved: z.int().nonnegative(),
});
export type MilestoneData = z.infer<typeof milestones>;
const link = z.string().trim().min(1);
const platforms = ["web", "ios", "android"] as const;
const productLinks = z.partialRecord(z.enum(platforms), link);
export const productStatus = z.enum([
  "coming-soon",
  "waitlist",
  "beta",
  "live",
]);
export type ProductStatus = z.infer<typeof productStatus>;
export const structuredFields = {
  features: z.array(feature).max(4),
  milestones,
  product_links: productLinks,
};

export function parseProductLinks(raw?: string | null) {
  const value = decode(raw);
  const result: z.infer<typeof productLinks> = {};
  if (value && typeof value === "object") {
    for (const key of platforms) {
      const parsed = link.safeParse(Reflect.get(value, key));
      if (parsed.success) result[key] = parsed.data;
    }
  }
  return result;
}
export function parseGallery(raw?: string | null) {
  return entries(decode(raw), link);
}
export function parseFeatures(raw?: string) {
  return entries(decode(raw), feature);
}
export function parseMilestones(raw?: string): MilestoneData {
  const value = decode(raw);
  if (!value || typeof value !== "object") return { items: [], achieved: 0 };
  const items = entries(Reflect.get(value, "items"), milestone);
  const achieved = Math.trunc(Number(Reflect.get(value, "achieved")) || 0);
  return { items, achieved: Math.max(0, Math.min(items.length, achieved)) };
}
export function hasProductContent(
  profile: Pick<
    Startup,
    "gallery" | "product_links" | "features" | "product_status"
  >,
) {
  return (
    parseGallery(profile.gallery).length > 0 ||
    productStatus.safeParse(profile.product_status).success ||
    parseFeatures(profile.features).length > 0 ||
    Object.keys(parseProductLinks(profile.product_links)).length > 0
  );
}
