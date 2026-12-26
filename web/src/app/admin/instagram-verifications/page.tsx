"use client";

import { useState } from "react";
import { instagramProfile, outreachMessage } from "@/lib/startup/instagram";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { refreshPublishedProfile } from "@/lib/api/use-startups-query";
import { getNhost } from "@/lib/nhost";
import { startupEditPath } from "@/lib/startup-url";
import { useUser } from "@/lib/user";
import { adminRequest } from "@/lib/graphql/admin";
import {
  AdminDirectoryDocument,
  SetInstagramVerifiedDocument,
  TransferStartupDocument,
  type AdminDirectoryQuery,
} from "@/lib/graphql/admin-generated";

type Startup = AdminDirectoryQuery["startups"][number];

type Pending = AdminDirectoryQuery["pending_instagram_requests"][number];

function Outreach({ startup }: { startup: Startup }) {
  const message = outreachMessage(startup);
  return (
    <details className="rounded-lg border border-border bg-bg-subtle p-3 text-sm">
      <summary className="cursor-pointer font-medium">Founder outreach</summary>
      <p className="my-3 select-all whitespace-pre-wrap break-words text-text-muted">
        {message}
      </p>
      <Button
        size="sm"
        variant="outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(message);
            toast.success("Message copied");
          } catch {
            toast.error("Select the message to copy it manually.");
          }
        }}
      >
        Copy message
      </Button>
    </details>
  );
}

function Actions({
  startup,
  userId,
  pending,
}: {
  startup: Startup;
  userId: string;
  pending?: Pending;
}) {
  const cache = useQueryClient();
  const { id, name, instagram, instagram_verified: verified } = startup;
  const handle = instagramProfile(instagram);
  const change = useMutation({
    retry: false,
    mutationFn: async (
      action: { recipient: string } | { instagram: string },
    ) => {
      const client = await getNhost();
      if ("recipient" in action) {
        const result = await adminRequest(client, TransferStartupDocument, {
          id,
          ...action,
        });
        if (result.transfer_startup.length !== 1) throw Error();
      } else {
        const result = await adminRequest(
          client,
          SetInstagramVerifiedDocument,
          {
            id,
            ...action,
            verified: !verified,
            requestId: pending?.request_id ?? null,
          },
        );
        if (result.review_instagram.length !== 1) throw Error();
      }
    },
    onSuccess: async () => {
      await refreshPublishedProfile(cache, id, "unknown");
      toast.success(`${name} updated`);
    },
    onError: () =>
      toast.error(
        "No change made. Check the current profile, code expiry or recipient eligibility.",
      ),
    onSettled: async () => {
      await Promise.all(
        ["admin-directory", "owned-profile", "unclaimed-editor"].map((key) =>
          cache.invalidateQueries({ queryKey: [key] }),
        ),
      );
    },
  });
  return (
    <li className="space-y-3 border-b border-border py-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/startups/in/${id}`}
          className="font-semibold hover:text-brand"
        >
          {name}
        </Link>
        {!startup.claimed && (
          <Button asChild size="sm" variant="outline">
            <Link href={startupEditPath(startup)} aria-label={`Edit ${name}`}>
              Edit
            </Link>
          </Button>
        )}
      </div>
      {pending?.code && pending.expires_at && (
        <p className="rounded-lg bg-brand-subtle p-3 text-sm text-brand-text">
          Pending · <code className="font-bold">{pending.code}</code> · Expires{" "}
          {new Date(pending.expires_at).toLocaleString()}
        </p>
      )}
      {instagram && (handle || verified) && (
        <div className="flex flex-wrap items-center gap-3">
          {handle && (
            <a
              className="text-brand"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://instagram.com/${handle}`}
            >
              @{handle}
            </a>
          )}
          {(verified || !startup.claimed || pending?.request_id) && (
            <Button
              size="sm"
              variant="outline"
              disabled={change.isPending}
              onClick={() => {
                if (
                  window.confirm(
                    verified
                      ? `Remove the Instagram badge from ${name}?`
                      : pending
                        ? `Did @${handle} send ${pending.code} to @gonarval by DM?`
                        : `Have you confirmed that @${handle} belongs to ${name}?`,
                  )
                )
                  change.mutate({ instagram });
              }}
            >
              {verified
                ? "Reset verification"
                : pending
                  ? "Approve request"
                  : "Verify Instagram"}
            </Button>
          )}
        </div>
      )}
      {!startup.claimed && startup.owner_id === userId && handle && (
        <Outreach startup={startup} />
      )}
      {!startup.claimed && startup.owner_id === userId && (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const parsed = z
              .uuid()
              .safeParse(new FormData(event.currentTarget).get("recipient"));
            if (!parsed.success) {
              toast.error("Enter a valid Nhost user UUID");
              return;
            }
            if (
              window.confirm(
                `Transfer ${name} to ${parsed.data}? This cannot be undone here.`,
              )
            )
              change.mutate({ recipient: parsed.data });
          }}
        >
          <Input
            name="recipient"
            aria-label={`New owner ID for ${name}`}
            placeholder="Verified recipient’s Nhost user UUID"
            className="max-w-sm"
            required
          />
          <Button size="sm" disabled={change.isPending}>
            Transfer ownership
          </Button>
        </form>
      )}
    </li>
  );
}

export default function AdminPage() {
  const { user, loading } = useUser();
  const [filter, setFilter] = useState<"All" | "Pending" | "Outreach">("All");
  const directory = useQuery({
    refetchInterval: 30000,
    queryKey: ["admin-directory", user?.id],
    enabled: !!user?.is_admin,
    gcTime: 0,
    queryFn: async () =>
      adminRequest(await getNhost(), AdminDirectoryDocument, {}),
  });
  const pending = new Map(
    directory.data?.pending_instagram_requests?.map((row) => [
      row.startup_id,
      row,
    ]),
  );
  const all = directory.data?.startups ?? [];
  const groups = {
    All: all,
    Pending: all.filter((s) => pending.has(s.id)),
    Outreach: all.filter(
      (s) =>
        !s.claimed && s.owner_id === user?.id && instagramProfile(s.instagram),
    ),
  };
  return (
    <main className="mx-auto min-h-screen max-w-3xl bg-bg p-6 text-text">
      <Link href="/startups" className="text-sm text-text-muted">
        ← Startups
      </Link>
      <h1 className="my-5 text-2xl font-semibold">Startup administration</h1>
      {loading ? (
        "Loading…"
      ) : !user?.is_admin ? (
        "You don’t have access to this page."
      ) : directory.isError ? (
        "Could not load the directory."
      ) : !directory.data ? (
        "Loading…"
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {(["All", "Pending", "Outreach"] as const).map((key) => (
              <Button
                key={key}
                size="sm"
                aria-pressed={filter === key}
                variant={filter === key ? "soft" : "outline"}
                onClick={() => setFilter(key)}
              >
                {key} ({groups[key].length})
              </Button>
            ))}
          </div>
          <p className="text-sm text-text-muted">
            {filter === "Outreach"
              ? "Copy the introduction and open the Instagram handle to send it. Only transfer a profile after confirming the founder’s identity."
              : filter === "Pending"
                ? "Approve only when the Instagram DM sender and code both match. Requests expire after 24 hours."
                : "You can edit published, unclaimed profiles. Only their assigned admin can transfer them. Verify the Instagram sender before awarding a badge."}
          </p>
          {!groups[filter].length && (
            <p className="py-8 text-sm text-text-muted">
              No profiles in this view.
            </p>
          )}
          <ul>
            {groups[filter].map((startup) => (
              <Actions
                key={startup.id}
                startup={startup}
                userId={user.id}
                pending={pending.get(startup.id)}
              />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
