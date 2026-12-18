"use client";

import { useRef, useState, useEffect } from "react";
import { signOut } from "@/lib/nhost";
import { useMyStartup, useUser } from "@/lib/user";
import Link from "next/link";
import Image from "next/image";
import { AlertCircle, BadgeCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileLink } from "./profile-link";
import { useAuthModal } from "../auth/auth-modal-context";

export default function UserMenu() {
  const { user, authenticated, loading } = useUser();
  const { data: myStartup } = useMyStartup();
  const { openModal } = useAuthModal();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const profileSetup = myStartup ? (myStartup.profile_setup ?? false) : null;
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  if (loading) {
    return <div className="h-9 w-9 animate-pulse rounded-full bg-bg-subtle" />;
  }

  if (!authenticated || !user) {
    return (
      <Button
        type="button"
        onClick={openModal}
        className="max-md:px-2"
        aria-label="Sign in"
      >
        <span className="md:hidden">
          <User size={18} />
        </span>
        <span className="max-md:hidden">Sign in</span>
      </Button>
    );
  }

  const email = user.email;
  const initial = email.charAt(0).toUpperCase();
  const logoUrl = user.logo_url;
  const accountType = user.account_type;
  const hasProfile = accountType === "startup";
  const showProfileWarning = hasProfile && profileSetup === false;

  return (
    <div ref={ref} className="relative z-50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open user menu"
        className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border bg-bg-subtle transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${showProfileWarning ? "border-[var(--color-wip-text)] hover:border-[var(--color-wip-text)]" : "border-border hover:border-brand"}`}
      >
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt="Profile"
            width={36}
            height={36}
            className="h-full w-full object-cover"
            unoptimized
          />
        ) : (
          <span className="text-sm font-bold text-brand">{initial}</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-bg-raised shadow-xl z-50">
          <div className="border-b border-border px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-border bg-bg-subtle">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt="Profile"
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                    unoptimized
                  />
                ) : (
                  <span className="text-sm font-bold text-brand">
                    {initial}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-text">
                  {email}
                </p>
                {accountType && (
                  <p className="text-xs text-text-muted capitalize">
                    {accountType} account
                  </p>
                )}
              </div>
            </div>
          </div>

          {showProfileWarning && (
            <div className="mx-2 mt-2 rounded-lg bg-[var(--color-wip-text)]/10 border border-[var(--color-wip-text)]/40 px-3 py-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-[var(--color-wip-text)] flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-text">
                    Profile not fully set up
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">
                    Complete your profile to appear in listings
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="p-2">
            <ProfileLink onClick={() => setOpen(false)} />
            {user.is_admin && (
              <Link
                href="/admin/instagram-verifications"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-text transition hover:bg-bg-subtle"
              >
                <BadgeCheck className="h-4 w-4" />
                Instagram verifications
              </Link>
            )}
            <Button variant="ghost" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
