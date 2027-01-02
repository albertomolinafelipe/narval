"use client";

import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import type {
  OpenRole,
  RoleArea,
  RoleCommitment,
  RolePlace,
  Startup,
} from "@/lib/startup/profile";
import { ROLE_AREAS, ROLE_COMMITMENTS, ROLE_PLACES } from "@/lib/enums";
import {
  encodeOpenRoles,
  parseOpenRoles,
  roleLabel,
} from "@/lib/startup/roles";
import { Button } from "@/components/ui/button";
import { useSectionDraft } from "./section-draft";

const MAX_ROLES = 8;

const inputBase =
  "rounded-lg border border-border bg-bg px-2 py-1 text-sm outline-none focus:border-brand";

/**
 * Openings are a list of objects, so unlike the single-value fields around it
 * this editor keeps a draft of the whole list and saves it in one go: a
 * half-typed title should not reach the public profile on every keystroke.
 */
export function RolesEditor({ startup }: { startup: Startup }) {
  const { draft, setDraft, actions } = useSectionDraft(
    "open_roles",
    parseOpenRoles(startup.open_roles),
    encodeOpenRoles,
  );
  const { saving: isSaving, dirty, onSave, onCancel } = actions;
  const [openDetails, setOpenDetails] = useState<Record<number, boolean>>({});

  const update = (index: number, patch: Partial<OpenRole>) =>
    setDraft((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-bg-subtle/40 p-3">
      <span className="text-sm font-medium text-text">Open roles</span>

      {draft.length === 0 ? (
        <p className="text-xs text-text-muted">
          No openings listed. Candidates still see that you&apos;re open to
          talent.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {draft.map((role, index) => (
            <li
              key={index}
              className="flex flex-col gap-2 rounded-lg border border-border bg-bg p-2.5"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={role.title}
                  maxLength={60}
                  placeholder="Role title"
                  disabled={isSaving}
                  onChange={(e) => update(index, { title: e.target.value })}
                  className={`${inputBase} min-w-0 flex-1`}
                />
                <button
                  type="button"
                  aria-label={`Remove ${role.title || "opening"}`}
                  disabled={isSaving}
                  onClick={() =>
                    setDraft((rows) => rows.filter((_, i) => i !== index))
                  }
                  className="shrink-0 rounded p-1.5 text-text-subtle transition hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <Picker<RoleArea>
                  label="Area"
                  value={role.area ?? ""}
                  options={ROLE_AREAS}
                  disabled={isSaving}
                  onChange={(v) => update(index, { area: v })}
                />
                <Picker<RoleCommitment>
                  label="Commitment"
                  value={role.commitment ?? ""}
                  options={ROLE_COMMITMENTS}
                  disabled={isSaving}
                  onChange={(v) => update(index, { commitment: v })}
                />
                <Picker<RolePlace>
                  label="Place"
                  value={role.place ?? ""}
                  options={ROLE_PLACES}
                  disabled={isSaving}
                  onChange={(v) => update(index, { place: v })}
                />
              </div>

              {/* Everything a candidate reads before writing. Folded away,
                  because a title and three pickers are enough to list a role
                  and most of this is written once. */}
              <button
                type="button"
                onClick={() =>
                  setOpenDetails((rows) => ({
                    ...rows,
                    [index]: !rows[index],
                  }))
                }
                aria-expanded={!!openDetails[index]}
                className="flex items-center gap-1 self-start text-xs font-medium text-text-muted transition-colors hover:text-text"
              >
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${
                    openDetails[index] ? "rotate-180" : ""
                  }`}
                />
                {describeDetails(role)}
              </button>

              {openDetails[index] && (
                <div className="flex flex-col gap-2 border-t border-border pt-2.5">
                  <Field label="About the role">
                    <textarea
                      rows={3}
                      value={role.summary ?? ""}
                      maxLength={600}
                      placeholder="What the job is, in a couple of lines."
                      disabled={isSaving}
                      onChange={(e) =>
                        update(index, { summary: e.target.value })
                      }
                      className={`${inputBase} w-full resize-y`}
                    />
                  </Field>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Lines
                      label="What you'll do"
                      value={role.duties ?? []}
                      disabled={isSaving}
                      onChange={(duties) => update(index, { duties })}
                    />
                    <Lines
                      label="What we're looking for"
                      value={role.wants ?? []}
                      disabled={isSaving}
                      onChange={(wants) => update(index, { wants })}
                    />
                  </div>

                  <div className="grid gap-2 sm:grid-cols-3">
                    <Field label="Salary range">
                      <input
                        type="text"
                        value={role.salary ?? ""}
                        maxLength={60}
                        placeholder="€40K – €55K"
                        disabled={isSaving}
                        onChange={(e) =>
                          update(index, { salary: e.target.value })
                        }
                        className={`${inputBase} w-full`}
                      />
                    </Field>
                    <Field label="Reports to">
                      <input
                        type="text"
                        value={role.reports_to ?? ""}
                        maxLength={60}
                        placeholder="Head of Product"
                        disabled={isSaving}
                        onChange={(e) =>
                          update(index, { reports_to: e.target.value })
                        }
                        className={`${inputBase} w-full`}
                      />
                    </Field>
                    <Field label="Start date">
                      <input
                        type="text"
                        value={role.start ?? ""}
                        maxLength={60}
                        placeholder="As soon as possible"
                        disabled={isSaving}
                        onChange={(e) =>
                          update(index, { start: e.target.value })
                        }
                        className={`${inputBase} w-full`}
                      />
                    </Field>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="soft"
          disabled={isSaving || draft.length >= MAX_ROLES}
          onClick={() => setDraft((rows) => [...rows, { title: "" }])}
        >
          <Plus size={14} />
          Add role
        </Button>

        {dirty && (
          <>
            <Button
              type="button"
              size="sm"
              disabled={isSaving}
              onClick={onSave}
            >
              Save roles
            </Button>
            <button
              type="button"
              disabled={isSaving}
              onClick={onCancel}
              className="text-xs text-text-muted hover:text-text"
            >
              Cancel
            </button>
          </>
        )}

        {draft.length >= MAX_ROLES && (
          <span className="text-xs text-text-subtle">
            {MAX_ROLES} roles max
          </span>
        )}
      </div>
    </div>
  );
}

/** A closed list renders as a native select: short, and keyboard-friendly. */
function Picker<T extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly T[];
  disabled: boolean;
  onChange: (value: T | undefined) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[0.7rem] uppercase tracking-wide text-text-subtle">
        {label}
      </span>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(options.find((v) => v === e.target.value))}
        className={`${inputBase} w-full`}
      >
        <option value="">—</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {roleLabel(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Says whether a role already carries detail, so the owner knows before
 *  opening it whether there is anything in there. */
function describeDetails(role: OpenRole): string {
  const filled = [
    role.summary,
    role.duties?.length,
    role.wants?.length,
    role.salary,
    role.reports_to,
    role.start,
  ].filter(Boolean).length;
  return filled > 0 ? `Details (${filled})` : "Add details";
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[0.7rem] uppercase tracking-wide text-text-subtle">
        {label}
      </span>
      {children}
    </label>
  );
}

/**
 * A short list typed as lines. One textarea rather than a row of inputs with
 * their own add and remove buttons: the owner is writing bullet points, and
 * a line break is how anyone writes those.
 */
function Lines({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string[];
  disabled: boolean;
  onChange: (value: string[]) => void;
}) {
  return (
    <Field label={`${label} (one per line)`}>
      <textarea
        rows={4}
        value={value.join("\n")}
        disabled={disabled}
        placeholder="One point per line"
        onChange={(e) =>
          onChange(
            e.target.value
              .split("\n")
              // Keeps a line the owner is still typing, drops the empties on
              // the way out; the schema caps the list at six.
              .map((line) => line.trimStart())
              .slice(0, 6),
          )
        }
        className={`${inputBase} w-full resize-y`}
      />
    </Field>
  );
}
