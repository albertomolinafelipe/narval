"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent } from "react";
import { useAuthModal } from "@/app/_components/auth/auth-modal-context";
import AppHeader from "@/app/_components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateProfile } from "@/lib/graphql/editor";
import { startupEditPath } from "@/lib/startup-url";
import { useMyStartup, useUser } from "@/lib/user";

export default function NewProfilePage() {
  const router = useRouter();
  const { openModal } = useAuthModal();
  const { user, loading } = useUser();
  const profile = useMyStartup();
  const create = useCreateProfile();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    create.mutate(name, {
      onSuccess: (startup) => router.replace(startupEditPath(startup)),
    });
  }
  return (
    <>
      <AppHeader customTab={{ label: "Create profile" }} />
      <main className="mx-auto max-w-lg space-y-5 px-5 py-14">
        <h1 className="text-2xl font-bold text-text">
          Create a startup profile
        </h1>
        {loading || profile.isLoading ? (
          <p>Loading…</p>
        ) : !user ? (
          <Button onClick={openModal}>Sign in to continue</Button>
        ) : profile.isError ? (
          <p role="alert">
            Could not check your existing profile. Please reload.
          </p>
        ) : profile.data ? (
          <Button asChild>
            <Link href={startupEditPath(profile.data)}>
              Edit your existing profile
            </Link>
          </Button>
        ) : (
          <form className="space-y-4" onSubmit={submit}>
            <p className="text-text-muted">
              Your draft is private, but uploaded photos are public immediately.
              You can create one startup per account.
            </p>
            <label className="block space-y-2">
              <span>Startup name</span>
              <Input
                name="name"
                required
                minLength={2}
                maxLength={100}
                pattern=".*\S.*\S.*"
              />
            </label>
            {create.isError && (
              <p role="alert">
                Could not create this profile. Check the name is available and
                try again.
              </p>
            )}
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Creating…" : "Create draft"}
            </Button>
          </form>
        )}
      </main>
    </>
  );
}
