import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  IndianRupee,
  TrendingUp,
  UserMinus,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useBackend } from "../../hooks/use-backend";
import { formatCurrency, formatDateKey } from "../../types";
import type {
  EmployeePublic,
  LeaveRecord,
  MonthlyAttendanceSummary,
} from "../../types";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  loading,
}: {
  label: string;
  value: string;
  icon: typeof Users;
  color: string;
  loading?: boolean;
}) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4 md:p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-2xl font-display font-bold text-foreground">
                {value}
              </p>
            )}
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const backend = useBackend();
  const navigate = useNavigate();
  const now = new Date();
  const currentYear = BigInt(now.getFullYear());
  const currentMonth = BigInt(now.getMonth() + 1);

  const { data: employees = [], isLoading: loadingEmps } = useQuery<
    EmployeePublic[]
  >({
    queryKey: ["employees"],
    queryFn: () => backend.listEmployees(),
  });

  const { data: orgLeaves = [], isLoading: loadingLeaves } = useQuery<
    LeaveRecord[]
  >({
    queryKey: ["orgLeaves", currentYear, currentMonth],
    queryFn: () => backend.getOrgLeavesForMonth(currentYear, currentMonth),
  });

  const activeEmployees = employees.filter((e) => e.isActive);

  // Summaries for each active employee this month
  const { data: summaries = [], isLoading: loadingSummaries } = useQuery<
    MonthlyAttendanceSummary[]
  >({
    queryKey: [
      "monthlySummaries",
      currentYear,
      currentMonth,
      activeEmployees.map((e) => e.id.toString()),
    ],
    queryFn: async () => {
      if (!activeEmployees.length) return [];
      return Promise.all(
        activeEmployees.map((emp) =>
          backend.getMonthlyAttendanceSummary(
            emp.id,
            currentYear,
            currentMonth,
          ),
        ),
      );
    },
    enabled: !loadingEmps && activeEmployees.length > 0,
  });

  const loading = loadingEmps || loadingSummaries || loadingLeaves;

  // Compute today's leaves
  const todayKey = {
    year: currentYear,
    month: currentMonth,
    day: BigInt(now.getDate()),
  };

  const onLeaveToday = orgLeaves.filter((l) => {
    const start =
      Number(l.startDate.year) * 10000 +
      Number(l.startDate.month) * 100 +
      Number(l.startDate.day);
    const end =
      Number(l.endDate.year) * 10000 +
      Number(l.endDate.month) * 100 +
      Number(l.endDate.day);
    const today =
      Number(todayKey.year) * 10000 +
      Number(todayKey.month) * 100 +
      Number(todayKey.day);
    return today >= start && today <= end;
  }).length;

  const totalPresentToday = summaries.reduce(
    (acc, s) => acc + Number(s.daysPresent),
    0,
  );
  const totalMonthlySalary = activeEmployees.reduce(
    (acc, emp) => acc + Number(emp.dailyRate) * now.getDate(),
    0,
  );

  // Recent attendance: last 7 days data from summaries
  const recentRows = activeEmployees.slice(0, 10).map((emp) => {
    const summary = summaries.find(
      (s) => s.employeeId.toString() === emp.id.toString(),
    );
    return {
      emp,
      present: Number(summary?.daysPresent ?? 0),
      total: Number(summary?.totalMarked ?? 0),
    };
  });

  return (
    <div className="space-y-6" data-ocid="admin-dashboard.page">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {now.toLocaleDateString("en-IN", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          Live
        </div>
      </div>

      {/* Summary cards */}
      <div
        className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4"
        data-ocid="admin-dashboard.summary_cards"
      >
        <StatCard
          label="Total Employees"
          value={loading ? "—" : String(activeEmployees.length)}
          icon={Users}
          color="bg-primary/10 text-primary"
          loading={loadingEmps}
        />
        <StatCard
          label="Present Today"
          value={loading ? "—" : String(totalPresentToday)}
          icon={CalendarCheck}
          color="bg-green-500/10 text-green-600"
          loading={loading}
        />
        <StatCard
          label="On Leave Today"
          value={loading ? "—" : String(onLeaveToday)}
          icon={UserMinus}
          color="bg-orange-500/10 text-orange-600"
          loading={loadingLeaves}
        />
        <StatCard
          label="Monthly Salary Est."
          value={
            loading
              ? "—"
              : formatCurrency(BigInt(Math.round(totalMonthlySalary)))
          }
          icon={IndianRupee}
          color="bg-accent/10 text-accent"
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        data-ocid="admin-dashboard.quick_actions"
      >
        <Button
          variant="outline"
          className="h-12 gap-2 justify-between font-medium"
          onClick={() => navigate({ to: "/admin/attendance" })}
          data-ocid="admin-dashboard.mark_attendance_button"
        >
          <span className="flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-primary" />
            Mark Attendance
          </span>
          <ArrowRight className="w-4 h-4 text-muted-foreground" />
        </Button>
        <Button
          variant="outline"
          className="h-12 gap-2 justify-between font-medium"
          onClick={() => navigate({ to: "/admin/leaves" })}
          data-ocid="admin-dashboard.record_leave_button"
        >
          <span className="flex items-center gap-2">
            <UserMinus className="w-4 h-4 text-orange-500" />
            Record Leave
          </span>
          <ArrowRight className="w-4 h-4 text-muted-foreground" />
        </Button>
        <Button
          variant="outline"
          className="h-12 gap-2 justify-between font-medium"
          onClick={() => navigate({ to: "/admin/payroll" })}
          data-ocid="admin-dashboard.view_payroll_button"
        >
          <span className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-accent" />
            View Payroll
          </span>
          <ArrowRight className="w-4 h-4 text-muted-foreground" />
        </Button>
      </div>

      {/* Recent Attendance */}
      <Card
        className="bg-card border-border"
        data-ocid="admin-dashboard.recent_attendance_table"
      >
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Monthly Attendance Overview
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {now.toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}{" "}
            — days present per employee
          </p>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : recentRows.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-12 gap-2"
              data-ocid="admin-dashboard.recent_attendance_table.empty_state"
            >
              <CalendarCheck className="w-8 h-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                No employees found
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Employee
                    </th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">
                      Days Present
                    </th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">
                      Days Marked
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentRows.map(({ emp, present, total }, idx) => (
                    <tr
                      key={emp.id.toString()}
                      className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                      data-ocid={`admin-dashboard.recent_attendance_table.item.${idx + 1}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                            {emp.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {emp.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {emp.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-foreground">
                        {present}
                      </td>
                      <td className="px-4 py-3 text-center text-muted-foreground">
                        {total}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Badge
                          variant={present > 0 ? "default" : "secondary"}
                          className={
                            present > 0
                              ? "bg-green-500/10 text-green-700 border-green-200"
                              : ""
                          }
                        >
                          {present > 0 ? "Active" : "No data"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
