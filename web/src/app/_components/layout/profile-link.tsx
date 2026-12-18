"use client";

import Link from "next/link";
import { startupEditPath } from "@/lib/startup-url";
import { useMyStartup } from "@/lib/user";

export function ProfileLink({ onClick }: { onClick: () => void }) {
  const { data: startup, isSuccess } = useMyStartup();
  if (!isSuccess) return null;
  return (
    <Link
      href={startup ? startupEditPath(startup) : "/startups/new"}
      onClick={onClick}
      className="flex w-full items-center rounded-lg px-3 py-2 text-sm text-text transition hover:bg-bg-subtle"
    >
      {startup ? "Edit startup profile" : "Create startup profile"}
    </Link>
  );
}
