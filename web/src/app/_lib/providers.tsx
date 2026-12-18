"use client";

import { UserProvider } from "@/lib/user";
import { ThemeProvider } from "next-themes";
import { AuthModalProvider } from "../_components/auth/auth-modal-context";
import AuthModal from "../_components/auth/auth-modal";
import { QueryProvider } from "@/lib/query-provider";

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryProvider>
        <UserProvider>
          <AuthModalProvider>
            {children}
            <AuthModal />
          </AuthModalProvider>
        </UserProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
