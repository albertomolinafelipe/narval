"use client";

import { Plus, X } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { Section } from "./ui";
import { useSectionDraft, DraftActions } from "./section-draft";

import { parseFeatures, type Feature } from "@/lib/startup/structured";

const MAX_FEATURES = 4;
const MAX_TITLE = 30;
const MAX_DESC = 70;

/** Normalize for save + dirty comparison: trim, drop empty-title rows. */
function clean(items: Feature[]): Feature[] {
  return items
    .map((f) => ({
      title: f.title.trim(),
      description: f.description?.trim() || undefined,
    }))
    .filter((f) => f.title);
}

const inputClass =
  "w-full rounded-lg border border-border bg-bg px-2 py-1 text-sm text-text outline-none focus:border-brand";

export function FeaturesSection({ startup }: { startup: Startup }) {
  const items = parseFeatures(startup.features);
  const { isOwner, draft, setDraft, actions } = useSectionDraft(
    "features",
    items,
    (value) => JSON.stringify(clean(value)),
  );

  // Viewer: read-only grid, hidden when empty.
  if (!isOwner) {
    if (items.length === 0) return null;
    return (
      <Section title="Features">
        <FeatureList items={items} />
      </Section>
    );
  }

  // Owner: inline draft editor.
  const atLimit = draft.length >= MAX_FEATURES;

  const setItem = (i: number, patch: Partial<Feature>) =>
    setDraft((d) => d.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const addItem = () => {
    if (atLimit) return;
    setDraft((d) => [...d, { title: "", description: "" }]);
  };
  const removeItem = (i: number) =>
    setDraft((d) => d.filter((_, j) => j !== i));

  return (
    <Section title="Features">
      <div className="flex flex-col gap-2">
        {draft.map((f, i) => (
          <div
            key={i}
            className="flex items-start gap-2 rounded-lg border border-border bg-bg-subtle/30 p-2"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <input
                value={f.title}
                placeholder="Feature (e.g. Real-time collaboration)"
                onChange={(e) => setItem(i, { title: e.target.value })}
                className={inputClass}
                maxLength={MAX_TITLE}
              />
              <input
                value={f.description ?? ""}
                placeholder="Short description (optional)"
                onChange={(e) => setItem(i, { description: e.target.value })}
                className={`${inputClass} text-text-muted`}
                maxLength={MAX_DESC}
              />
            </div>

            <button
              type="button"
              onClick={() => removeItem(i)}
              aria-label="Remove feature"
              className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-text-subtle transition hover:bg-danger/10 hover:text-danger"
            >
              <X size={15} />
            </button>
          </div>
        ))}

        {!atLimit && (
          <button
            type="button"
            onClick={addItem}
            className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border py-2 text-sm text-text-subtle transition hover:border-brand hover:text-text"
          >
            <Plus size={16} /> Add feature
          </button>
        )}
      </div>

      <DraftActions {...actions} />
    </Section>
  );
}

/** Read-only feature list — single column, no per-item card. */
function FeatureList({ items }: { items: Feature[] }) {
  return (
    <div className="flex flex-col gap-4">
      {items.map((f, i) => (
        <div key={i} className="flex items-start gap-2.5">
          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-text">{f.title}</p>
            {f.description && (
              <p className="mt-0.5 text-xs leading-relaxed text-text-muted">
                {f.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
