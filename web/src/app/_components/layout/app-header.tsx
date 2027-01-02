"use client";

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { directoryQuery } from "@/lib/api/use-startups-query";
import { signOut } from "@/lib/nhost";
import Link from "next/link";
import { UserAvatar } from "./user-avatar";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, X, User } from "lucide-react";
import { useUser } from "@/lib/user";
import { useAuthModal } from "@/app/_components/auth/auth-modal-context";
import ThemeToggle from "@/app/_components/layout/theme-toggle";
import UserMenu from "@/app/_components/layout/user-menu";
import { AccountLinks } from "./account-links";
import { startupEditPath } from "@/lib/startup-url";
import { StartupName } from "@/app/_components/shared/startup-name";
import NarvalLogo from "@/app/_components/layout/narval-logo";
import { HeaderNav } from "@/app/_components/layout/header-nav";

interface Tab {
  label: string;
  href: string;
  wip: boolean;
}

interface AppHeaderProps {
  /** Optional: Insert a custom tab (e.g., current startup name) after the first tab */
  customTab?: {
    label: string;
    active?: boolean;
    verified?: boolean;
    instagramVerified?: boolean;
  };
}

const baseTabs: Tab[] = [
  { label: "Startups", href: "/startups", wip: false },
  { label: "Map", href: "/map", wip: false },
  { label: "Awards", href: "/awards", wip: false },
  { label: "Talent", href: "/talent", wip: false },
  { label: "Raising", href: "/raising", wip: false },
  { label: "Badges", href: "/badges", wip: false },
  { label: "More soon", href: "#", wip: true },
];

/** The six that can be navigated to. "More soon" is a promise, not a section,
 *  so it stays out of the nav and keeps its place beside it. */
const navTabs = baseTabs.filter((tab) => !tab.wip);

export default function AppHeader({ customTab }: AppHeaderProps = {}) {
  const pathname = usePathname();
  const cache = useQueryClient();
  const warmDirectory = () => {
    void cache.prefetchQuery(directoryQuery);
  };
  const directoryEvents = {
    onPointerEnter: warmDirectory,
    onFocus: warmDirectory,
    onPointerDown: warmDirectory,
  };
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, authenticated, loading } = useUser();
  const { openModal } = useAuthModal();

  // Close the mobile menu whenever the route changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMobileOpen(false), [pathname]);

  const profileLabel = customTab && (
    <StartupName
      startup={{
        name: customTab.label,
        verified: customTab.verified,
        instagram_verified: customTab.instagramVerified,
      }}
    />
  );
  // Label of the section we're currently in (for the mobile breadcrumb).
  const sectionLabel = customTab
    ? baseTabs[0].label
    : (baseTabs.find((t) => pathname.startsWith(t.href))?.label ?? "Narval");

  const profilePath =
    user?.account_type === "startup" && user.profile_id
      ? startupEditPath({ id: user.profile_id })
      : "/startups";

  // Which of the six the reader is in. -1 on the home page, About and the
  // other pages that belong to no section: the pill then sits nowhere.
  const activeIndex = customTab
    ? -1
    : navTabs.findIndex((tab) => pathname.startsWith(tab.href));

  return (
    <header className="relative flex h-14 flex-shrink-0 items-center justify-between gap-3 border-b border-border px-[var(--page-px)]">
      {/* Left: logo, and on a profile the startup it belongs to */}
      <nav className="flex min-w-0 items-center gap-3">
        <Link
          href="/"
          aria-label="Home"
          className="text-text transition-opacity hover:opacity-80"
        >
          <NarvalLogo className="h-7 w-7 rounded-sm" />
        </Link>
        <div className="h-4 w-px bg-border" />

        {customTab && (
          <span className="hidden max-w-44 items-center gap-1.5 lg:flex">
            <span className="truncate rounded-md bg-bg-subtle px-3 py-1.5 text-sm font-medium text-text-muted">
              {profileLabel}
            </span>
          </span>
        )}

        {/* Mobile breadcrumb */}
        <div className="flex min-w-0 items-center gap-1.5 lg:hidden">
          <span className="text-sm font-medium text-text">{sectionLabel}</span>
          {customTab && (
            <>
              <ChevronRight size={14} className="shrink-0 text-text-subtle" />
              <span className="max-w-[min(30vw,140px)] truncate rounded-md bg-bg-subtle px-2 py-1 text-sm font-medium text-text-muted">
                {profileLabel}
              </span>
            </>
          )}
        </div>
      </nav>

      {/* Centre: the six sections. Taken out of the flow so it stays centred on
          the bar whatever the left and right sides happen to hold. */}
      <div className="pointer-events-none absolute inset-x-0 hidden justify-center lg:flex">
        <div className="pointer-events-auto">
          <HeaderNav
            items={navTabs.map((tab) => ({
              label: tab.label,
              href: tab.href,
            }))}
            activeIndex={activeIndex}
          />
        </div>
      </div>

      {/* Right: what is coming, theme + user (desktop) / chevron (mobile) */}
      <div className="flex shrink-0 items-center gap-3">
        <span
          title="Coming soon"
          className="wip hidden rounded-md px-3 py-1.5 text-sm font-medium lg:inline"
        >
          {baseTabs[baseTabs.length - 1].label}
        </span>
        <div className="flex h-8 items-center">
          <ThemeToggle />
        </div>
        <div className="max-lg:hidden">
          <UserMenu />
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition hover:bg-bg-subtle hover:text-text lg:hidden"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile expanded menu */}
      {mobileOpen && (
        <>
          {/* Backdrop — tap outside to close */}
          <div
            className="fixed inset-x-0 bottom-0 top-14 z-40 bg-bg/20 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-x-0 top-14 z-50 flex flex-col gap-1 border-b border-border bg-bg/80 py-3 pl-6 pr-3 shadow-lg backdrop-blur-md lg:hidden">
            {baseTabs.map((tab) => {
              const active = pathname.startsWith(tab.href);
              if (tab.wip) {
                return (
                  <span
                    key={tab.label}
                    className="wip rounded-lg px-3 py-2.5 text-sm font-medium"
                  >
                    {tab.label}
                  </span>
                );
              }
              return (
                <Link
                  key={tab.label}
                  href={tab.href}
                  {...(tab.href === "/startups" ? directoryEvents : {})}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center rounded-lg border-l-2 px-3 py-2.5 text-sm transition ${
                    active
                      ? "border-brand bg-bg-subtle font-medium text-text"
                      : "border-transparent text-text-muted hover:bg-bg-subtle hover:text-text"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}

            {/* Profile / sign-in */}
            {!loading &&
              (authenticated && user ? (
                <>
                  <AccountLinks onClick={() => setMobileOpen(false)} />
                  <div className="flex items-center gap-1">
                    <Link
                      href={profilePath}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text transition hover:bg-bg-subtle"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-bg-subtle">
                        <UserAvatar user={user} />
                      </span>
                      <span className="truncate">{user.email}</span>
                    </Link>
                    <button type="button" onClick={() => void signOut()}>
                      Sign out
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openModal();
                  }}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text transition hover:bg-bg-subtle"
                >
                  <User size={18} className="shrink-0" />
                  Sign in
                </button>
              ))}
          </div>
        </>
      )}
    </header>
  );
}
