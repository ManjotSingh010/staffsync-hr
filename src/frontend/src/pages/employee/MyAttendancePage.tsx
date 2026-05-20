import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { createActor } from "../../backend";
import type { AttendanceRecord, EmployeePublic } from "../../types";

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
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month - 1, 1).getDay();
}

export default function MyAttendancePage() {
  const { actor, isFetching } = useActor(createActor);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-indexed

  const { data: profile } = useQuery<EmployeePublic | null>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyProfile();
    },
    enabled: !!actor && !isFetching,
  });

  const { data: records, isLoading } = useQuery<AttendanceRecord[]>({
    queryKey: ["myAttendance", year, month],
    queryFn: async () => {
      if (!actor || !profile) return [];
      return actor.getMonthlyAttendance(
        profile.id,
        BigInt(year),
        BigInt(month),
      );
    },
    enabled: !!actor && !isFetching && !!profile,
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

  const recordMap = new Map<string, "present" | "absent">();
  for (const r of records ?? []) {
    const key = `${Number(r.date.year)}-${Number(r.date.month)}-${Number(r.date.day)}`;
    recordMap.set(key, r.status);
  }

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const present = (records ?? []).filter((r) => r.status === "present").length;
  const absent = (records ?? []).filter((r) => r.status === "absent").length;

  const isCurrentMonth =
    year === now.getFullYear() && month === now.getMonth() + 1;

  return (
    <div className="space-y-5" data-ocid="attendance.page">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display font-bold text-foreground">
          My Attendance
        </h1>
      </div>

      {/* Month Selector */}
      <div
        className="flex items-center gap-3 bg-card border border-border rounded-xl p-3"
        data-ocid="attendance.month_selector"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={goToPrev}
          data-ocid="attendance.prev_month_button"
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
          data-ocid="attendance.next_month_button"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-3">
        <div
          className="bg-success/10 border border-success/20 rounded-xl p-3 text-center"
          data-ocid="attendance.present_count"
        >
          <p className="text-2xl font-bold text-success-foreground">
            {isLoading ? "—" : present}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Present</p>
        </div>
        <div
          className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 text-center"
          data-ocid="attendance.absent_count"
        >
          <p className="text-2xl font-bold text-destructive">
            {isLoading ? "—" : absent}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Absent</p>
        </div>
        <div
          className="bg-muted/50 border border-border rounded-xl p-3 text-center"
          data-ocid="attendance.unmarked_count"
        >
          <p className="text-2xl font-bold text-foreground">
            {isLoading ? "—" : daysInMonth - present - absent}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Not Marked</p>
        </div>
      </div>

      {/* Calendar Grid */}
      {isLoading ? (
        <div className="space-y-2" data-ocid="attendance.loading_state">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-card border border-border rounded-2xl p-4"
          data-ocid="attendance.calendar_grid"
        >
          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAY_LABELS.map((d) => (
              <div
                key={d}
                className="text-center text-xs font-semibold text-muted-foreground py-1"
              >
                {d}
              </div>
            ))}
          </div>
          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }, (_, i) => i + 1).map((dayNum) => (
              <div key={`spacer-${year}-${month}-${dayNum}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const key = `${year}-${month}-${day}`;
              const status = recordMap.get(key);
              const isToday =
                year === now.getFullYear() &&
                month === now.getMonth() + 1 &&
                day === now.getDate();
              return (
                <div
                  key={day}
                  className={[
                    "aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-smooth",
                    status === "present"
                      ? "bg-success/20 text-success-foreground border border-success/30"
                      : status === "absent"
                        ? "bg-destructive/15 text-destructive border border-destructive/20"
                        : isToday
                          ? "bg-primary/10 text-primary border border-primary/30"
                          : "bg-muted/30 text-muted-foreground",
                  ].join(" ")}
                  data-ocid={`attendance.day.${day}`}
                >
                  {day}
                </div>
              );
            })}
          </div>
          {/* Legend */}
          <div className="flex gap-4 mt-4 pt-3 border-t border-border">
            {[
              { label: "Present", cls: "bg-success/20 border-success/30" },
              {
                label: "Absent",
                cls: "bg-destructive/15 border-destructive/20",
              },
              { label: "Not Marked", cls: "bg-muted/30" },
            ].map(({ label, cls }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded border ${cls}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
            {isCurrentMonth && (
              <div className="flex items-center gap-1.5 ml-auto">
                <div className="w-3 h-3 rounded border bg-primary/10 border-primary/30" />
                <span className="text-xs text-muted-foreground">Today</span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Empty state if no records */}
      {!isLoading && (records ?? []).length === 0 && (
        <div
          className="flex flex-col items-center justify-center py-12 gap-3 text-center"
          data-ocid="attendance.empty_state"
        >
          <CalendarCheck className="w-10 h-10 text-muted-foreground" />
          <p className="font-semibold text-foreground">No attendance records</p>
          <p className="text-sm text-muted-foreground">
            Your admin hasn't marked attendance for this month yet.
          </p>
        </div>
      )}
    </div>
  );
}
