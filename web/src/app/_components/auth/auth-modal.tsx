"use client";

import { useAuthModal } from "./auth-modal-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function AuthModal() {
  const { open, closeModal } = useAuthModal();

  return (
    <Dialog open={open} onOpenChange={(next) => !next && closeModal()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sign in to Narval</DialogTitle>
          <DialogDescription>
            Sign-in is unavailable during the migration.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
