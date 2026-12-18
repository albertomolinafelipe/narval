"use client";

import { useOwnedProfile } from "../graphql/owned-profile";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { StoredSession } from "@nhost/nhost-js";
import { getNhost } from "@/lib/nhost";
import type { UserContextValue, User } from "./types";

const UserContext = createContext<UserContextValue | null>(null);

function profile(session: StoredSession | null): User | null {
  if (!session?.user) return null;
  const { id, email, displayName, avatarUrl } = session.user;
  return {
    id,
    email: email ?? "",
    nickname: displayName,
    logo_url: avatarUrl || undefined,
    account_type: "user",
    is_admin: session.user.roles.includes("narval_admin"),
  };
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>();
  const { data: owned } = useOwnedProfile(user?.id);
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    getNhost()
      .then(async (nhost) => {
        if (!active) return;
        unsubscribe = nhost.sessionStorage.onChange((session) =>
          setUser(profile(session)),
        );
        await nhost.refreshSession(60);
        if (active) setUser(profile(nhost.getUserSession()));
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
  return (
    <UserContext.Provider
      value={{
        user:
          user && owned
            ? { ...user, account_type: "startup", profile_id: owned.id }
            : (user ?? null),
        authenticated: !!user,
        loading: user === undefined,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUserContext() {
  const value = useContext(UserContext);
  if (!value) throw new Error("Missing UserProvider");
  return value;
}
