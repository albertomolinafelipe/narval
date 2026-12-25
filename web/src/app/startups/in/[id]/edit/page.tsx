"use client";

import { useParams } from "next/navigation";
import AppHeader from "@/app/_components/layout/app-header";
import StartupPageClient from "@/app/startups/startup-page-client";
import { useMyStartup, useUser } from "@/lib/user";

export default function StartupEditPage() {
  const { id } = useParams<{ id: string }>();
  const { loading, user } = useUser();
  const { data, isLoading, isError } = useMyStartup();
  const startup =
    data?.id === id && data.claimed && data.owner_id === user?.id ? data : null;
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
          <StartupPageClient key={id} startup={startup} editable />
        ) : (
          <p role="status" className="p-8 text-text-muted">
            {loading || isLoading
              ? "Loading profile…"
              : !user
                ? "Sign in to edit your profile."
                : isError
                  ? "Could not load your profile."
                  : "This profile is not available to edit."}
          </p>
        )}
      </main>
    </div>
  );
}
