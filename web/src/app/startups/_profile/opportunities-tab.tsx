"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  FileText,
  Lock,
  Mail,
  MapPin,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { formatLocation } from "@/lib/startup/location";
import { Button } from "@/components/ui/button";
import { Pill } from "@/app/_components/shared/list-panel";
import { FUNDING_ROUNDS } from "@/lib/enums";
import { parseOpenRoles, roleTags } from "@/lib/startup/roles";
import { formatEuros } from "@/lib/startup/money";
import { EmptyState } from "./ui";
import { SlideSwitch } from "@/components/ui/slide-switch";
import { EditableText, EditableSelect, EditableToggle } from "./editable";
import { RolesEditor } from "./roles-editor";
import { useProfileEdit } from "./edit-context";

/** Nothing to show a visitor when the startup asks for neither crew nor money. */
export function isOpportunitiesEmpty(startup: Startup): boolean {
  return !startup.is_hiring && !startup.is_raising;
}

/** A pre-filled mailto, so the startup can tell Narval leads from the rest. */
function mailtoWithSubject(email: string, subject: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

function Card({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border">
      <header className="flex items-center gap-3 border-b border-border bg-bg-subtle/50 px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-subtle text-brand-text">
          {icon}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-text">{title}</span>
          <span className="block truncate text-xs text-text-muted">
            {subtitle}
          </span>
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
    </section>
  );
}

/** The facts a candidate or investor weighs before writing: size, place, stage. */
function Facts({ startup }: { startup: Startup }) {
  const facts: { icon: ReactNode; text: string }[] = [];

  if (startup.team_size) {
    facts.push({
      icon: <Users size={13} />,
      text: `Team of ${startup.team_size}`,
    });
  }
  if (startup.location) {
    facts.push({
      icon: <MapPin size={13} />,
      text: formatLocation(startup.location),
    });
  }
  if (startup.stage) {
    facts.push({ icon: <Building2 size={13} />, text: startup.stage });
  }
  if (startup.founded_year) {
    facts.push({
      icon: <CalendarDays size={13} />,
      text: `Since ${startup.founded_year}`,
    });
  }

  if (facts.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
      {facts.map((f) => (
        <li
          key={f.text}
          className="flex items-center gap-1.5 text-xs capitalize text-text-muted"
        >
          <span className="shrink-0 text-text-subtle">{f.icon}</span>
          {f.text}
        </li>
      ))}
    </ul>
  );
}

/**
 * The two documents every investor asks for. The row says whether the startup
 * has one; the document itself never passes through Narval, so asking for it
 * goes through the card's one action and the founder knows who asked.
 */
function MaterialRow({
  field,
  label,
  icon,
  has,
}: {
  field: "has_pitch_deck" | "has_financials";
  label: string;
  icon: ReactNode;
  has: boolean;
}) {
  const { isOwner, isSaving, save } = useProfileEdit();

  return (
    <li className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg-subtle text-text-muted">
        {icon}
      </span>
      <span className="min-w-0 flex-1 text-sm font-medium text-text">
        {label}
      </span>

      {isOwner ? (
        <SlideSwitch
          checked={has}
          aria-label={label}
          className={isSaving ? "pointer-events-none opacity-50" : undefined}
          checkedClassName="bg-raise-subtle border-raise/40"
          onCheckedChange={(next) =>
            !isSaving &&
            save({ [field]: next }).catch(() => {
              /* context reports failures */
            })
          }
        >
          {has ? (
            <Check size={14} className="text-raise-text" />
          ) : (
            <X size={14} className="text-text-subtle" />
          )}
        </SlideSwitch>
      ) : has ? (
        <Pill label="Available" variant="raise" />
      ) : (
        <Pill label="Not shared" icon={<Lock size={13} />} />
      )}
    </li>
  );
}

function InvestorMaterials({ startup }: { startup: Startup }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[0.7rem] uppercase tracking-wide text-text-subtle">
        Investor materials
      </span>
      <ul className="grid gap-2">
        <MaterialRow
          field="has_pitch_deck"
          label="Pitch deck"
          icon={<FileText size={16} />}
          has={!!startup.has_pitch_deck}
        />
        <MaterialRow
          field="has_financials"
          label="Financial information"
          icon={<BarChart3 size={16} />}
          has={!!startup.has_financials}
        />
      </ul>
    </div>
  );
}

function NeedCrew({ startup }: { startup: Startup }) {
  const { isOwner } = useProfileEdit();
  const roles = parseOpenRoles(startup.open_roles);
  // A small team usually has one inbox, so fall back rather than show nothing.
  const email = startup.contact_talent || startup.contact_general;

  return (
    <Card
      icon={<Users size={18} />}
      title="Need crew"
      subtitle={`${startup.name} is looking for people`}
    >
      <EditableToggle
        field="is_hiring"
        value={!!startup.is_hiring}
        label="Looking for crew"
        hint="Shows a Need crew mark wherever you're listed."
      />

      <Facts startup={startup} />

      {roles.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {roles.map((role, index) => {
            const tags = roleTags(role);
            return (
              <li
                key={`${role.title}:${index}`}
                className="flex items-start justify-between gap-3 rounded-lg border border-border px-3 py-2.5"
              >
                <span className="flex min-w-0 flex-col gap-1.5">
                  <span className="truncate text-sm font-medium text-text">
                    {role.title}
                  </span>
                  {tags.length > 0 && (
                    <span className="flex flex-wrap gap-1">
                      {tags.map((tag) => (
                        <Pill key={tag} label={tag} />
                      ))}
                    </span>
                  )}
                </span>
                {email && (
                  <Button asChild size="sm" variant="soft" className="shrink-0">
                    <a
                      href={mailtoWithSubject(
                        email,
                        `${role.title} at ${startup.name} — via Narval`,
                      )}
                    >
                      <Mail size={14} />
                      Apply
                    </a>
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-text-muted">
          Open to talent — no specific roles listed yet.
        </p>
      )}

      {isOwner && <RolesEditor startup={startup} />}

      <Contact
        field="contact_talent"
        value={startup.contact_talent ?? ""}
        fallback={startup.contact_general ?? ""}
        placeholder="Where should candidates write?"
        cta="Get in touch"
        subject={`Joining ${startup.name} — via Narval`}
        // With roles listed, each row already has its own Apply button.
        hideButton={roles.length > 0}
      />
    </Card>
  );
}

function Raising({ startup }: { startup: Startup }) {
  const { isOwner } = useProfileEdit();
  const headline =
    [startup.current_round, formatEuros(startup.funding_ask)]
      .filter(Boolean)
      .join(" · ") || null;

  return (
    <Card
      icon={<TrendingUp size={18} />}
      title="Raising"
      subtitle={`${startup.name} is raising a round`}
    >
      <EditableToggle
        field="is_raising"
        value={!!startup.is_raising}
        label="Raising a round"
        hint="Shows a Raising mark wherever you're listed."
      />

      {headline && !isOwner ? (
        <p className="text-2xl font-semibold tracking-tight text-text">
          {headline}
        </p>
      ) : (
        isOwner && (
          <div className="flex flex-wrap items-start gap-2">
            <EditableSelect
              field="current_round"
              value={startup.current_round ?? ""}
              options={FUNDING_ROUNDS}
              placeholder="Round"
              display={(v) => <Pill label={v} variant="accent" />}
            />
            <EditableText
              field="funding_ask"
              value={startup.funding_ask ?? ""}
              placeholder="Euros"
              className="text-sm"
              display={(v) => <Pill label={formatEuros(v) ?? v} />}
            />
          </div>
        )
      )}

      <Facts startup={startup} />

      <EditableText
        field="funding_use"
        value={startup.funding_use ?? ""}
        placeholder="What will the money go to?"
        multiline
        maxLength={600}
        className="block whitespace-pre-wrap text-sm leading-relaxed text-text-muted"
      />

      {!isOwner && !headline && !startup.funding_use && (
        <p className="text-sm text-text-muted">
          Raising a round — no details published yet.
        </p>
      )}

      <InvestorMaterials startup={startup} />

      <Contact
        field="contact_funding"
        value={startup.contact_funding ?? ""}
        fallback={startup.contact_general ?? ""}
        placeholder="Where should investors write?"
        cta="Get in touch"
        subject={`Investing in ${startup.name} — via Narval`}
      />
    </Card>
  );
}

/** The closing action of each card: a mailto button, editable by the owner. */
function Contact({
  field,
  value,
  fallback,
  placeholder,
  cta,
  subject,
  hideButton = false,
}: {
  field: "contact_talent" | "contact_funding";
  value: string;
  /** The general inbox, used when this card has no address of its own. */
  fallback: string;
  placeholder: string;
  cta: string;
  subject: string;
  hideButton?: boolean;
}) {
  const { isOwner } = useProfileEdit();
  const email = value || fallback;

  if (isOwner) {
    return (
      <div className="mt-auto flex flex-col gap-2 border-t border-border pt-3">
        <EditableText
          field={field}
          value={value}
          placeholder={placeholder}
          className="text-sm text-text-muted"
        />
        {!email && (
          <p className="text-xs text-brand-text">
            Without an address nobody can reach you from here.
          </p>
        )}
      </div>
    );
  }

  if (!email || hideButton) return null;

  return (
    <div className="mt-auto border-t border-border pt-3">
      <Button asChild size="sm" variant="soft">
        <a href={mailtoWithSubject(email, subject)}>
          <Mail size={14} />
          {cta}
        </a>
      </Button>
    </div>
  );
}

export function OpportunitiesTab({ startup }: { startup: Startup }) {
  const { isOwner } = useProfileEdit();

  if (!isOwner && isOpportunitiesEmpty(startup)) {
    return (
      <EmptyState
        title="Nothing open"
        hint="This startup isn't hiring or raising right now."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-stretch gap-6 lg:flex-row">
        {(startup.is_hiring || isOwner) && <NeedCrew startup={startup} />}
        {(startup.is_raising || isOwner) && <Raising startup={startup} />}
      </div>

      {/* One link per half, because they are now separate pages. */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link
          href="/talent"
          className="flex items-center gap-1.5 text-xs font-medium text-brand-text hover:underline"
        >
          See every role open on Narval
          <ArrowRight size={13} />
        </Link>
        <Link
          href="/raising"
          className="flex items-center gap-1.5 text-xs font-medium text-raise-text hover:underline"
        >
          See every startup raising on Narval
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}
