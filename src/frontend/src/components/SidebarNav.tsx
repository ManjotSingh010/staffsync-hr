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
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/employees", label: "Employees", icon: Users, exact: false },
  {
    to: "/admin/attendance",
    label: "Attendance",
    icon: CalendarCheck,
    exact: false,
  },
  { to: "/admin/leaves", label: "Leaves", icon: FileText, exact: false },
  { to: "/admin/payroll", label: "Payroll", icon: IndianRupee, exact: false },
];

const EMPLOYEE_ITEMS = [
  { to: "/employee", label: "Dashboard", icon: LayoutDashboard, exact: true },
  {
    to: "/employee/attendance",
    label: "My Attendance",
    icon: CalendarCheck,
    exact: false,
  },
  { to: "/employee/leaves", label: "My Leaves", icon: FileText, exact: false },
  { to: "/employee/salary", label: "My Salary", icon: Wallet, exact: false },
];

interface SidebarNavProps {
  isAdmin: boolean;
}

export default function SidebarNav({ isAdmin }: SidebarNavProps) {
  const items = isAdmin ? ADMIN_ITEMS : EMPLOYEE_ITEMS;

  return (
    <nav className="flex flex-col gap-1 p-3" data-ocid="sidebar.nav">
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          data-ocid={`sidebar.${label.toLowerCase().replace(/\s+/g, "-")}_link`}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
            "text-muted-foreground hover:text-foreground hover:bg-muted",
            "[&.active]:bg-primary [&.active]:text-primary-foreground",
          )}
        >
          <Icon className="w-4 h-4 shrink-0" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
