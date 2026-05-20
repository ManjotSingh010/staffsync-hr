import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { createActor } from "../backend";
import { useAuth } from "../hooks/use-auth";
import type { EmployeePublic } from "../types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "admin" | "employee";
}

export default function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { actor, isFetching } = useActor(createActor);

  const { data: profile, isLoading } = useQuery<EmployeePublic | null>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyProfile();
    },
    enabled: !!actor && !isFetching && isAuthenticated,
  });

  useEffect(() => {
    if (!isAuthenticated && !isFetching) {
      navigate({ to: "/login" });
      return;
    }
  }, [isAuthenticated, isFetching, navigate]);

  useEffect(() => {
    if (isLoading || isFetching) return;
    if (!isAuthenticated) return;

    // No profile means needs setup
    if (profile === null || profile === undefined) {
      navigate({ to: "/setup" });
      return;
    }

    // Role mismatch
    if (requiredRole && profile.role !== requiredRole) {
      const dest = profile.role === "admin" ? "/admin" : "/employee";
      navigate({ to: dest });
    }
  }, [profile, isLoading, isFetching, isAuthenticated, requiredRole, navigate]);

  if (!isAuthenticated) return null;

  if (isLoading || isFetching) {
    return (
      <div
        className="flex flex-col gap-4 p-6"
        data-ocid="protected-route.loading_state"
      >
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}
