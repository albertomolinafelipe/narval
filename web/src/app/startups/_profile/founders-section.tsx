"use client";

import { useRef, useState } from "react";
import { Plus, Trash2, Pencil, Loader2, X, Users } from "lucide-react";
import { SiLinkedin } from "react-icons/si";
import ImageCropperModal from "@/app/_components/shared/image-cropper-modal";
import PrefixInput from "@/app/_components/shared/prefix-input";
import { normalizeToHandle } from "@/lib/startup/social-input";
import { uploadProfileImage } from "@/lib/graphql/editor";
import { useProfileImage } from "@/lib/startup/use-profile-image";
import { toast } from "sonner";
import type { Founder, Startup } from "@/lib/startup/profile";
import { ProfileCard, Section } from "./ui";
import { useSectionDraft, DraftActions } from "./section-draft";

const MAX_FOUNDERS = 5;

const LINKEDIN_PREFIX = "https://linkedin.com/in/";

function linkedinHref(value: string): string {
  return value.startsWith("http") ? value : LINKEDIN_PREFIX + value;
}

/** Portrait photo with initial fallback: 3:4 by default, square in a row. */
function Photo({
  name,
  url,
  square,
}: {
  name: string;
  url?: string;
  square?: boolean;
}) {
  const src = useProfileImage(url);
  return (
    <div
      className={`relative w-full overflow-hidden bg-bg-subtle ${
        square ? "h-full" : "rounded-lg"
      }`}
      style={square ? undefined : { aspectRatio: "3/4" }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span
          className={`flex h-full w-full items-center justify-center font-semibold text-brand ${square ? "text-sm" : "text-3xl"}`}
        >
          {name.charAt(0).toUpperCase() || "?"}
        </span>
      )}
    </div>
  );
}

/** Owner-only photo overlay: hover → blur + pencil/trash → pick → crop 3:4 → upload. */
function EditablePhoto({
  startupId,
  name,
  url,
  onChange,
}: {
  name: string;
  url?: string;
  startupId: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setCropSrc(URL.createObjectURL(file));
  };

  const closeCropper = () => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  };

  const onCropComplete = async (blob: Blob) => {
    setBusy(true);
    try {
      onChange(await uploadProfileImage(startupId, blob));
      closeCropper();
    } catch {
      toast.error("Could not upload the founder photo");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileChange}
      />
      <div
        className="group relative w-full overflow-hidden rounded-lg"
        style={{ aspectRatio: "3/4" }}
      >
        <Photo name={name} url={url} />
        <div
          className={`absolute inset-0 flex items-center justify-center gap-2 bg-black/25 transition-opacity md:bg-black/40 md:backdrop-blur-sm ${
            busy
              ? "opacity-100"
              : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
          }`}
        >
          {busy ? (
            <Loader2 size={18} className="animate-spin text-white" />
          ) : (
            <>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                aria-label={url ? "Change photo" : "Add photo"}
                className="flex items-center justify-center rounded-full bg-white/90 p-1.5 text-black transition hover:bg-white"
              >
                <Pencil size={15} />
              </button>
              {url && (
                <button
                  type="button"
                  onClick={() => onChange("")}
                  aria-label="Remove photo"
                  className="flex items-center justify-center rounded-full bg-white/90 p-1.5 text-danger transition hover:bg-white"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </>
          )}
        </div>
      </div>
      {cropSrc && (
        <ImageCropperModal
          imageSrc={cropSrc}
          aspect={3 / 4}
          cropShape="rect"
          title="Crop photo"
          onComplete={onCropComplete}
          onCancel={closeCropper}
        />
      )}
    </>
  );
}

const inputClass =
  "w-full rounded-lg border border-border bg-bg px-2 py-1 text-sm text-text outline-none focus:border-brand";

function clean(founders: Founder[]) {
  return founders
    .map((f) => ({ ...f, name: f.name.trim() }))
    .filter((f) => f.name);
}

export function FoundersSection({ startup }: { startup: Startup }) {
  const founders = startup.founders ?? [];
  const { isOwner, draft, setDraft, actions } = useSectionDraft(
    "founders",
    founders,
    (value) => JSON.stringify(clean(value)),
  );
  const [focusedRow, setFocusedRow] = useState<number | null>(null);
  // Viewer: a row per founder. Portraits at card width would be the biggest
  // thing in the column, and a profile is about the company first.
  if (!isOwner) {
    if (founders.length === 0) return null;
    return (
      <ProfileCard title="Founders" icon={<Users size={17} />}>
        <ul className="flex flex-col gap-3">
          {founders.map((f) => (
            <li key={f.id} className="flex items-center gap-3">
              <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full">
                <Photo name={f.name} url={f.photo_url} square />
              </span>
              <p className="min-w-0 flex-1 break-words text-sm font-medium text-text">
                {f.name}
              </p>
              {f.linkedin && (
                <a
                  href={linkedinHref(f.linkedin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${f.name} on LinkedIn`}
                  title={`${f.name} on LinkedIn`}
                  className="shrink-0 text-text-subtle transition hover:text-brand"
                >
                  <SiLinkedin size={18} />
                </a>
              )}
            </li>
          ))}
        </ul>
      </ProfileCard>
    );
  }

  // Owner: inline draft editor.
  const atLimit = draft.length >= MAX_FOUNDERS;
  const hasLinkErrors = draft.some(
    (f) => normalizeToHandle(f.linkedin ?? "", LINKEDIN_PREFIX).error,
  );

  const setRow = (i: number, patch: Partial<Founder>) =>
    setDraft((d) => d.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const addRow = () => {
    if (atLimit) return;
    const id = crypto.randomUUID();
    setDraft((d) => [...d, { id, name: "", linkedin: "", photo_url: "" }]);
  };
  const removeRow = (i: number) => setDraft((d) => d.filter((_, j) => j !== i));

  return (
    <Section title="Founders">
      <div className="grid grid-cols-2 gap-5 md:grid-cols-[repeat(auto-fill,minmax(160px,200px))]">
        {draft.map((f, i) => (
          <div key={f.id} className="flex min-w-0 flex-col gap-2">
            <div className="relative">
              <EditablePhoto
                startupId={startup.id}
                name={f.name}
                url={f.photo_url}
                onChange={(url) => setRow(i, { photo_url: url })}
              />
              <button
                type="button"
                onClick={() => removeRow(i)}
                aria-label="Remove founder"
                className="absolute right-1.5 top-1.5 z-10 flex items-center justify-center rounded-full bg-black/50 p-1 text-white transition hover:bg-danger"
              >
                <X size={13} />
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <input
                value={f.name}
                placeholder="Founder name"
                onChange={(e) => setRow(i, { name: e.target.value })}
                className={inputClass}
              />
              {(() => {
                const { handle, error } = normalizeToHandle(
                  f.linkedin ?? "",
                  LINKEDIN_PREFIX,
                );
                return (
                  <>
                    <PrefixInput
                      prefix="linkedin.com/in/"
                      value={handle}
                      invalid={!!error}
                      placeholder="handle"
                      onFocus={() => setFocusedRow(i)}
                      onBlur={() => setFocusedRow(null)}
                      onChange={(v) => {
                        const next = normalizeToHandle(v, LINKEDIN_PREFIX);
                        setRow(i, {
                          linkedin: next.error
                            ? v
                            : next.handle
                              ? LINKEDIN_PREFIX + next.handle
                              : "",
                        });
                      }}
                    />
                    {error ? (
                      <p className="text-xs text-danger">{error}</p>
                    ) : focusedRow === i ? (
                      <p className="text-xs text-text-subtle">
                        Paste the link or just the handle
                      </p>
                    ) : null}
                  </>
                );
              })()}
            </div>
          </div>
        ))}

        {/* Add card — shown when under limit */}
        {!atLimit && (
          <button
            type="button"
            onClick={addRow}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border text-text-subtle transition hover:border-brand hover:text-text"
            style={{ aspectRatio: "3/4" }}
          >
            <Plus size={20} />
            <span className="text-xs">Add founder</span>
          </button>
        )}
      </div>

      <DraftActions {...actions} invalid={hasLinkErrors} />
    </Section>
  );
}
