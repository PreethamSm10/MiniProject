import { createContext, useContext, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, api, type MeResponse } from "@/lib/api";

type AuthValue = {
  me: MeResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      try {
        return await api<MeResponse>("/api/auth/me");
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
  });

  const value = useMemo<AuthValue>(
    () => ({
      me: query.data ?? null,
      loading: query.isLoading,
      error: query.isError
        ? query.error instanceof Error
          ? query.error.message
          : "Could not check your session."
        : null,
      refresh: async () => {
        await queryClient.invalidateQueries({ queryKey: ["me"] });
      },
    }),
    [query.data, query.isLoading, query.isError, query.error, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside provider");
  return ctx;
}
