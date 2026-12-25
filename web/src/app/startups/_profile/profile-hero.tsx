"use client";

import { toast } from "sonner";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Star, Share2, Check, BadgeCheck, Sprout } from "lucide-react";
import {
  MdLocationOn,
  MdGroups,
  MdCalendarMonth,
  MdLayers,
} from "react-icons/md";
import type { Startup } from "@/lib/startup/profile";
import { useAuthGuard } from "@/lib/use-auth-guard";
import { useFavoriteMutation } from "@/lib/api/use-startups-query";
import { Avatar } from "@/app/_components/shared/list-panel";
import { InstagramGradientIcon } from "@/app/_components/shared/instagram-icon";
import { BoostButton } from "@/app/_components/shared/boost-button";
import { StatusPills } from "@/app/_components/shared/status-pills";
import { useProfileImage } from "@/lib/startup/use-profile-image";
import { startupPath } from "@/lib/startup-url";
import { formatLocation } from "@/lib/startup/location";
import { STAGES, INDUSTRIES } from "@/lib/enums";
import { EditableImage } from "./editable-image";
import {
  EditableText,
  EditableSelect,
  EditableNumber,
  EditableLocation,
} from "./editable";
import { useProfileEdit } from "./edit-context";

/**
 * The profile hero: banner, logo, name, tagline, the facts and the actions, all
 * in one block instead of stacked down the page.
 *
 * Everything sits on the banner behind a scrim rather than beside it. Startups
 * upload whatever banner they like — a light product shot as readily as a dark
 * one — so the text cannot depend on the image: the scrim is what guarantees it
 * reads, and every control on top of it is drawn in white, in both themes.
 */
export function ProfileHero({ startup }: { startup: Startup }) {
  const { isOwner } = useProfileEdit();
  const banner = useProfileImage(startup.banner_image);
  const logo = useProfileImage(startup.logo_url);
  const requireAuth = useAuthGuard();
  const favoriteMutation = useFavoriteMutation();
  const [copied, setCopied] = useState(false);
  const currentYear = new Date().getFullYear();

  async function handleShare() {
    const url = `${window.location.origin}${startupPath(startup)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      toast.error(
        "Could not copy the link. Copy it from your address bar instead.",
      );
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleFavorite() {
    if (!requireAuth()) return;
    favoriteMutation.mutate({
      id: startup.id,
      isFavorited: startup.is_favorited ?? false,
    });
  }

  return (
    <section className="relative isolate mb-6 max-md:-mx-4">
      {/*  Banner, behind everything  */}
      <div className="absolute inset-0">
        <EditableImage
          kind="banner"
          hasImage={!!startup.banner_image}
          aspect={16 / 4}
          rounded="rounded-2xl max-md:rounded-none"
          className="h-full w-full"
        >
          {/* Blurred: a banner is the startup's own poster, full of its own type
              and logos, and sharp behind the name it competes with it. */}
          {banner ? (
            <Image
              src={banner}
              alt=""
              fill
              className="scale-110 object-cover blur-[3px]"
              loading="eager"
            />
          ) : (
            <div className="h-full w-full bg-brand" />
          )}
          {/* Darkened twice: a flat tint alone leaves a pale banner too bright
            on the left, where the name and the facts sit. */}
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />
        </EditableImage>
      </div>

      <div
        className={`relative flex items-start gap-6 p-7 max-md:flex-col max-md:gap-4 max-md:p-5 ${isOwner ? "pb-12 max-md:pb-12" : ""}`}
      >
        <EditableImage
          kind="logo"
          hasImage={!!startup.logo_url}
          aspect={1}
          rounded="rounded-2xl"
          className="shrink-0 ring-1 ring-white/25"
        >
          <Avatar entity={{ name: startup.name, logo_url: logo }} size={20} />
        </EditableImage>

        <div className="min-w-0 flex-1 max-md:w-full [&_.text-text-subtle]:text-white/75 [&_input]:text-text">
          <h1 className="flex flex-wrap items-center gap-2 text-3xl font-semibold tracking-[-0.025em] [overflow-wrap:anywhere] text-white max-md:text-2xl">
            {isOwner && startup.claimed === false ? (
              <EditableText
                field="name"
                value={startup.name}
                maxLength={100}
                placeholder="Startup name"
              />
            ) : (
              startup.name
            )}
            {startup.verified && (
              <HeroTooltip
                label={
                  startup.verified_domain
                    ? `Verified · ${startup.verified_domain}`
                    : "Verified"
                }
              >
                <BadgeCheck size={22} className="shrink-0 text-white" />
              </HeroTooltip>
            )}
            {startup.instagram_verified && (
              <HeroTooltip label="Instagram verified">
                <InstagramGradientIcon size={20} className="shrink-0" />
              </HeroTooltip>
            )}
            {startup.early_adopter && (
              <Link
                href="/badges#early-adopter"
                className="inline-flex items-center gap-1 rounded-full bg-bg px-2.5 py-1 text-xs font-semibold tracking-normal text-brand-text hover:underline"
              >
                <Sprout size={14} aria-hidden /> Early adopter #
                {startup.early_adopter}
              </Link>
            )}
          </h1>

          <EditableText
            field="tagline"
            value={startup.tagline ?? ""}
            placeholder="Add a tagline"
            maxLength={100}
            className="mt-1.5 block max-w-xl break-words text-[0.9375rem] text-white/80"
          />

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <EditableLocation
              field="location"
              value={startup.location ?? ""}
              placeholder="Location"
              className="text-sm"
              display={(v) => (
                <Fact
                  icon={<MdLocationOn size={15} />}
                  label={formatLocation(v)}
                />
              )}
            />
            <EditableSelect
              field="industry"
              value={startup.industry ?? ""}
              options={INDUSTRIES}
              placeholder="Industry"
              display={(v) => <Fact icon={<MdLayers size={15} />} label={v} />}
            />
            <EditableNumber
              field="founded_year"
              value={startup.founded_year}
              placeholder="Founded year"
              min={1900}
              max={currentYear}
              className="text-sm"
              display={(v) => (
                <Fact
                  icon={<MdCalendarMonth size={15} />}
                  label={`Founded ${v}`}
                />
              )}
            />
            <EditableSelect
              field="stage"
              value={startup.stage ?? ""}
              options={STAGES}
              placeholder="Stage"
              display={(v) => <Fact label={v} />}
            />
            <EditableNumber
              field="team_size"
              value={startup.team_size}
              placeholder="Team size"
              min={1}
              className="text-sm"
              display={(v) => (
                <Fact
                  icon={<MdGroups size={15} />}
                  label={`${v} ${v === 1 ? "person" : "people"}`}
                />
              )}
            />
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-3 max-md:w-full max-md:items-start">
          {!isOwner && (
            <div className="flex items-center gap-2">
              <HeroAction
                label={copied ? "Copied!" : "Share"}
                onClick={handleShare}
              >
                {copied ? <Check size={17} /> : <Share2 size={17} />}
              </HeroAction>
              <HeroAction
                label={
                  startup.is_favorited
                    ? "Remove from favorites"
                    : "Add to favorites"
                }
                active={!!startup.is_favorited}
                disabled={favoriteMutation.isPending}
                onClick={handleFavorite}
              >
                <Star
                  size={17}
                  fill={startup.is_favorited ? "currentColor" : "none"}
                />
              </HeroAction>
              <BoostButton startup={startup} showCount={true} size="large" />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2 max-md:justify-start">
            <StatusPills startup={startup} size={12} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** A single fact. No chip around it: five pills on a photo read as clutter. */
function Fact({ icon, label }: { icon?: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm capitalize text-white/75">
      {icon}
      {label}
    </span>
  );
}

/** White-on-glass button, so it reads on whatever banner is underneath. */
function HeroAction({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-9 w-9 items-center justify-center rounded-lg text-white backdrop-blur transition hover:bg-white/25 disabled:opacity-50 ${
        active ? "bg-white/30" : "bg-white/15"
      }`}
    >
      {children}
    </button>
  );
}

function HeroTooltip({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Tooltip.Provider delayDuration={150}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span className="flex items-center">{children}</span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            sideOffset={5}
            className="rounded-lg border border-border bg-bg-raised px-3 py-2 text-xs text-text shadow-md"
          >
            {label}
            <Tooltip.Arrow className="fill-border" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
