import { Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Startup } from "@/lib/startup/profile";
import { instagramHandle } from "@/lib/startup/social-input";

// A message starts a review. Only an authenticated custodian can transfer a profile.
export function UnclaimedBanner({ startup }: { startup: Startup }) {
  const handle = instagramHandle(startup.instagram);
  return (
    <aside className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-bg-subtle/50 px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-text">
          Is {startup.name} yours?
        </p>
        <p className="text-xs text-text-muted">
          Message us from{" "}
          {handle ? `@${handle}` : "your startup’s Instagram account"} to
          request a profile transfer.
        </p>
      </div>
      <Button asChild size="sm" variant="soft" className="shrink-0">
        <a
          href="https://ig.me/m/gonarval"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Instagram size={14} /> Contact Narval
        </a>
      </Button>
    </aside>
  );
}
