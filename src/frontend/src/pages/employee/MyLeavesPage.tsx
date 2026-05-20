import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { motion } from "motion/react";
import { createActor } from "../../backend";
import type { LeaveRecord, LeaveType } from "../../types";
import { formatDateKey } from "../../types";

const LEAVE_TYPE_CONFIG: Record<
  LeaveType,
  { label: string; badgeClass: string }
> = {
  sick: {
    label: "Sick",
    badgeClass: "bg-destructive/15 text-destructive border-destructive/20",
  },
  casual: {
    label: "Casual",
    badgeClass: "bg-warning/15 text-warning-foreground border-warning/20",
  },
  annual: {
    label: "Annual",
    badgeClass: "bg-primary/15 text-primary border-primary/20",
  },
  unpaid: {
    label: "Unpaid",
    badgeClass: "bg-muted text-muted-foreground border-border",
  },
};

function leaveDays(leave: LeaveRecord): number {
  const start = new Date(
    Number(leave.startDate.year),
    Number(leave.startDate.month) - 1,
    Number(leave.startDate.day),
  );
  const end = new Date(
    Number(leave.endDate.year),
    Number(leave.endDate.month) - 1,
    Number(leave.endDate.day),
  );
  return Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / 86400000) + 1,
  );
}

export default function MyLeavesPage() {
  const { actor, isFetching } = useActor(createActor);

  const { data: leaves, isLoading } = useQuery<LeaveRecord[]>({
    queryKey: ["myLeaves"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyLeaves();
    },
    enabled: !!actor && !isFetching,
  });

  const counts: Record<LeaveType, number> = {
    sick: 0,
    casual: 0,
    annual: 0,
    unpaid: 0,
  };
  for (const l of leaves ?? []) {
    counts[l.leaveType] = (counts[l.leaveType] ?? 0) + 1;
  }

  return (
    <div className="space-y-5" data-ocid="leaves.page">
      <h1 className="text-xl font-display font-bold text-foreground">
        My Leaves
      </h1>

      {/* Stats bar */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        data-ocid="leaves.stats_section"
      >
        {(
          Object.entries(LEAVE_TYPE_CONFIG) as [
            LeaveType,
            (typeof LEAVE_TYPE_CONFIG)[LeaveType],
          ][]
        ).map(([type, cfg]) => (
          <div
            key={type}
            className="bg-card border border-border rounded-xl p-3 text-center"
            data-ocid={`leaves.${type}_count`}
          >
            <p className="text-2xl font-bold text-foreground">
              {isLoading ? "—" : counts[type]}
            </p>
            <div className="mt-1 flex justify-center">
              <span
                className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.badgeClass}`}
              >
                {cfg.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="leaves.loading_state">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : (leaves ?? []).length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 gap-3 text-center"
          data-ocid="leaves.empty_state"
        >
          <FileText className="w-10 h-10 text-muted-foreground" />
          <p className="font-semibold text-foreground">No leaves recorded</p>
          <p className="text-sm text-muted-foreground">
            Your admin will record leaves on your behalf.
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="space-y-2"
          data-ocid="leaves.list"
        >
          {(leaves ?? []).map((leave, i) => {
            const cfg = LEAVE_TYPE_CONFIG[leave.leaveType];
            const days = leaveDays(leave);
            const startStr = formatDateKey(leave.startDate);
            const endStr = formatDateKey(leave.endDate);
            const isSameDay = startStr === endStr;
            return (
              <motion.div
                key={leave.id.toString()}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
                className="bg-card border border-border rounded-xl p-4 flex items-start gap-3"
                data-ocid={`leaves.item.${i + 1}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.badgeClass}`}
                    >
                      {cfg.label}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {isSameDay ? startStr : `${startStr} → ${endStr}`}
                    </span>
                    <span className="text-xs text-muted-foreground ml-auto shrink-0">
                      {days} {days === 1 ? "day" : "days"}
                    </span>
                  </div>
                  {leave.reason && (
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                      {leave.reason}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
