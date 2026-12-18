"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { getNhost } from "@/lib/nhost";
import { useAuthModal } from "./auth-modal-context";

function EmailSignIn({ close }: { close: () => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const otp = String(
      new FormData(event.currentTarget).get("otp") ?? "",
    ).trim();
    setBusy(true);
    setError("");
    try {
      const nhost = await getNhost();
      if (sent) {
        const { body } = await nhost.auth.verifySignInOTPEmail({ email, otp });
        if (!body.session) throw new Error("Missing session");
        close();
      } else {
        await nhost.auth.signInOTPEmail({ email });
        setSent(true);
      }
    } catch {
      setError(
        sent
          ? "Could not verify that code. Try again or request a new one."
          : "Could not send a code. Please try again later.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="space-y-3" onSubmit={submit}>
      <Input
        aria-label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        disabled={sent || busy}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      {sent && (
        <Input
          aria-label="Email code"
          name="otp"
          autoComplete="one-time-code"
          inputMode="numeric"
          placeholder="Email code"
          required
        />
      )}
      {error && <p role="alert">{error}</p>}
      <Button disabled={busy} type="submit">
        {sent ? "Verify code" : "Send code"}
      </Button>
      {sent && (
        <Button
          disabled={busy}
          type="button"
          variant="ghost"
          onClick={() => {
            setSent(false);
            setError("");
          }}
        >
          Start over
        </Button>
      )}
    </form>
  );
}

export default function AuthModal() {
  const { open, closeModal } = useAuthModal();
  return (
    <Dialog open={open} onOpenChange={(next) => !next && closeModal()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sign in to Narval</DialogTitle>
          <DialogDescription>
            Enter your email to sign in or create an account with a one-time
            code.
          </DialogDescription>
        </DialogHeader>
        <EmailSignIn close={closeModal} />
      </DialogContent>
    </Dialog>
  );
}
