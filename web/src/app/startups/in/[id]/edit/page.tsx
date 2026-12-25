"use client";

import { useParams } from "next/navigation";
import AppHeader from "@/app/_components/layout/app-header";
import StartupPageClient from "@/app/startups/startup-page-client";
import { useUnclaimedProfile } from "@/lib/graphql/owned-profile";
import { useMyStartup, useUser } from "@/lib/user";

export default function StartupEditPage() {
  const { id } = useParams<{ id: string }>();
  const { loading, user } = useUser();
  const { data, isLoading, isError } = useMyStartup();
  const owned =
    data?.id === id && data.claimed && data.owner_id === user?.id ? data : null;
  const shell = useUnclaimedProfile(
    user?.is_admin && !owned ? user.id : undefined,
    id,
  );
  const startup =
    owned ??
    (user?.is_admin &&
    shell.data?.id === id &&
    shell.data.profile_setup &&
    shell.data.claimed === false
      ? shell.data
      : null);
  return (
    <div className="flex h-screen flex-col bg-bg">
      <AppHeader
        customTab={{
          label: startup?.name ?? "Edit profile",
          verified: startup?.verified,
          instagramVerified: startup?.instagram_verified,
        }}
      />
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        {startup ? (
          <StartupPageClient
            key={user?.id + ":" + id + ":" + startup.claimed}
            startup={startup}
            editable
          />
        ) : (
          <p role="status" className="p-8 text-text-muted">
            {loading || isLoading || shell.isLoading
              ? "Loading profile…"
              : !user
                ? "Sign in to edit your profile."
                : isError || shell.isError
                  ? "Could not load your profile."
                  : "This profile is not available to edit."}
          </p>
        )}
      </main>
    </div>
  );
}
