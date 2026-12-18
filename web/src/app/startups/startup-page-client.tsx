"use client";

import Image from "next/image";
import Link from "next/link";
import { useUser } from "@/lib/user";
import { useEffect, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Star, Share2, Check, BadgeCheck, Pencil, Eye } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { useAuthGuard } from "@/lib/use-auth-guard";
import {
  useStartupQuery,
  useFavoriteMutation,
} from "@/lib/api/use-startups-query";
import { Avatar } from "@/app/_components/shared/list-panel";
import { Button } from "@/components/ui/button";
import { BoostButton } from "@/app/_components/shared/boost-button";
import { trackViewDetail, trackFavorite } from "@/lib/analytics";
import { startupPath, startupEditPath } from "@/lib/startup-url";
import { ProfileTabs } from "./_profile/profile-tabs";
import { ProfileEditProvider, useProfileEdit } from "./_profile/edit-context";
import { EditableText } from "./_profile/editable";
import { EditableImage } from "./_profile/editable-image";
import { SocialsColumn } from "./_profile/socials";
import { MetaPills } from "./_profile/meta-pills";
import { SetupBanner } from "./_profile/setup-banner";
import { useProfileImage } from "@/lib/startup/use-profile-image";

interface Props {
  startup: Startup;
  /** Full-page edit mode — renders inline edit affordances for the owner. */
  editable?: boolean;
}

//  Main component
export default function StartupPageClient({
  startup: initialStartup,
  editable = false,
}: Props) {
  const { user } = useUser();
  const requireAuth = useAuthGuard();

  // Use React Query with server data as placeholder while fetching
  // Note: We know initialStartup is non-null (checked by server page), so we can safely fallback
  const { data: queryStartup = initialStartup } = useStartupQuery(
    initialStartup.id,
    initialStartup,
    !editable,
  );

  // Safety check: if query returns null, fall back to initialStartup
  const startup = editable ? initialStartup : (queryStartup ?? initialStartup);

  // Mutations
  const favoriteMutation = useFavoriteMutation();

  const isOwner = !!startup.claimed && user?.id === startup.owner_id;
  const [copied, setCopied] = useState(false);

  function handleShare() {
    const url = `${window.location.origin}${startupPath(startup)}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Track page view (only in full page mode)
  useEffect(() => {
    if (!editable) {
      trackViewDetail("startup", startup.id.toString(), {
        name: startup.name,
        industry: startup.industry,
        stage: startup.stage,
      });
    }
  }, [editable, startup.id, startup.name, startup.industry, startup.stage]);

  async function handleFavorite() {
    if (!requireAuth()) return;

    try {
      const wasFavorited = startup.is_favorited ?? false;
      await favoriteMutation.mutateAsync({
        id: startup.id,
        isFavorited: wasFavorited,
      });
      // Track the opposite state since we're toggling
      trackFavorite(startup.id.toString(), !wasFavorited);
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
      // You could add toast notification here
    }
  }

  const banner = useProfileImage(startup.banner_image);
  const logo = useProfileImage(startup.logo_url);

  // Full page mode. Editing is gated on both real ownership AND the edit route
  // (`editable`) — the public page renders read-only even for the owner.
  const canEdit = isOwner && editable;

  return (
    <ProfileEditProvider startupId={startup.id} isOwner={canEdit}>
      <div className="mx-auto max-w-7xl px-[var(--page-px)] py-8 max-md:pt-0">
        {/*  Setup invitation (owner, profile not yet published)  */}
        {isOwner && !startup.profile_setup && <SetupBanner />}

        {/*  Banner  */}
        <EditableImage
          kind="banner"
          hasImage={!!startup.banner_image}
          aspect={16 / 4}
          rounded="rounded-2xl max-md:rounded-none"
          className="mb-8 bg-bg-subtle max-md:-mx-4"
        >
          {banner ? (
            <div className="relative w-full" style={{ aspectRatio: "16/4" }}>
              <Image
                src={banner}
                alt={`${startup.name} banner`}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div
              className="h-36 w-full"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-brand-subtle) 0%, var(--color-bg-raised) 100%)",
              }}
            />
          )}
        </EditableImage>

        {/*  Header: logo + name + actions  */}
        <div className="mb-6 flex items-center gap-5 max-md:flex-wrap max-md:gap-3">
          <EditableImage
            kind="logo"
            hasImage={!!startup.logo_url}
            aspect={1}
            rounded="rounded-lg"
            className="shrink-0"
          >
            <Avatar entity={{ ...startup, logo_url: logo }} size={18} />
          </EditableImage>
          <div className="min-w-0 flex-1 max-md:order-3 max-md:w-full max-md:flex-none">
            <h1 className="flex items-center gap-2 text-2xl font-bold text-text">
              {startup.name}
              {startup.verified && (
                <Tooltip.Provider delayDuration={150}>
                  <Tooltip.Root>
                    <Tooltip.Trigger asChild>
                      <span className="flex items-center text-brand">
                        <BadgeCheck size={20} className="shrink-0" />
                      </span>
                    </Tooltip.Trigger>
                    <Tooltip.Portal>
                      <Tooltip.Content
                        sideOffset={5}
                        className="rounded-lg border border-border bg-bg-raised px-3 py-2 text-xs text-text shadow-md"
                      >
                        {startup.verified_domain
                          ? `Verified · ${startup.verified_domain}`
                          : "Verified"}
                        <Tooltip.Arrow className="fill-border" />
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                </Tooltip.Provider>
              )}
            </h1>
            <EditableText
              field="tagline"
              value={startup.tagline ?? ""}
              placeholder="Add a tagline"
              maxLength={100}
              className="mt-0.5 block break-words text-sm text-text-muted"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2 max-md:contents">
            {/* Owner controls — drop to their own row below the name on mobile */}
            {isOwner && (
              <div className="flex items-center gap-2 max-md:order-2 max-md:w-full max-md:justify-start">
                {editable ? (
                  <DoneButton startup={startup} />
                ) : (
                  <Button asChild variant="outline" size="sm">
                    <Link href={startupEditPath(startup)}>
                      <Pencil size={16} />
                      Edit
                    </Link>
                  </Button>
                )}
              </div>
            )}
            {/* Primary actions — stay on the logo's row on mobile */}
            {!editable && (
              <div className="flex items-center gap-2 max-md:order-1 max-md:ml-auto">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={copied ? "Copied!" : "Share"}
                  title={copied ? "Copied!" : "Share"}
                  onClick={handleShare}
                >
                  {copied ? <Check size={16} /> : <Share2 size={16} />}
                </Button>
                <Button
                  variant={startup.is_favorited ? "soft" : "ghost"}
                  size="icon"
                  aria-label={
                    startup.is_favorited
                      ? "Remove from favorites"
                      : "Add to favorites"
                  }
                  title={
                    startup.is_favorited
                      ? "Remove from favorites"
                      : "Add to favorites"
                  }
                  onClick={handleFavorite}
                  disabled={favoriteMutation.isPending}
                >
                  <Star
                    size={16}
                    fill={startup.is_favorited ? "currentColor" : "none"}
                  />
                </Button>
                <BoostButton startup={startup} showCount={true} size="large" />
              </div>
            )}
          </div>
        </div>

        {/*  Meta pills + description (left)  |  Links (right)  */}
        <div className="mb-8 flex items-start justify-between gap-6 max-md:flex-col max-md:gap-4">
          <div className="min-w-0 max-w-4xl flex-1">
            {/*  Meta pills  */}
            <div className="mb-4">
              <MetaPills startup={startup} />
            </div>
            <EditableText
              field="description"
              value={startup.description ?? ""}
              placeholder="Add a description"
              multiline
              maxLength={600}
              className="block whitespace-pre-wrap break-words text-sm leading-relaxed text-text-muted"
            />
          </div>
          <SocialsColumn startup={startup} />
        </div>

        {/*  Tabs  */}
        <ProfileTabs startup={startup} />
      </div>
    </ProfileEditProvider>
  );
}

function DoneButton({ startup }: { startup: Startup }) {
  const { isSaving } = useProfileEdit();
  if (isSaving)
    return (
      <Button disabled variant="soft" size="sm">
        Saving…
      </Button>
    );
  return (
    <Button asChild variant="soft" size="sm">
      <Link href={startup.profile_setup ? startupPath(startup) : "/startups"}>
        <Eye size={16} />
        Done
      </Link>
    </Button>
  );
}
