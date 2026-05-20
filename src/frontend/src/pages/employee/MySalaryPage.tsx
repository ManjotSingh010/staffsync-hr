import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { createActor } from "../../backend";
import type { PayrollPublic } from "../../types";
import { formatCurrency } from "../../types";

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

export default function MySalaryPage() {
  const { actor, isFetching } = useActor(createActor);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { data: currentPayroll, isLoading: currentLoading } =
    useQuery<PayrollPublic | null>({
      queryKey: ["myMonthlyPayroll", year, month],
      queryFn: async () => {
        if (!actor) return null;
        return actor.getMyMonthlyPayroll(BigInt(year), BigInt(month));
      },
      enabled: !!actor && !isFetching,
    });

  const { data: history, isLoading: historyLoading } = useQuery<
    PayrollPublic[]
  >({
    queryKey: ["myPayrollHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyPayrollHistory();
    },
    enabled: !!actor && !isFetching,
  });

  function goToPrev() {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  }
  function goToNext() {
    const isCurrentMonth =
      year === now.getFullYear() && month === now.getMonth() + 1;
    if (isCurrentMonth) return;
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  }

  const isCurrentMonth =
    year === now.getFullYear() && month === now.getMonth() + 1;
  // Show last 6 months in history (excluding currently viewed month)
  const historyToShow = (history ?? [])
    .filter((p) => !(Number(p.year) === year && Number(p.month) === month))
    .sort(
      (a, b) =>
        Number(b.year) * 12 +
        Number(b.month) -
        (Number(a.year) * 12 + Number(a.month)),
    )
    .slice(0, 6);

  return (
    <div className="space-y-5" data-ocid="salary.page">
      <h1 className="text-xl font-display font-bold text-foreground">
        My Salary
      </h1>

      {/* Month selector */}
      <div
        className="flex items-center gap-3 bg-card border border-border rounded-xl p-3"
        data-ocid="salary.month_selector"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={goToPrev}
          data-ocid="salary.prev_month_button"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 text-center">
          <span className="font-semibold text-foreground">
            {MONTH_NAMES[month - 1]} {year}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={goToNext}
          disabled={isCurrentMonth}
          data-ocid="salary.next_month_button"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Current month salary card */}
      {currentLoading ? (
        <Skeleton
          className="h-40 w-full rounded-2xl"
          data-ocid="salary.loading_state"
        />
      ) : currentPayroll ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="bg-card border border-border rounded-2xl p-5 space-y-4"
          data-ocid="salary.current_card"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              <span className="font-semibold text-foreground">
                {MONTH_NAMES[Number(currentPayroll.month) - 1]}{" "}
                {Number(currentPayroll.year)}
              </span>
            </div>
            {currentPayroll.paymentStatus === "paid" ? (
              <Badge
                className="gap-1.5 bg-success/15 text-success-foreground border border-success/30"
                data-ocid="salary.paid_badge"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Paid
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="gap-1.5 border-warning/40 text-warning-foreground"
                data-ocid="salary.unpaid_badge"
              >
                <Clock className="w-3.5 h-3.5" /> Pending
              </Badge>
            )}
          </div>

          {/* Big salary amount */}
          <div className="text-center py-3">
            <p className="text-4xl font-display font-bold text-foreground">
              {formatCurrency(currentPayroll.calculatedSalary)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Calculated Salary
            </p>
          </div>

          {/* Breakdown */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
            <div className="text-center">
              <p className="text-lg font-bold text-foreground">
                {Number(currentPayroll.daysPresent)}
              </p>
              <p className="text-xs text-muted-foreground">Days Present</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-foreground">
                {formatCurrency(currentPayroll.dailyRate)}
              </p>
              <p className="text-xs text-muted-foreground">Daily Rate</p>
            </div>
          </div>
        </motion.div>
      ) : (
        <div
          className="flex flex-col items-center justify-center py-12 gap-3 text-center bg-card border border-border rounded-2xl"
          data-ocid="salary.empty_state"
        >
          <Wallet className="w-10 h-10 text-muted-foreground" />
          <p className="font-semibold text-foreground">
            No payroll for this month
          </p>
          <p className="text-sm text-muted-foreground">
            Payroll will appear once your admin generates it.
          </p>
        </div>
      )}

      {/* Salary history */}
      <div data-ocid="salary.history_section">
        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Salary History
        </p>
        {historyLoading ? (
          <div className="space-y-2" data-ocid="salary.history_loading_state">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : historyToShow.length === 0 ? (
          <div
            className="text-center py-8 text-sm text-muted-foreground bg-muted/20 rounded-xl border border-border"
            data-ocid="salary.history_empty_state"
          >
            No previous salary records.
          </div>
        ) : (
          <div className="space-y-2">
            {historyToShow.map((p, i) => (
              <motion.div
                key={`${p.year}-${p.month}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.05 }}
                className="bg-card border border-border rounded-xl px-4 py-3 flex items-center justify-between"
                data-ocid={`salary.history_item.${i + 1}`}
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {MONTH_NAMES[Number(p.month) - 1]} {Number(p.year)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {Number(p.daysPresent)} days present
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-foreground">
                    {formatCurrency(p.calculatedSalary)}
                  </span>
                  {p.paymentStatus === "paid" ? (
                    <Badge className="text-xs bg-success/15 text-success-foreground border border-success/30">
                      Paid
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-xs border-warning/40 text-warning-foreground"
                    >
                      Pending
                    </Badge>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
