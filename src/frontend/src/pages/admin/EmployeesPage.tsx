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
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, UserX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/use-backend";
import { formatCurrency, formatDateKey, toDateKey } from "../../types";
import type { EmployeePublic } from "../../types";

interface EmployeeFormState {
  name: string;
  email: string;
  dailyRate: string;
  joiningDate: string;
}

const EMPTY_FORM: EmployeeFormState = {
  name: "",
  email: "",
  dailyRate: "",
  joiningDate: "",
};

export default function EmployeesPage() {
  const backend = useBackend();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<EmployeePublic | null>(null);
  const [deactivateTarget, setDeactivateTarget] =
    useState<EmployeePublic | null>(null);
  const [form, setForm] = useState<EmployeeFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { data: employees = [], isLoading } = useQuery<EmployeePublic[]>({
    queryKey: ["employees"],
    queryFn: () => backend.listEmployees(),
  });

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()),
  );

  function openAdd() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(emp: EmployeePublic) {
    setEditTarget(emp);
    setForm({
      name: emp.name,
      email: emp.email,
      dailyRate: String(emp.dailyRate),
      joiningDate: formatDateKey(emp.joiningDate),
    });
    setDialogOpen(true);
  }

  function set(key: keyof EmployeeFormState, val: string) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleSave() {
    if (
      !form.name ||
      !form.email ||
      !form.dailyRate ||
      (!editTarget && !form.joiningDate)
    ) {
      toast.error("Please fill all required fields");
      return;
    }
    const rate = Number(form.dailyRate);
    if (Number.isNaN(rate) || rate <= 0) {
      toast.error("Daily rate must be a positive number");
      return;
    }
    setSaving(true);
    try {
      if (editTarget) {
        await backend.updateEmployee(editTarget.id, {
          name: form.name,
          email: form.email,
          dailyRate: BigInt(Math.round(rate)),
        });
        toast.success("Employee updated");
      } else {
        const joinDate = new Date(form.joiningDate);
        await backend.addEmployee({
          name: form.name,
          email: form.email,
          dailyRate: BigInt(Math.round(rate)),
          joiningDate: toDateKey(joinDate),
        });
        toast.success("Employee added successfully");
      }
      qc.invalidateQueries({ queryKey: ["employees"] });
      setDialogOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save employee",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate() {
    if (!deactivateTarget) return;
    try {
      await backend.deactivateEmployee(deactivateTarget.id);
      toast.success(`${deactivateTarget.name} deactivated`);
      qc.invalidateQueries({ queryKey: ["employees"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to deactivate");
    } finally {
      setDeactivateTarget(null);
    }
  }

  return (
    <div className="space-y-5" data-ocid="employees.page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Employees
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {employees.length} total members
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="gap-2"
          data-ocid="employees.add_button"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-ocid="employees.search_input"
        />
      </div>

      {/* Table */}
      <Card className="bg-card border-border" data-ocid="employees.table">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 gap-3"
              data-ocid="employees.empty_state"
            >
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <UserX className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="font-medium text-foreground">No employees found</p>
              <p className="text-sm text-muted-foreground">
                Add your first employee to get started
              </p>
              <Button
                onClick={openAdd}
                size="sm"
                className="gap-2"
                data-ocid="employees.empty_add_button"
              >
                <Plus className="w-4 h-4" /> Add Employee
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">
                      Email
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Daily Rate
                    </th>
                    <th className="px-4 py-3 text-center font-medium text-muted-foreground hidden sm:table-cell">
                      Joined
                    </th>
                    <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((emp, idx) => (
                    <tr
                      key={emp.id.toString()}
                      className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                      data-ocid={`employees.item.${idx + 1}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary shrink-0">
                            {emp.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">
                              {emp.name}
                            </p>
                            <p className="text-xs text-muted-foreground md:hidden truncate">
                              {emp.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                        {emp.email}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-foreground">
                        {formatCurrency(emp.dailyRate)}
                      </td>
                      <td className="px-4 py-3 text-center text-muted-foreground hidden sm:table-cell">
                        {formatDateKey(emp.joiningDate)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge
                          variant={emp.isActive ? "default" : "secondary"}
                          className={
                            emp.isActive
                              ? "bg-green-500/10 text-green-700 border-green-200"
                              : ""
                          }
                        >
                          {emp.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8"
                            aria-label="Edit employee"
                            onClick={() => openEdit(emp)}
                            data-ocid={`employees.edit_button.${idx + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          {emp.isActive && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-8 h-8 text-destructive hover:text-destructive"
                              aria-label="Deactivate employee"
                              onClick={() => setDeactivateTarget(emp)}
                              data-ocid={`employees.delete_button.${idx + 1}`}
                            >
                              <UserX className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md" data-ocid="employees.dialog">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Employee" : "Add Employee"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="emp-name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="emp-name"
                placeholder="Arjun Sharma"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                data-ocid="employees.name_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="emp-email"
                type="email"
                placeholder="arjun@company.com"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                data-ocid="employees.email_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-rate">
                Daily Rate (₹) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="emp-rate"
                type="number"
                min="1"
                placeholder="800"
                value={form.dailyRate}
                onChange={(e) => set("dailyRate", e.target.value)}
                data-ocid="employees.daily_rate_input"
              />
            </div>
            {!editTarget && (
              <div className="space-y-1.5">
                <Label htmlFor="emp-join">
                  Joining Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="emp-join"
                  type="date"
                  value={form.joiningDate}
                  onChange={(e) => set("joiningDate", e.target.value)}
                  data-ocid="employees.joining_date_input"
                />
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="employees.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              data-ocid="employees.submit_button"
            >
              {saving
                ? "Saving…"
                : editTarget
                  ? "Save Changes"
                  : "Add Employee"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate confirm */}
      <AlertDialog
        open={!!deactivateTarget}
        onOpenChange={(o) => !o && setDeactivateTarget(null)}
      >
        <AlertDialogContent data-ocid="employees.deactivate_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>
              Deactivate {deactivateTarget?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This employee will be marked as inactive and will not appear in
              attendance or payroll.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="employees.deactivate_cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeactivate}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="employees.deactivate_confirm_button"
            >
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
