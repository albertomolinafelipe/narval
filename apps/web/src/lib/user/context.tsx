"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { UserContextValue } from "./types";

const guest: UserContextValue = {
  user: null,
  loading: false,
  authenticated: false,
  refetch: () => {},
};
const UserContext = createContext(guest);

export function UserProvider({ children }: { children: ReactNode }) {
  return <UserContext.Provider value={guest}>{children}</UserContext.Provider>;
}

export function useUserContext() {
  return useContext(UserContext);
}
