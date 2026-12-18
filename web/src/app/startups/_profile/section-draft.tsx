"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfileEdit } from "./edit-context";

interface Actions {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onCancel: () => void;
}

// Follow the server value until the user edits. A background refresh or the
// completion of an earlier save must not overwrite edits made in the meantime.
export function useSectionDraft<T>(
  field: "features" | "founders" | "milestones",
  saved: T,
  clean: (value: T) => T,
) {
  const { isOwner, save } = useProfileEdit();
  const [edits, setEdits] = useState<T | null>(null);
  const [saving, setSaving] = useState(false);
  const draft = edits ?? saved;
  const setDraft = (update: (value: T) => T) =>
    setEdits((current) => update(current ?? saved));
  const payload = JSON.stringify(clean(draft));
  const actions: Actions = {
    dirty: edits !== null && payload !== JSON.stringify(clean(saved)),
    saving,
    onCancel: () => setEdits(null),
    onSave: async () => {
      setSaving(true);
      try {
        await save({ [field]: payload });
        setEdits((current) => (current === edits ? null : current));
      } catch {
        // ProfileEditProvider reports the failure. Keep the draft for retry.
      } finally {
        setSaving(false);
      }
    },
  };
  return { isOwner, draft, setDraft, actions };
}

export function DraftActions({
  dirty,
  saving,
  onCancel,
  onSave,
  invalid,
}: Actions & { invalid?: boolean }) {
  if (!dirty) return null;
  return (
    <div className="mt-4 flex items-center justify-end gap-2">
      <Button variant="ghost" size="sm" onClick={onCancel} disabled={saving}>
        Cancel
      </Button>
      <Button size="sm" onClick={onSave} disabled={saving || invalid}>
        {saving && <Loader2 size={14} className="animate-spin" />} Save
      </Button>
    </div>
  );
}
