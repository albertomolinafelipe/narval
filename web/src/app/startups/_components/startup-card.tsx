import Link from "next/link";
import { startupPath } from "@/lib/startup-url";
import { formatLocation } from "@/lib/startup/location";
import Image from "next/image";
import { MapPin } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { Avatar } from "@/app/_components/shared/list-panel";
import { StartupName } from "@/app/_components/shared/startup-name";
import { BoostCounter } from "@/app/_components/shared/boost-counter";
import { StatusPills } from "@/app/_components/shared/status-pills";

interface Props {
  startup: Startup;
  /** Arrived since the reader was last here. */
  isNew?: boolean;
}

/** A single startup in the grid view — banner-led, unlike the text list row. */
export function StartupCard({ startup: s, isNew = false }: Props) {
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-bg transition hover:border-brand/40 hover:shadow-md">
      {/* Banner, or the same gradient the profile page falls back to */}
      <div className="relative w-full shrink-0" style={{ aspectRatio: "16/6" }}>
        {s.banner_image ? (
          <Image
            src={s.banner_image}
            alt={`${s.name} banner`}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                "linear-gradient(135deg, var(--color-brand-subtle) 0%, var(--color-bg-raised) 100%)",
            }}
          />
        )}

        {/* Straddles the banner edge, as on the profile page. The ring is the
              card's own background, so the logo reads as sitting on top rather
              than being cut into the image. */}
        <span className="absolute -bottom-6 left-4 block rounded-lg ring-4 ring-bg">
          <Avatar entity={s} size={12} />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-3">
        {/* The logo occupies the left of this row from the banner above it. */}
        <div className="flex min-h-6 items-start justify-end">
          <div className="relative z-10">
            <BoostCounter startup={s} />
          </div>
        </div>

        <p className="flex items-center gap-1 text-sm font-semibold text-text">
          {isNew && (
            <span
              title="New since your last visit"
              className="mr-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
            >
              <span className="sr-only">New since your last visit</span>
            </span>
          )}
          <Link
            className="min-w-0 after:absolute after:inset-0"
            href={startupPath(s)}
          >
            <StartupName startup={s} size={14} />
          </Link>
        </p>

        {(s.tagline || s.description) && (
          <p className="line-clamp-2 text-xs text-text-muted">
            {s.tagline || s.description}
          </p>
        )}

        {/* Meta pinned to the bottom so cards in a row line up */}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2 text-xs text-text-subtle">
          <StatusPills startup={s} />
          {s.stage && (
            <span className="rounded-full bg-bg-subtle px-2 py-0.5 capitalize">
              {s.stage}
            </span>
          )}
          {s.industry && (
            <span className="rounded-full bg-bg-subtle px-2 py-0.5">
              {s.industry}
            </span>
          )}
          {s.location && (
            <span className="flex min-w-0 items-center gap-1">
              <MapPin size={11} className="shrink-0" />
              <span className="truncate">{formatLocation(s.location)}</span>
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
