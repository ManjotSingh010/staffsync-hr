import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  CalendarCheck,
  FileText,
  IndianRupee,
  LayoutDashboard,
  Users,
  Wallet,
} from "lucide-react";

const ADMIN_ITEMS = [
  { to: "/admin", label: "Home", icon: LayoutDashboard },
  { to: "/admin/employees", label: "Team", icon: Users },
  { to: "/admin/attendance", label: "Attend", icon: CalendarCheck },
  { to: "/admin/leaves", label: "Leaves", icon: FileText },
  { to: "/admin/payroll", label: "Payroll", icon: IndianRupee },
];

const EMPLOYEE_ITEMS = [
  { to: "/employee", label: "Home", icon: LayoutDashboard },
  { to: "/employee/attendance", label: "Attend", icon: CalendarCheck },
  { to: "/employee/leaves", label: "Leaves", icon: FileText },
  { to: "/employee/salary", label: "Salary", icon: Wallet },
];

interface BottomNavProps {
  isAdmin: boolean;
}

export default function BottomNav({ isAdmin }: BottomNavProps) {
  const items = isAdmin ? ADMIN_ITEMS : EMPLOYEE_ITEMS;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-border flex md:hidden z-40"
      data-ocid="bottom-nav"
    >
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className={cn(
            "flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium transition-smooth",
            "text-muted-foreground",
            "[&.active]:text-primary",
          )}
          data-ocid={`bottom-nav.${label.toLowerCase()}_link`}
        >
          <Icon className="w-5 h-5" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
