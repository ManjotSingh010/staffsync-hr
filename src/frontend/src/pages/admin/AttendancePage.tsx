import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, CalendarDays, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/use-backend";
import { toDateKey } from "../../types";
import type {
  AttendanceRecord,
  AttendanceStatus,
  EmployeePublic,
} from "../../types";

const MONTHS = [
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

export default function AttendancePage() {
  const backend = useBackend();
  const qc = useQueryClient();
  const now = new Date();

  const [selectedDate, setSelectedDate] = useState(
    now.toISOString().split("T")[0],
  );
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>(
    {},
  );
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"mark" | "history">("mark");

  // History filters
  const [histMonth, setHistMonth] = useState(now.getMonth() + 1);
  const [histYear, setHistYear] = useState(now.getFullYear());
  const [filterEmpId, setFilterEmpId] = useState("");

  const { data: employees = [], isLoading: loadingEmps } = useQuery<
    EmployeePublic[]
  >({
    queryKey: ["employees"],
    queryFn: () => backend.listEmployees(),
  });

  const activeEmployees = employees.filter((e) => e.isActive);

  // Load existing attendance for selected date to pre-fill toggles
  const parsedDate = new Date(`${selectedDate}T00:00:00`);
  const dateKey = toDateKey(parsedDate);

  const { data: existingRecords = [], isLoading: loadingExisting } = useQuery<
    AttendanceRecord[]
  >({
    queryKey: ["attendanceForDate", selectedDate],
    queryFn: async () => {
      if (!activeEmployees.length) return [];
      const all = await Promise.all(
        activeEmployees.map((emp) =>
          backend.getMonthlyAttendance(emp.id, dateKey.year, dateKey.month),
        ),
      );
      return all.flat();
    },
    enabled: activeEmployees.length > 0,
  });

  // Merge existing records into statusMap on load
  const effectiveStatus = (empId: string): AttendanceStatus => {
    if (statusMap[empId] !== undefined) return statusMap[empId];
    const rec = existingRecords.find(
      (r) =>
        r.employeeId.toString() === empId &&
        Number(r.date.year) === parsedDate.getFullYear() &&
        Number(r.date.month) === parsedDate.getMonth() + 1 &&
        Number(r.date.day) === parsedDate.getDate(),
    );
    return rec ? rec.status : "absent";
  };

  async function handleSaveAll() {
    if (!activeEmployees.length) return;
    setSaving(true);
    try {
      await Promise.all(
        activeEmployees.map((emp) => {
          const status = effectiveStatus(emp.id.toString());
          return backend.markAttendance({
            employeeId: emp.id,
            date: dateKey,
            status,
          });
        }),
      );
      toast.success(`Attendance saved for ${selectedDate}`);
      qc.invalidateQueries({ queryKey: ["attendanceForDate"] });
      qc.invalidateQueries({ queryKey: ["monthlySummaries"] });
      setStatusMap({});
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save attendance",
      );
    } finally {
      setSaving(false);
    }
  }

  // History queries
  const { data: historyRecords = [], isLoading: loadingHistory } = useQuery<
    AttendanceRecord[]
  >({
    queryKey: ["attendanceHistory", histYear, histMonth, filterEmpId],
    queryFn: async () => {
      const targets = filterEmpId
        ? activeEmployees.filter((e) => e.id.toString() === filterEmpId)
        : activeEmployees;
      if (!targets.length) return [];
      const all = await Promise.all(
        targets.map((emp) =>
          backend.getMonthlyAttendance(
            emp.id,
            BigInt(histYear),
            BigInt(histMonth),
          ),
        ),
      );
      return all.flat();
    },
    enabled: activeTab === "history" && activeEmployees.length > 0,
  });

  const empNameById = (id: string) =>
    employees.find((e) => e.id.toString() === id)?.name ?? `${id.slice(0, 8)}…`;

  return (
    <div className="space-y-5" data-ocid="attendance.page">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Attendance
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Mark and review employee attendance
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "mark" | "history")}
      >
        <TabsList data-ocid="attendance.tab">
          <TabsTrigger value="mark" data-ocid="attendance.mark_tab">
            <CalendarCheck className="w-4 h-4 mr-1.5" />
            Mark Attendance
          </TabsTrigger>
          <TabsTrigger value="history" data-ocid="attendance.history_tab">
            <CalendarDays className="w-4 h-4 mr-1.5" />
            History
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {activeTab === "mark" && (
        <div className="space-y-4">
          {/* Date picker */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="att-date">Select Date</Label>
              <Input
                id="att-date"
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setStatusMap({});
                }}
                className="w-auto"
                data-ocid="attendance.date_input"
              />
            </div>
            <Button
              onClick={handleSaveAll}
              disabled={saving || !activeEmployees.length}
              className="gap-2 sm:self-end"
              data-ocid="attendance.save_button"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save All"}
            </Button>
          </div>

          <Card
            className="bg-card border-border"
            data-ocid="attendance.mark_table"
          >
            <CardContent className="p-0">
              {loadingEmps || loadingExisting ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : activeEmployees.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center py-12 gap-2"
                  data-ocid="attendance.mark_table.empty_state"
                >
                  <p className="text-muted-foreground text-sm">
                    No active employees found
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                          Employee
                        </th>
                        <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeEmployees.map((emp, idx) => {
                        const current = effectiveStatus(emp.id.toString());
                        return (
                          <tr
                            key={emp.id.toString()}
                            className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                            data-ocid={`attendance.item.${idx + 1}`}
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
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setStatusMap((m) => ({
                                      ...m,
                                      [emp.id.toString()]: "present",
                                    }))
                                  }
                                  data-ocid={`attendance.present_toggle.${idx + 1}`}
                                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-smooth border ${
                                    current === "present"
                                      ? "bg-green-500 text-white border-green-500"
                                      : "bg-transparent text-muted-foreground border-border hover:border-green-400"
                                  }`}
                                >
                                  Present
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setStatusMap((m) => ({
                                      ...m,
                                      [emp.id.toString()]: "absent",
                                    }))
                                  }
                                  data-ocid={`attendance.absent_toggle.${idx + 1}`}
                                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-smooth border ${
                                    current === "absent"
                                      ? "bg-destructive text-destructive-foreground border-destructive"
                                      : "bg-transparent text-muted-foreground border-border hover:border-destructive/40"
                                  }`}
                                >
                                  Absent
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "history" && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-end">
            <div className="space-y-1.5">
              <Label htmlFor="hist-month">Month</Label>
              <select
                id="hist-month"
                value={histMonth}
                onChange={(e) => setHistMonth(Number(e.target.value))}
                className="h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                data-ocid="attendance.history_month_select"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hist-year">Year</Label>
              <Input
                id="hist-year"
                type="number"
                min="2020"
                max="2099"
                value={histYear}
                onChange={(e) => setHistYear(Number(e.target.value))}
                className="w-24"
                data-ocid="attendance.history_year_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hist-emp">Employee</Label>
              <select
                id="hist-emp"
                value={filterEmpId}
                onChange={(e) => setFilterEmpId(e.target.value)}
                className="h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring min-w-[140px]"
                data-ocid="attendance.history_employee_select"
              >
                <option value="">All Employees</option>
                {activeEmployees.map((e) => (
                  <option key={e.id.toString()} value={e.id.toString()}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Card
            className="bg-card border-border"
            data-ocid="attendance.history_table"
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                {MONTHS[histMonth - 1]} {histYear}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loadingHistory ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : historyRecords.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center py-12 gap-2"
                  data-ocid="attendance.history_table.empty_state"
                >
                  <p className="text-muted-foreground text-sm">
                    No attendance records for this period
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
                          Date
                        </th>
                        <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {historyRecords
                        .sort((a, b) => Number(b.date.day) - Number(a.date.day))
                        .map((rec, idx) => (
                          <tr
                            key={`${rec.employeeId}-${idx}`}
                            className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                            data-ocid={`attendance.history_table.item.${idx + 1}`}
                          >
                            <td className="px-4 py-2.5 font-medium text-foreground">
                              {empNameById(rec.employeeId.toString())}
                            </td>
                            <td className="px-4 py-2.5 text-center text-muted-foreground">
                              {String(Number(rec.date.day)).padStart(2, "0")}/
                              {String(Number(rec.date.month)).padStart(2, "0")}/
                              {String(Number(rec.date.year))}
                            </td>
                            <td className="px-4 py-2.5 text-center">
                              <Badge
                                variant={
                                  rec.status === "present"
                                    ? "default"
                                    : "secondary"
                                }
                                className={
                                  rec.status === "present"
                                    ? "bg-green-500/10 text-green-700 border-green-200"
                                    : "bg-destructive/10 text-destructive border-destructive/20"
                                }
                              >
                                {rec.status === "present"
                                  ? "Present"
                                  : "Absent"}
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
      )}
    </div>
  );
}
