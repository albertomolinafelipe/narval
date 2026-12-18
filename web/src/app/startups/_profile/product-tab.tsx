"use client";

import {
  parseFeatures,
  parseGallery,
  productStatus,
  type ProductStatus,
} from "@/lib/startup/structured";
import { getStartupProductLinks } from "@/lib/startup/links";
import { StartupLinks } from "./startup-links";
import type { Startup } from "@/lib/startup/profile";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Section } from "./ui";
import { GallerySection } from "./gallery-section";
import { FeaturesSection } from "./features-section";
import { useProfileEdit } from "./edit-context";

const STATUSES: { value: ProductStatus; label: string; className: string }[] = [
  {
    value: "coming-soon",
    label: "Coming soon",
    className:
      "border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  {
    value: "waitlist",
    label: "Waitlist open",
    className:
      "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    value: "beta",
    label: "In beta",
    className: "border-brand/30 bg-brand-subtle text-brand",
  },
  {
    value: "live",
    label: "Live",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
];

const NONE = "none";

function StatusBadge({ value }: { value: string }) {
  const status = STATUSES.find((s) => s.value === value);
  if (!status) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${status.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status.label}
    </span>
  );
}

function StatusEditor({ value }: { value: string }) {
  const { save } = useProfileEdit();
  return (
    <Select
      value={value || NONE}
      onValueChange={(val) =>
        save({ product_status: val === NONE ? "" : productStatus.parse(val) })
      }
    >
      <SelectTrigger className="w-fit gap-2 pr-3">
        {value ? (
          <StatusBadge value={value} />
        ) : (
          <span className="text-text-subtle">No status</span>
        )}
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>No status</SelectItem>
        {STATUSES.map((s) => (
          <SelectItem key={s.value} value={s.value}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ProductTab({ startup }: { startup: Startup }) {
  const { isOwner } = useProfileEdit();
  const status = productStatus.safeParse(startup.product_status).data;
  const links = getStartupProductLinks(startup);
  const showGallery = isOwner || parseGallery(startup.gallery).length > 0;
  const showDetails =
    isOwner ||
    !!status ||
    links.length > 0 ||
    parseFeatures(startup.features).length > 0;
  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
      {showGallery && (
        <div className="min-w-0 flex-1">
          <GallerySection startup={startup} />
        </div>
      )}
      {showDetails && (
        <div
          className={
            showGallery
              ? "flex min-w-0 flex-col gap-8 lg:w-1/4"
              : "flex w-full flex-col gap-8"
          }
        >
          {isOwner ? (
            <Section title="Launch status">
              <StatusEditor value={status ?? ""} />
            </Section>
          ) : (
            status && (
              <Section title="Status">
                <StatusBadge value={status} />
              </Section>
            )
          )}
          <FeaturesSection startup={startup} />
          {links.length > 0 && (
            <Section title="Available on">
              <StartupLinks links={links} />
            </Section>
          )}
        </div>
      )}
    </div>
  );
}
