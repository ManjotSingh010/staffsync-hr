import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import type { Identity } from "@dfinity/agent";
import type { Principal } from "@dfinity/principal";

export interface AuthState {
  identity: Identity | null;
  principal: Principal | null;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
}

export function useAuth(): AuthState {
  const { identity, login, clear } = useInternetIdentity();

  const isAuthenticated = identity !== null && identity !== undefined;
  const principal = isAuthenticated ? identity.getPrincipal() : null;

  return {
    identity: identity ?? null,
    principal,
    isAuthenticated,
    login: async () => {
      await login();
    },
    logout: () => {
      clear();
    },
  };
}
