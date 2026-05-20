import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  FileText,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { createActor } from "../../backend";
import type {
  EmployeePublic,
  LeaveRecord,
  MonthlyAttendanceSummary,
  PayrollPublic,
} from "../../types";
import { formatCurrency, formatDateKey } from "../../types";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  to,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  color: string;
  to: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      <Link to={to}>
        <Card
          className="group hover:shadow-md hover:border-primary/30 transition-smooth cursor-pointer"
          data-ocid={`dashboard.${label.toLowerCase().replace(/\s+/g, "-")}_card`}
        >
          <CardContent className="p-4 flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                {label}
              </p>
              <p className="text-xl font-display font-bold text-foreground mt-0.5 truncate">
                {value}
              </p>
              {sub && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {sub}
                </p>
              )}
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-smooth shrink-0 mt-1" />
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

export default function EmployeeDashboardPage() {
  const { actor, isFetching } = useActor(createActor);
  const now = new Date();
  const year = BigInt(now.getFullYear());
  const month = BigInt(now.getMonth() + 1);

  const { data: profile, isLoading: profileLoading } =
    useQuery<EmployeePublic | null>({
      queryKey: ["myProfile"],
      queryFn: async () => {
        if (!actor) return null;
        return actor.getMyProfile();
      },
      enabled: !!actor && !isFetching,
    });

  const { data: attendanceSummary, isLoading: attendanceLoading } =
    useQuery<MonthlyAttendanceSummary | null>({
      queryKey: ["myAttendanceSummary", year.toString(), month.toString()],
      queryFn: async () => {
        if (!actor || !profile) return null;
        return actor.getMonthlyAttendanceSummary(profile.id, year, month);
      },
      enabled: !!actor && !isFetching && !!profile,
    });

  const { data: leaves, isLoading: leavesLoading } = useQuery<LeaveRecord[]>({
    queryKey: ["myLeaves"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyLeaves();
    },
    enabled: !!actor && !isFetching,
  });

  const { data: payroll, isLoading: payrollLoading } =
    useQuery<PayrollPublic | null>({
      queryKey: ["myMonthlyPayroll", year.toString(), month.toString()],
      queryFn: async () => {
        if (!actor) return null;
        return actor.getMyMonthlyPayroll(year, month);
      },
      enabled: !!actor && !isFetching,
    });

  const isLoading = profileLoading || isFetching;

  if (isLoading) {
    return (
      <div className="space-y-4" data-ocid="employee-dashboard.loading_state">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      </div>
    );
  }

  const firstName = profile?.name?.split(" ")[0] ?? "there";
  const joiningDate = profile ? formatDateKey(profile.joiningDate) : "—";
  const currentMonthLabel = MONTH_NAMES[now.getMonth()];
  const currentYearLabel = now.getFullYear();

  const daysPresent = attendanceSummary
    ? Number(attendanceSummary.daysPresent)
    : 0;
  const totalMarked = attendanceSummary
    ? Number(attendanceSummary.totalMarked)
    : 0;
  const leavesThisYear = (leaves ?? []).filter(
    (l) => Number(l.startDate.year) === now.getFullYear(),
  ).length;

  const salaryAmount = payroll
    ? formatCurrency(payroll.calculatedSalary)
    : "Not generated";
  const paymentStatus = payroll?.paymentStatus ?? null;

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-card border border-border rounded-2xl p-5 flex items-start gap-4"
        data-ocid="employee-dashboard.welcome_card"
      >
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <TrendingUp className="w-6 h-6 text-primary" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-display font-bold text-foreground">
            Welcome back, {firstName}! 👋
          </h1>
          <div className="flex flex-wrap gap-3 mt-2">
            <span className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                {profile?.name}
              </span>
            </span>
            <Badge variant="secondary" className="text-xs">
              {profile?.role === "admin" ? "Admin" : "Employee"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5">
            Joined: {joiningDate} · {currentMonthLabel} {currentYearLabel}
          </p>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          icon={CalendarCheck}
          label="Attendance This Month"
          value={
            attendanceLoading ? "…" : `${daysPresent} / ${totalMarked} days`
          }
          sub={
            attendanceLoading
              ? undefined
              : `${totalMarked - daysPresent} absent`
          }
          color="bg-primary/10 text-primary"
          to="/employee/attendance"
          delay={0.1}
        />
        <StatCard
          icon={FileText}
          label="Leaves This Year"
          value={leavesLoading ? "…" : `${leavesThisYear} leaves`}
          sub={leavesThisYear === 0 ? "No leaves recorded" : "View history"}
          color="bg-warning/10 text-warning-foreground"
          to="/employee/leaves"
          delay={0.2}
        />
        <StatCard
          icon={Wallet}
          label="Latest Salary"
          value={payrollLoading ? "…" : salaryAmount}
          sub={
            paymentStatus === null
              ? "Not yet generated"
              : paymentStatus === "paid"
                ? "✓ Paid"
                : "Pending payment"
          }
          color="bg-accent/10 text-accent"
          to="/employee/salary"
          delay={0.3}
        />
      </div>

      {/* Quick links */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="bg-muted/30 border border-border rounded-2xl p-4"
        data-ocid="employee-dashboard.quick_links_section"
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Quick Access
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[
            {
              to: "/employee/attendance",
              icon: CalendarCheck,
              label: "My Attendance",
              ocid: "dashboard.attend_link",
            },
            {
              to: "/employee/leaves",
              icon: FileText,
              label: "My Leaves",
              ocid: "dashboard.leaves_link",
            },
            {
              to: "/employee/salary",
              icon: Wallet,
              label: "My Salary",
              ocid: "dashboard.salary_link",
            },
          ].map(({ to, icon: Icon, label, ocid }) => (
            <Link
              key={to}
              to={to}
              data-ocid={ocid}
              className="flex flex-col items-center gap-2 p-3 rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-sm transition-smooth text-center"
            >
              <Icon className="w-5 h-5 text-primary" />
              <span className="text-xs font-medium text-foreground leading-tight">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
