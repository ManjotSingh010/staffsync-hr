import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Building2, IndianRupee, LogOut, Menu } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import type { EmployeePublic, OrgPublic } from "../types";
import SidebarNav from "./SidebarNav";

interface HeaderProps {
  profile: EmployeePublic | null;
  org: OrgPublic | null;
}

export default function Header({ profile, org }: HeaderProps) {
  const { logout } = useAuth();

  const isAdmin = profile?.role === "admin";
  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <header className="bg-card border-b border-border h-16 flex items-center px-4 gap-3 shrink-0 shadow-sm">
      {/* Mobile hamburger */}
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
            data-ocid="header.menu_button"
          >
            <Menu className="w-5 h-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64 bg-card">
          <div className="flex items-center gap-2 h-16 px-4 border-b border-border">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <IndianRupee className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-foreground">
              StaffSync HR
            </span>
          </div>
          <SidebarNav isAdmin={isAdmin} />
        </SheetContent>
      </Sheet>

      {/* Brand */}
      <div className="flex items-center gap-2 mr-auto">
        <div className="hidden md:flex w-7 h-7 rounded-lg bg-primary items-center justify-center">
          <IndianRupee className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="font-display font-bold text-foreground hidden md:block">
          StaffSync HR
        </span>
        {org && (
          <>
            <span className="text-border hidden md:block">|</span>
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium text-sm text-foreground truncate max-w-[160px]">
                {org.name}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        <Badge
          variant={isAdmin ? "default" : "secondary"}
          className="hidden sm:inline-flex"
          data-ocid="header.role_badge"
        >
          {isAdmin ? "Admin" : "Employee"}
        </Badge>

        <div className="flex items-center gap-2">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden sm:block text-sm font-medium text-foreground truncate max-w-[120px]">
            {profile?.name ?? "Setup needed"}
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={logout}
          data-ocid="header.logout_button"
          className="gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
