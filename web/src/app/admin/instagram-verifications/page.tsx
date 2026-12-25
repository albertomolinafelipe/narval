"use client";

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

function Actions({ startup, userId }: { startup: Startup; userId: string }) {
  const cache = useQueryClient();
  const { id, name, instagram, instagram_verified: verified } = startup;
  const handle = instagram?.match(
    /^https:\/\/(?:www\.)?instagram\.com\/([a-z0-9._]{1,30})\/?$/i,
  )?.[1];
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
          { id, ...action, verified: !verified },
        );
        if (result.update_startups?.affected_rows !== 1) throw Error();
      }
    },
    onSuccess: async () => {
      await refreshPublishedProfile(cache, id, "unknown");
      toast.success(`${name} updated`);
    },
    onError: () =>
      toast.error(
        "No change made. Check the current profile and recipient eligibility.",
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
      {instagram && (handle || verified) && (
        <div className="flex items-center gap-3">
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
          <Button
            size="sm"
            variant="outline"
            disabled={change.isPending}
            onClick={() => {
              if (
                window.confirm(
                  verified
                    ? `Remove the Instagram badge from ${name}?`
                    : `Have you confirmed that @${handle} belongs to ${name}?`,
                )
              )
                change.mutate({ instagram });
            }}
          >
            {verified ? "Reset verification" : "Verify Instagram"}
          </Button>
        </div>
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
  const directory = useQuery({
    queryKey: ["admin-directory", user?.id],
    enabled: !!user?.is_admin,
    gcTime: 0,
    queryFn: async () =>
      adminRequest(await getNhost(), AdminDirectoryDocument, {}),
  });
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
          <p className="text-sm text-text-muted">
            You can edit published, unclaimed profiles. Only their assigned
            admin can transfer them. Verify Instagram ownership independently
            before granting a badge. Transfers require a verified account
            without a claimed startup.
          </p>
          <ul>
            {directory.data.startups.map((startup) => (
              <Actions key={startup.id} startup={startup} userId={user.id} />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
