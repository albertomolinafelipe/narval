"use client";

import { Plus, Trash2 } from "lucide-react";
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
