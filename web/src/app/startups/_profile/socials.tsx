"use client";

import { useState, type ComponentType } from "react";
import { toast } from "sonner";
import { useVerifyStartupDomain } from "@/lib/graphql/editor";
import { Plus, Check, X, Pencil, Globe, BadgeCheck } from "lucide-react";
import { InstagramGradientIcon } from "@/app/_components/shared/instagram-icon";
import { SiAppstore, SiGoogleplay } from "react-icons/si";
import type { Startup, StartupPatch } from "@/lib/startup/profile";
import { parseProductLinks } from "@/lib/startup/structured";
import { SOCIAL_PLATFORMS } from "@/lib/startup/links";
import { normalizeToHandle } from "@/lib/startup/social-input";
import PrefixInput from "@/app/_components/shared/prefix-input";
import { Button } from "@/components/ui/button";
import { useProfileEdit } from "./edit-context";
import { InstagramVerification } from "./instagram-verification";
import { useInlineEdit } from "./editable";

interface LinkDef {
  id: string;
  label: string;
  /** Overrides the displayed text in non-editing mode (falls back to suffix then label). */
  displayLabel?: string;
  prefix: string;
  Icon: ComponentType<{ size?: number; className?: string }>;
  placeholder: string;
  getValue: (startup: Startup) => string;
  saveValue: (suffix: string, startup: Startup) => StartupPatch;
}

const SOCIAL_LINKS: LinkDef[] = SOCIAL_PLATFORMS.map((p) => ({
  id: p.id,
  label: p.label,
  prefix: p.prefix,
  Icon: p.Icon,
  placeholder: p.placeholder,
  getValue: p.get,
  saveValue: (suffix) => {
    const handle = p.id === "instagram" ? suffix.replace(/^@/, "") : suffix;
    return { [p.id]: handle ? `${p.prefix}${handle}` : "" };
  },
}));

const LINKS: LinkDef[] = [
  ...SOCIAL_LINKS,
  {
    id: "ios",
    label: "App Store",
    displayLabel: "iOS",
    prefix: "https://apps.apple.com/",
    Icon: SiAppstore,
    placeholder: "app/your-app/id…",
    getValue: (s) => parseProductLinks(s.product_links)["ios"] ?? "",
    saveValue: (suffix, s) => {
      const links = parseProductLinks(s.product_links);
      const url = suffix ? `https://apps.apple.com/${suffix}` : "";
      if (url) links["ios"] = url;
      else delete links["ios"];
      return { product_links: JSON.stringify(links) };
    },
  },
  {
    id: "android",
    label: "Google Play",
    displayLabel: "Android",
    prefix: "https://play.google.com/",
    Icon: SiGoogleplay,
    placeholder: "store/apps/details?id=…",
    getValue: (s) => parseProductLinks(s.product_links)["android"] ?? "",
    saveValue: (suffix, s) => {
      const links = parseProductLinks(s.product_links);
      const url = suffix ? `https://play.google.com/${suffix}` : "";
      if (url) links["android"] = url;
      else delete links["android"];
      return { product_links: JSON.stringify(links) };
    },
  },
];

function EditableLink({
  def,
  startup,
  defaultEditing = false,
  onClose,
}: {
  def: LinkDef;
  startup: Startup;
  defaultEditing?: boolean;
  onClose?: () => void;
}) {
  const { isOwner, save } = useProfileEdit();
  const value = def.getValue(startup);
  const suffix = normalizeToHandle(value, def.prefix).handle;
  const [error, setError] = useState<string | null>(null);

  const edit = useInlineEdit(
    suffix,
    (next) => save(def.saveValue(next.trim(), startup)),
    defaultEditing,
  );

  const { Icon } = def;
  // Bound to the handle, not just the flag: the backend clears instagram_verified
  // whenever the handle changes, so the badge can never sit on an unverified handle.
  const verified = def.id === "instagram" && !!startup.instagram_verified;

  if (!edit.editing) {
    const inner = (
      <>
        {verified ? (
          <InstagramGradientIcon size={18} className="shrink-0" />
        ) : (
          <Icon size={18} className="shrink-0" />
        )}
        <span className="truncate">
          {def.displayLabel ?? suffix ?? def.label}
        </span>
      </>
    );

    if (!isOwner) {
      if (!value) return null;
      return (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-text transition hover:text-brand/80"
        >
          {inner}
        </a>
      );
    }

    return (
      <div className="flex min-w-0 flex-col items-start gap-2">
        <button
          type="button"
          onClick={edit.start}
          className="group flex items-center gap-2 text-sm text-text transition hover:text-brand/80"
        >
          {inner}
          <Pencil
            size={13}
            className="shrink-0 text-text-subtle opacity-0 transition group-hover:opacity-100"
          />
        </button>
        {def.id === "instagram" &&
          value &&
          !verified &&
          startup.claimed &&
          (startup.profile_setup ? (
            <InstagramVerification
              key={value}
              id={startup.id}
              instagram={value}
            />
          ) : (
            <p className="text-xs text-text-muted">
              Publish your profile to verify Instagram.
            </p>
          ))}
      </div>
    );
  }

  const commit = async () => {
    if (error) return;
    // Changing a verified Instagram handle drops the verification server-side, so
    // make the owner confirm the trade-off before saving a different handle.
    if (
      verified &&
      edit.draft.trim() !== suffix &&
      !window.confirm(
        "Changing your Instagram handle will remove your verified badge. Continue?",
      )
    ) {
      return;
    }
    await edit.commit(edit.draft.trim());
    onClose?.();
  };
  const cancel = () => {
    setError(null);
    edit.cancel();
    onClose?.();
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1">
        <PrefixInput
          prefix={def.prefix.replace("https://", "")}
          value={edit.draft}
          disabled={edit.saving}
          invalid={!!error}
          placeholder={def.placeholder}
          autoFocus
          onChange={(v) => {
            const { handle, error } = normalizeToHandle(v, def.prefix);
            edit.setDraft(handle);
            setError(error);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            }
            if (e.key === "Escape") cancel();
          }}
          className="w-52 bg-bg-raised"
          inputClassName="text-xs"
        />
        <button
          type="button"
          onClick={commit}
          disabled={edit.saving || !!error}
          aria-label="Save"
          className="shrink-0 rounded p-1 text-success transition hover:bg-success/10 disabled:opacity-50"
        >
          <Check size={16} />
        </button>
        <button
          type="button"
          onClick={cancel}
          disabled={edit.saving}
          aria-label="Cancel"
          className="shrink-0 rounded p-1 text-danger transition hover:bg-danger/10 disabled:opacity-50"
        >
          <X size={16} />
        </button>
      </div>
      <p
        className={`pl-1 text-xs ${error ? "text-danger" : "text-text-subtle"}`}
      >
        {error ?? "Paste the full link or just the handle"}
      </p>
    </div>
  );
}

function VerifyDomain({ id, website }: { id: string; website: string }) {
  const verify = useVerifyStartupDomain(id);
  return (
    <div className="flex max-w-56 flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        variant="soft"
        disabled={verify.isPending}
        onClick={() =>
          verify.mutate(website, {
            onSuccess: (profile) =>
              toast.success("Verified " + profile.verified_domain),
          })
        }
      >
        <BadgeCheck size={15} />
        {verify.isPending ? "Verifying…" : "Verify domain"}
      </Button>
      {verify.isError ? (
        <p role="alert" className="text-xs text-danger">
          Couldn’t verify this domain. Check that your verified sign-in email
          matches the company website and the domain isn’t already in use.
        </p>
      ) : (
        <p className="text-xs text-text-subtle">
          Use a company sign-in email matching your website. No extra code
          needed.
        </p>
      )}
    </div>
  );
}

function EditableWebsite({ startup }: { startup: Startup }) {
  const value = startup.website ?? "";
  const { isOwner, save } = useProfileEdit();
  const edit = useInlineEdit(value, (next) => save({ website: next.trim() }));

  if (!edit.editing) {
    const label = value
      .replace(/^https?:\/\/(www\.)?/i, "")
      .replace(/\/+$/, "");
    const inner = (
      <>
        <Globe size={18} className="shrink-0" />
        <span className="truncate">{label}</span>
      </>
    );

    if (!isOwner) {
      if (!value) return null;
      return (
        <a
          href={/^https?:\/\//i.test(value) ? value : `https://${value}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-text transition hover:text-brand/80"
        >
          {inner}
        </a>
      );
    }

    return (
      <div className="flex min-w-0 flex-col items-start gap-2">
        <button
          type="button"
          onClick={edit.start}
          className="group flex max-w-full items-center gap-2 text-sm text-text transition hover:text-brand/80"
        >
          {value ? (
            inner
          ) : (
            <span className="flex items-center gap-2 text-text-subtle">
              <Globe size={18} className="shrink-0" /> Add website
            </span>
          )}
          <Pencil
            size={12}
            className="shrink-0 text-text-subtle opacity-0 transition group-hover:opacity-100"
          />
        </button>
        {value && startup.claimed && !startup.verified && (
          <VerifyDomain key={value} id={startup.id} website={value} />
        )}
        {startup.verified && (
          <span className="flex items-center gap-1 text-xs text-brand-text">
            <BadgeCheck size={14} /> Verified domain
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <input
        autoFocus
        value={edit.draft}
        disabled={edit.saving}
        placeholder="acme.com"
        onChange={(e) => edit.setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            edit.commit(edit.draft.trim());
          }
          if (e.key === "Escape") edit.cancel();
        }}
        className="w-52 rounded-lg border border-border bg-bg px-2 py-1 text-sm text-text outline-none focus:border-brand"
      />
      <button
        type="button"
        onClick={() => edit.commit(edit.draft.trim())}
        disabled={edit.saving}
        aria-label="Save"
        className="shrink-0 rounded p-1 text-success transition hover:bg-success/10 disabled:opacity-50"
      >
        <Check size={16} />
      </button>
      <button
        type="button"
        onClick={edit.cancel}
        disabled={edit.saving}
        aria-label="Cancel"
        className="shrink-0 rounded p-1 text-danger transition hover:bg-danger/10 disabled:opacity-50"
      >
        <X size={16} />
      </button>
    </div>
  );
}

/** Whether there is any link at all — what gates the card around this list. */
export function hasProfileLinks(startup: Startup): boolean {
  return !!startup.website || LINKS.some((l) => l.getValue(startup));
}

/**
 * The startup's links. `variant="row"` lays them across a card instead of down
 * a gutter; the editing behaviour is the same either way, which is why this is
 * a variant and not a second component.
 */
export function SocialsColumn({
  startup,
  variant = "column",
}: {
  startup: Startup;
  variant?: "column" | "row";
}) {
  const { isOwner } = useProfileEdit();
  const [adding, setAdding] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const present = LINKS.filter((l) => l.getValue(startup));
  const addingDefs = LINKS.filter(
    (l) => adding.includes(l.id) && !l.getValue(startup),
  );
  const missing = LINKS.filter(
    (l) => !l.getValue(startup) && !adding.includes(l.id),
  );

  if (!isOwner && present.length === 0 && !startup.website) return null;

  return (
    <div
      className={
        variant === "row"
          ? "flex flex-wrap items-center gap-x-6 gap-y-3"
          : "flex shrink-0 flex-col items-start gap-3 max-md:w-full max-md:flex-row max-md:flex-wrap max-md:items-center max-md:gap-4"
      }
    >
      {variant === "column" && (
        <span className="text-xs font-semibold uppercase tracking-wider text-text-subtle max-md:hidden">
          Links
        </span>
      )}
      <EditableWebsite startup={startup} />
      {present.map((def) => (
        <EditableLink key={def.id} def={def} startup={startup} />
      ))}
      {addingDefs.map((def) => (
        <EditableLink
          key={def.id}
          def={def}
          startup={startup}
          defaultEditing
          onClose={() => setAdding((a) => a.filter((id) => id !== def.id))}
        />
      ))}
      {isOwner && missing.length > 0 && (
        <div className="relative max-md:-mt-1 max-md:self-start">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Add link"
            className="px-0 hover:bg-transparent hover:text-brand/80"
          >
            <Plus size={18} /> <span className="max-md:hidden">Add</span>
          </Button>
          {menuOpen && (
            <div className="absolute right-0 z-10 mt-1 rounded-lg border border-border bg-bg p-1 shadow-lg">
              {missing.map((def) => (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => {
                    setAdding((a) => [...a, def.id]);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs text-text transition hover:bg-bg-subtle"
                >
                  <def.Icon size={14} /> {def.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
