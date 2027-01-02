import { Globe, ChevronRight } from "lucide-react";
import { SiAppstore, SiGoogleplay } from "react-icons/si";
import type { Startup } from "@/lib/startup/profile";
import { Avatar } from "@/app/_components/shared/list-panel";
import { StartupName } from "@/app/_components/shared/startup-name";
import { BoostCounter } from "@/app/_components/shared/boost-counter";
import { StatusPills } from "@/app/_components/shared/status-pills";
import { parseProductLinks } from "@/lib/startup/structured";

interface Props {
  startup: Startup;
  /** Detailed view — shows metadata columns and platform icons. */
  expanded: boolean;
  selected: boolean;
  /** Position in the list, used to stagger the entrance. */
  index?: number;
  /** Only the list's first paint animates — see the caller for why. */
  animate?: boolean;
  /** Arrived since the reader was last here. */
  isNew?: boolean;
  onClick: () => void;
  /** A second click on the row: opens the startup's own page. */
  onOpen?: () => void;
}

/** Past this many rows the stagger would out-run the reader's attention. */
const MAX_STAGGERED = 12;

/**
 * Everything a row shows about a startup: boost count, logo, name and tagline.
 *
 * Shared with the inline preview's header, which is the same row with the
 * detail dropped open underneath it. Keeping one copy is what makes closing
 * the preview look still — when the two drifted apart, the row that came back
 * was a different height with different type, so the whole list jumped.
 */
export function StartupRowContent({
  startup: s,
  expanded = false,
  isNew = false,
}: {
  startup: Startup;
  /** Detailed view — the tagline truncates to one line so columns stay aligned. */
  expanded?: boolean;
  /** Arrived since the reader was last here. */
  isNew?: boolean;
}) {
  const tagline = s.tagline || s.description;

  return (
    <>
      <div className="shrink-0">
        <BoostCounter startup={s} />
      </div>

      <div className="shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.06]">
        <Avatar entity={s} size={12} />
      </div>

      {/* Name + tagline — fills the space, pushing detail columns to the right */}
      <div className="min-w-0 flex-1">
        {/* Wraps rather than truncates: the name is the one thing that can't
            lose its width to a pill on a narrow screen. */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
          <span className="flex min-w-0 items-center gap-1">
            {isNew && (
              <span
                title="New since your last visit"
                className="mr-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
              >
                <span className="sr-only">New since your last visit</span>
              </span>
            )}
            <StartupName
              startup={s}
              size={14}
              className="text-[0.9375rem] font-semibold tracking-[-0.01em] text-text"
            />
          </span>
          <StatusPills startup={s} />
        </div>

        {s.verified
          ? s.website && (
              <p className="truncate text-xs text-text-muted">{s.website}</p>
            )
          : s.contact_general && (
              <p className="truncate text-xs text-text-muted">
                {s.contact_general}
              </p>
            )}

        {tagline && (
          <p
            className={`mt-1 text-xs leading-relaxed text-text-subtle ${
              expanded ? "truncate" : "line-clamp-2"
            }`}
          >
            {tagline}
          </p>
        )}
      </div>
    </>
  );
}

/** A single row in the startups list (list view). */
export function StartupListRow({
  startup: s,
  expanded,
  selected,
  index = 0,
  animate = false,
  isNew = false,
  onClick,
  onOpen,
}: Props) {
  const links = expanded ? parseProductLinks(s.product_links) : {};

  // The after: hairline is inset, the way a grouped list separates its rows.
  return (
    <li
      className={`relative after:pointer-events-none after:absolute after:bottom-0 after:left-4 after:right-4 after:h-px after:bg-border/50 last:after:hidden ${
        animate ? "row-enter" : ""
      }`}
      style={
        animate
          ? { animationDelay: `${Math.min(index, MAX_STAGGERED) * 35}ms` }
          : undefined
      }
    >
      <button
        type="button"
        // One click opens the row here; a second one, straight after, goes to
        // the startup itself. `detail` counts the clicks of a run, so this
        // needs no timer and the first click still does its own work.
        onClick={(event) => {
          if (event.detail >= 2 && onOpen) {
            onOpen();
            return;
          }
          onClick();
        }}
        aria-pressed={selected}
        className={`group relative flex w-full select-none items-center gap-3.5 px-4 py-3.5 text-left transition-colors duration-200 ${
          selected
            ? "bg-brand-subtle/40"
            : s.has_boosted
              ? "bg-brand-subtle/10 hover:bg-bg-subtle/70"
              : "hover:bg-bg-subtle/70"
        }`}
      >
        {/* Selection reads as a marker in the margin, not a filled row */}
        <span
          aria-hidden
          className={`absolute bottom-2.5 left-0 top-2.5 w-[3px] rounded-r-full bg-brand transition-opacity duration-200 ${
            selected ? "opacity-100" : "opacity-0"
          }`}
        />

        <StartupRowContent startup={s} expanded={expanded} isNew={isNew} />

        {/* Metadata columns — only when expanded */}
        {expanded && (
          <>
            <span className="w-14 shrink-0 text-xs tabular-nums text-text-muted">
              {s.founded_year ?? "—"}
            </span>
            <span className="w-16 shrink-0 text-xs text-text-muted">
              {s.team_size ? `${s.team_size} ppl` : "—"}
            </span>
            <span className="w-24 shrink-0 truncate text-xs capitalize text-text-muted">
              {s.stage ?? "—"}
            </span>
            <span className="w-32 shrink-0 truncate text-xs text-text-muted">
              {s.industry ?? "—"}
            </span>
          </>
        )}

        {/* Platform icons — only in detailed view. Always reserve the column
            (even when empty) so the metadata columns line up across rows. */}
        {expanded && (
          <div className="flex w-16 shrink-0 items-center gap-2 text-text-subtle">
            {links.web && <Globe size={15} />}
            {links.ios && <SiAppstore size={15} />}
            {links.android && <SiGoogleplay size={15} />}
          </div>
        )}

        {/* The affordance appears on approach instead of sitting on every row */}
        <ChevronRight
          size={16}
          aria-hidden
          className="shrink-0 text-text-subtle opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 max-md:hidden"
        />
      </button>
    </li>
  );
}
