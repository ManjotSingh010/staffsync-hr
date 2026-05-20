import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/use-backend";
import { formatDateKey, toDateKey } from "../../types";
import type { EmployeePublic, LeaveRecord, LeaveType } from "../../types";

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

const LEAVE_TYPES: { value: LeaveType; label: string; color: string }[] = [
  {
    value: "sick",
    label: "Sick",
    color: "bg-red-500/10 text-red-700 border-red-200",
  },
  {
    value: "casual",
    label: "Casual",
    color: "bg-blue-500/10 text-blue-700 border-blue-200",
  },
  {
    value: "annual",
    label: "Annual",
    color: "bg-purple-500/10 text-purple-700 border-purple-200",
  },
  {
    value: "unpaid",
    label: "Unpaid",
    color: "bg-orange-500/10 text-orange-700 border-orange-200",
  },
];

function LeaveTypeBadge({ type }: { type: LeaveType }) {
  const cfg = LEAVE_TYPES.find((t) => t.value === type);
  return (
    <Badge variant="outline" className={cfg?.color ?? ""}>
      {cfg?.label ?? type}
    </Badge>
  );
}

export default function LeavesPage() {
  const backend = useBackend();
  const qc = useQueryClient();
  const now = new Date();

  const [filterMonth, setFilterMonth] = useState(now.getMonth() + 1);
  const [filterYear, setFilterYear] = useState(now.getFullYear());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LeaveRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    employeeId: "",
    startDate: "",
    endDate: "",
    leaveType: "sick" as LeaveType,
    reason: "",
  });

  const { data: employees = [] } = useQuery<EmployeePublic[]>({
    queryKey: ["employees"],
    queryFn: () => backend.listEmployees(),
  });

  const activeEmployees = employees.filter((e) => e.isActive);

  const { data: leaves = [], isLoading } = useQuery<LeaveRecord[]>({
    queryKey: ["orgLeaves", BigInt(filterYear), BigInt(filterMonth)],
    queryFn: () =>
      backend.getOrgLeavesForMonth(BigInt(filterYear), BigInt(filterMonth)),
  });

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  const empNameById = (id: string) =>
    employees.find((e) => e.id.toString() === id)?.name ?? `${id.slice(0, 8)}…`;

  async function handleRecord() {
    if (!form.employeeId || !form.startDate || !form.endDate) {
      toast.error("Please fill all required fields");
      return;
    }
    const start = new Date(`${form.startDate}T00:00:00`);
    const end = new Date(`${form.endDate}T00:00:00`);
    if (end < start) {
      toast.error("End date cannot be before start date");
      return;
    }
    const emp = activeEmployees.find(
      (e) => e.id.toString() === form.employeeId,
    );
    if (!emp) {
      toast.error("Employee not found");
      return;
    }
    setSaving(true);
    try {
      await backend.recordLeave({
        employeeId: emp.id,
        startDate: toDateKey(start),
        endDate: toDateKey(end),
        leaveType: form.leaveType,
        reason: form.reason || undefined,
      });
      toast.success("Leave recorded");
      qc.invalidateQueries({ queryKey: ["orgLeaves"] });
      setDialogOpen(false);
      setForm({
        employeeId: "",
        startDate: "",
        endDate: "",
        leaveType: "sick",
        reason: "",
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to record leave",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await backend.deleteLeave(deleteTarget.id);
      toast.success("Leave deleted");
      qc.invalidateQueries({ queryKey: ["orgLeaves"] });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete leave",
      );
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-5" data-ocid="leaves.page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Leave Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track and manage employee leaves
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="gap-2"
          data-ocid="leaves.record_leave_button"
        >
          <Plus className="w-4 h-4" />
          Record Leave
        </Button>
      </div>

      {/* Month filter */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="space-y-1.5">
          <Label htmlFor="leave-month">Month</Label>
          <select
            id="leave-month"
            value={filterMonth}
            onChange={(e) => setFilterMonth(Number(e.target.value))}
            className="h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            data-ocid="leaves.month_select"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="leave-year">Year</Label>
          <Input
            id="leave-year"
            type="number"
            min="2020"
            max="2099"
            value={filterYear}
            onChange={(e) => setFilterYear(Number(e.target.value))}
            className="w-24"
            data-ocid="leaves.year_input"
          />
        </div>
      </div>

      {/* Leave table */}
      <Card className="bg-card border-border" data-ocid="leaves.table">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : leaves.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-14 gap-3"
              data-ocid="leaves.empty_state"
            >
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <FileText className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="font-medium text-foreground">No leaves recorded</p>
              <p className="text-sm text-muted-foreground">
                {MONTHS[filterMonth - 1]} {filterYear} has no leave records
              </p>
              <Button
                size="sm"
                className="gap-2"
                onClick={() => setDialogOpen(true)}
                data-ocid="leaves.empty_record_button"
              >
                <Plus className="w-4 h-4" /> Record Leave
              </Button>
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
                      From
                    </th>
                    <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                      To
                    </th>
                    <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">
                      Reason
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave, idx) => (
                    <tr
                      key={leave.id.toString()}
                      className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                      data-ocid={`leaves.item.${idx + 1}`}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        {empNameById(leave.employeeId.toString())}
                      </td>
                      <td className="px-4 py-3 text-center text-muted-foreground">
                        {formatDateKey(leave.startDate)}
                      </td>
                      <td className="px-4 py-3 text-center text-muted-foreground">
                        {formatDateKey(leave.endDate)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <LeaveTypeBadge type={leave.leaveType} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell max-w-[200px] truncate">
                        {leave.reason ?? (
                          <span className="italic text-muted-foreground/50">
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 text-destructive hover:text-destructive"
                          aria-label="Delete leave record"
                          onClick={() => setDeleteTarget(leave)}
                          data-ocid={`leaves.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Record Leave Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md" data-ocid="leaves.dialog">
          <DialogHeader>
            <DialogTitle>Record Leave</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="leave-emp">
                Employee <span className="text-destructive">*</span>
              </Label>
              <select
                id="leave-emp"
                value={form.employeeId}
                onChange={(e) => set("employeeId", e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                data-ocid="leaves.employee_select"
              >
                <option value="">Select employee…</option>
                {activeEmployees.map((e) => (
                  <option key={e.id.toString()} value={e.id.toString()}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="leave-start">
                  Start Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="leave-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => set("startDate", e.target.value)}
                  data-ocid="leaves.start_date_input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leave-end">
                  End Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="leave-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => set("endDate", e.target.value)}
                  data-ocid="leaves.end_date_input"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="leave-type">
                Leave Type <span className="text-destructive">*</span>
              </Label>
              <select
                id="leave-type"
                value={form.leaveType}
                onChange={(e) => set("leaveType", e.target.value as LeaveType)}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                data-ocid="leaves.type_select"
              >
                {LEAVE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="leave-reason">
                Reason{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="leave-reason"
                placeholder="e.g. Fever and rest required"
                value={form.reason}
                onChange={(e) => set("reason", e.target.value)}
                rows={2}
                data-ocid="leaves.reason_textarea"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="leaves.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRecord}
              disabled={saving}
              data-ocid="leaves.submit_button"
            >
              {saving ? "Recording…" : "Record Leave"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="leaves.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this leave record?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="leaves.delete_cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="leaves.delete_confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
