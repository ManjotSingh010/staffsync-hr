import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { EmployeePublic, OrgPublic } from "../types";
import BottomNav from "./BottomNav";
import Header from "./Header";
import SidebarNav from "./SidebarNav";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { actor, isFetching } = useActor(createActor);

  const { data: profile } = useQuery<EmployeePublic | null>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyProfile();
    },
    enabled: !!actor && !isFetching,
  });

  const { data: org } = useQuery<OrgPublic | null>({
    queryKey: ["myOrg"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyOrg();
    },
    enabled: !!actor && !isFetching,
  });

  const isAdmin = profile?.role === "admin";

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <Header profile={profile ?? null} org={org ?? null} />

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <aside className="hidden md:flex flex-col w-56 bg-card border-r border-border shrink-0">
          <SidebarNav isAdmin={isAdmin} />
        </aside>

        {/* Main content */}
        <main
          className="flex-1 overflow-y-auto pb-16 md:pb-0"
          data-ocid="layout.main_content"
        >
          <div className="p-4 md:p-6 max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <BottomNav isAdmin={isAdmin} />
    </div>
  );
}
