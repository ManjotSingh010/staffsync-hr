import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, IndianRupee, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/use-backend";
import { formatCurrency } from "../../types";
import type { MonthlyPayrollReport, PayrollPublic } from "../../types";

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

export default function PayrollPage() {
  const backend = useBackend();
  const qc = useQueryClient();
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [markingPaid, setMarkingPaid] = useState<string | null>(null);

  const qKey = ["payrollReport", year, month];

  const { data: employees } = useQuery<import("../../types").EmployeePublic[]>({
    queryKey: ["employees"],
    queryFn: () => backend.listEmployees(),
  });

  const empNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const e of employees ?? []) {
      map[e.id.toString()] = e.name;
    }
    return map;
  }, [employees]);

  const {
    data: report,
    isLoading,
    isFetching,
    refetch,
  } = useQuery<MonthlyPayrollReport>({
    queryKey: qKey,
    queryFn: () => backend.getMonthlyPayrollReport(BigInt(year), BigInt(month)),
  });

  async function handleMarkPaid(record: PayrollPublic) {
    const empId = record.employeeId.toString();
    setMarkingPaid(empId);
    try {
      await backend.markSalaryPaid(
        record.employeeId,
        record.year,
        record.month,
      );
      toast.success("Salary marked as paid");
      qc.invalidateQueries({ queryKey: qKey });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to mark as paid",
      );
    } finally {
      setMarkingPaid(null);
    }
  }

  const records = report?.records ?? [];
  const totalSalary = records.reduce(
    (acc, r) => acc + Number(r.calculatedSalary),
    0,
  );
  const totalPaid = Number(report?.totalPaid ?? 0);
  const totalUnpaid = Number(report?.totalUnpaid ?? 0);

  return (
    <div className="space-y-5" data-ocid="payroll.page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Payroll
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Monthly salary report and payment tracking
          </p>
        </div>
        <Button
          onClick={() => refetch()}
          variant="outline"
          className="gap-2"
          disabled={isFetching}
          data-ocid="payroll.generate_report_button"
        >
          <RefreshCw
            className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Generate Report
        </Button>
      </div>

      {/* Month / Year selector */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="space-y-1.5">
          <Label htmlFor="pay-month">Month</Label>
          <select
            id="pay-month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            data-ocid="payroll.month_select"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pay-year">Year</Label>
          <Input
            id="pay-year"
            type="number"
            min="2020"
            max="2099"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-24"
            data-ocid="payroll.year_input"
          />
        </div>
      </div>

      {/* Summary cards */}
      {!isLoading && report && (
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
          data-ocid="payroll.summary_cards"
        >
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Total Employees</p>
              <p className="text-2xl font-display font-bold text-foreground mt-1">
                {records.length}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Total Salary</p>
              <p className="text-2xl font-display font-bold text-foreground mt-1">
                {formatCurrency(BigInt(totalSalary))}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Total Paid</p>
              <p className="text-2xl font-display font-bold text-green-600 mt-1">
                {formatCurrency(BigInt(totalPaid))}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Total Unpaid</p>
              <p className="text-2xl font-display font-bold text-orange-600 mt-1">
                {formatCurrency(BigInt(totalUnpaid))}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payroll table */}
      <Card className="bg-card border-border" data-ocid="payroll.table">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            {MONTHS[month - 1]} {year} — Payroll Details
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : records.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-14 gap-3"
              data-ocid="payroll.empty_state"
            >
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <IndianRupee className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="font-medium text-foreground">No payroll data</p>
              <p className="text-sm text-muted-foreground">
                No attendance records found for {MONTHS[month - 1]} {year}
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
                      Days Present
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Daily Rate
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Salary
                    </th>
                    <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                      Payment
                    </th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec, idx) => {
                    const isPaid = rec.paymentStatus === "paid";
                    const empId = rec.employeeId.toString();
                    const isMarkingThis = markingPaid === empId;
                    return (
                      <tr
                        key={empId}
                        className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                        data-ocid={`payroll.item.${idx + 1}`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                              {(empNameMap[empId] ?? empId)
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <span className="font-medium text-foreground truncate max-w-[120px]">
                              {empNameMap[empId] ?? `${empId.slice(0, 8)}…`}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-foreground">
                          {String(rec.daysPresent)}
                        </td>
                        <td className="px-4 py-3 text-right text-muted-foreground">
                          {formatCurrency(rec.dailyRate)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-foreground">
                          {formatCurrency(rec.calculatedSalary)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge
                            variant={isPaid ? "default" : "secondary"}
                            className={
                              isPaid
                                ? "bg-green-500/10 text-green-700 border-green-200 gap-1"
                                : "bg-orange-500/10 text-orange-700 border-orange-200 gap-1"
                            }
                          >
                            {isPaid ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" /> Paid
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" /> Unpaid
                              </>
                            )}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {!isPaid && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMarkPaid(rec)}
                              disabled={isMarkingThis}
                              className="text-xs h-7 gap-1"
                              data-ocid={`payroll.mark_paid_button.${idx + 1}`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {isMarkingThis ? "…" : "Mark Paid"}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                {records.length > 0 && (
                  <tfoot>
                    <tr className="border-t border-border bg-muted/20">
                      <td
                        className="px-4 py-3 font-semibold text-foreground"
                        colSpan={3}
                      >
                        Total
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {formatCurrency(BigInt(totalSalary))}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs text-muted-foreground">
                          {
                            records.filter((r) => r.paymentStatus === "paid")
                              .length
                          }
                          /{records.length} paid
                        </span>
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
