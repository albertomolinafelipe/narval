"use client";

import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { startupEditPath } from "@/lib/startup-url";
import { useMyStartup, useUser } from "@/lib/user";

const linkClass =
  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-text transition hover:bg-bg-subtle";

export function AccountLinks({ onClick }: { onClick: () => void }) {
  const { user } = useUser();
  const { data: startup, isSuccess } = useMyStartup();
  return (
    <>
      {isSuccess && (
        <Link
          href={startup ? startupEditPath(startup) : "/startups/new"}
          onClick={onClick}
          className={linkClass}
        >
          {startup ? "Edit startup profile" : "Create startup profile"}
        </Link>
      )}
      {user?.is_admin && (
        <Link
          href="/admin/instagram-verifications"
          onClick={onClick}
          className={linkClass}
        >
          <BadgeCheck className="h-4 w-4" />
          Startup administration
        </Link>
      )}
    </>
  );
}
