"use client";

import { useState } from "react";
import { AlertTriangle, Check, ChevronDown } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { completeness, inconsistencies } from "@/lib/startup/completeness";

/**
 * Owner-only nudge: how finished the profile looks and what's still blank.
 * Collapsed to a bar by default — a founder who knows what's missing shouldn't
 * have to scroll past the list every visit.
 */
export function CompletenessCard({ startup }: { startup: Startup }) {
  const [open, setOpen] = useState(false);
  const { percent, missing } = completeness(startup);
  const warnings = inconsistencies(startup);

  if (missing.length === 0 && warnings.length === 0) return null;

  return (
    <div className="mb-6 overflow-hidden rounded-xl border border-border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-bg-subtle"
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-text">
              Your profile is {percent}% complete
            </span>
            {missing.length > 0 && (
              <span className="text-xs text-text-muted">
                {missing.length} {missing.length === 1 ? "thing" : "things"}{" "}
                left
              </span>
            )}
          </span>
          <span className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
            <span
              className="block h-full rounded-full bg-brand transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </span>
        </span>

        <ChevronDown
          size={16}
          className={`shrink-0 text-text-subtle transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="flex flex-col gap-3 border-t border-border px-4 py-3">
          {warnings.map((w) => (
            <p
              key={w}
              className="flex items-start gap-2 text-sm text-[var(--color-wip-text)]"
            >
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              {w}
            </p>
          ))}

          {missing.length > 0 && (
            <ul className="flex flex-col gap-2">
              {missing.map((item) => (
                <li key={item.id} className="flex items-start gap-2 text-sm">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-text-subtle" />
                  <span className="min-w-0">
                    <span className="text-text">{item.label}</span>{" "}
                    <span className="text-text-subtle">— {item.where}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {missing.length === 0 && (
            <p className="flex items-center gap-2 text-sm text-text-muted">
              <Check size={14} className="shrink-0 text-brand" />
              Everything else is filled in.
            </p>
          )}

          <p className="text-xs text-text-subtle">
            Only you can see this checklist.
          </p>
        </div>
      )}
    </div>
  );
}
