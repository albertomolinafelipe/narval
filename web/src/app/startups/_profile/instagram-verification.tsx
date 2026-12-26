"use client";

import { Button } from "@/components/ui/button";
import { useInstagramVerification } from "@/lib/graphql/instagram";
import { instagramProfile } from "@/lib/startup/instagram";
import { toast } from "sonner";

export function InstagramVerification({
  id,
  instagram,
}: {
  id: string;
  instagram: string;
}) {
  const { pending, start } = useInstagramVerification(id, instagram);
  const handle = instagramProfile(instagram);
  if (!handle)
    return (
      <p className="text-xs text-text-muted">
        Save a valid Instagram handle to request verification.
      </p>
    );
  if (pending.isError)
    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => pending.refetch()}
      >
        Retry loading verification
      </Button>
    );
  const code = pending.data?.code;
  const expiry = pending.data?.expires_at;
  if (code && expiry)
    return (
      <div className="max-w-64 space-y-2 rounded-xl border border-border bg-bg-subtle p-3 text-xs text-text-muted">
        <p className="font-semibold text-text">
          Pending Instagram verification
        </p>
        <p>
          Send this code from <strong>@{handle}</strong> to{" "}
          <strong>@gonarval</strong> by Instagram DM. We’ll check the sender and
          code.
        </p>
        <code className="block select-all text-base font-semibold tracking-wider text-text">
          {code}
        </code>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                toast.success("Code copied");
              } catch {
                toast.error("Select the code to copy it manually");
              }
            }}
          >
            Copy code
          </Button>
          <Button size="sm" variant="soft" asChild>
            <a
              href="https://ig.me/m/gonarval"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Instagram
            </a>
          </Button>
        </div>
        <p>
          Expires{" "}
          <time dateTime={expiry}>{new Date(expiry).toLocaleString()}</time>
        </p>
      </div>
    );
  return (
    <div className="max-w-60 space-y-1">
      <Button
        type="button"
        size="sm"
        variant="soft"
        disabled={pending.isPending || start.isPending}
        onClick={() => start.mutate()}
      >
        {start.isPending ? "Generating…" : "Verify Instagram"}
      </Button>
      {start.isError && (
        <p role="alert" className="text-xs text-danger">
          Couldn’t request a code. Refresh and check your saved handle.
        </p>
      )}
    </div>
  );
}
