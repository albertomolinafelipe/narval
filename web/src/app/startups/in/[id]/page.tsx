import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import AppHeader from "@/app/_components/layout/app-header";
import StartupPageClient from "@/app/startups/startup-page-client";
import { getStartupById } from "@/lib/api/startups";
import { startupPath } from "@/lib/startup-url";
import { startupMetadata } from "@/lib/startup/metadata";

interface Props {
  params: Promise<{ id: string }>;
}

const getStartup = cache(getStartupById);

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return startupMetadata(await getStartup(id));
}

// Internal canonical route, addressed by UUID. Verified startups have a prettier
// public URL at /startups/<domain>, so we redirect up to it; non-verified ones
// live here permanently.
export default async function StartupDetailPage({ params }: Props) {
  const { id } = await params;

  const startup = await getStartup(id);

  if (!startup) notFound();

  if (startup.verified && startup.verified_domain) {
    redirect(startupPath(startup));
  }

  return (
    <div className="flex h-screen flex-col bg-bg">
      <AppHeader
        customTab={{
          label: startup.name,
          verified: startup.verified,
          instagramVerified: startup.instagram_verified,
        }}
      />

      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        <StartupPageClient startup={startup} />
      </main>
    </div>
  );
}
