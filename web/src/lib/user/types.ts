export type AccountType = "user" | "startup";

export interface User {
  id: string;
  email: string;
  nickname: string;
  logo_url?: string;
  account_type: AccountType;
  profile_id?: string;
  is_admin: boolean;
}

export interface UserContextValue {
  user: User | null;
  loading: boolean;
  authenticated: boolean;
}
