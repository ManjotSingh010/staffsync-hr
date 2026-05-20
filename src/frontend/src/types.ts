import type { Principal } from "@dfinity/principal";

// Re-export from backend types for convenience
export type { Principal };

export interface DateKey {
  year: bigint;
  month: bigint;
  day: bigint;
}

export type OrgId = bigint;
export type UserId = Principal;
export type EmployeeId = Principal;
export type Timestamp = bigint;
export type Year = bigint;
export type Month = bigint;

export interface OrgPublic {
  id: OrgId;
  name: string;
  createdAt: Timestamp;
  contactEmail: string;
  adminId: UserId;
  industry: Industry;
  contactPhone: string;
}

export type Industry =
  | { __kind__: "retail"; retail: null }
  | { __kind__: "healthcare"; healthcare: null }
  | { __kind__: "finance"; finance: null }
  | { __kind__: "other"; other: string }
  | { __kind__: "education"; education: null }
  | { __kind__: "technology"; technology: null }
  | { __kind__: "manufacturing"; manufacturing: null };

export type EmployeeRole = "admin" | "employee";

export interface EmployeePublic {
  id: EmployeeId;
  dailyRate: bigint;
  orgId: OrgId;
  name: string;
  createdAt: Timestamp;
  role: EmployeeRole;
  joiningDate: DateKey;
  isActive: boolean;
  email: string;
}

export interface CreateOrgRequest {
  name: string;
  contactEmail: string;
  industry: Industry;
  contactPhone: string;
}

export interface CreateEmployeeRequest {
  dailyRate: bigint;
  name: string;
  joiningDate: DateKey;
  email: string;
}

export interface UpdateEmployeeRequest {
  dailyRate: bigint;
  name: string;
  email: string;
}

export interface SelfRegisterRequest {
  orgId: OrgId;
  name: string;
  email: string;
}

export type AttendanceStatus = "present" | "absent";

export interface AttendanceRecord {
  status: AttendanceStatus;
  orgId: OrgId;
  date: DateKey;
  employeeId: UserId;
  markedAt: Timestamp;
  markedBy: UserId;
}

export interface MarkAttendanceRequest {
  status: AttendanceStatus;
  date: DateKey;
  employeeId: UserId;
}

export interface MonthlyAttendanceSummary {
  month: Month;
  year: Year;
  daysAbsent: bigint;
  totalMarked: bigint;
  employeeId: UserId;
  daysPresent: bigint;
}

export type LeaveType = "sick" | "casual" | "annual" | "unpaid";

export interface LeaveRecord {
  id: bigint;
  endDate: DateKey;
  orgId: OrgId;
  recordedAt: Timestamp;
  recordedBy: UserId;
  employeeId: UserId;
  leaveType: LeaveType;
  startDate: DateKey;
  reason?: string;
}

export interface CreateLeaveRequest {
  endDate: DateKey;
  employeeId: UserId;
  leaveType: LeaveType;
  startDate: DateKey;
  reason?: string;
}

export type PaymentStatus = "paid" | "unpaid";

export interface PayrollPublic {
  month: Month;
  paymentStatus: PaymentStatus;
  dailyRate: bigint;
  orgId: OrgId;
  year: Year;
  employeeId: UserId;
  calculatedSalary: bigint;
  daysPresent: bigint;
  paidAt?: Timestamp;
  paidBy?: UserId;
}

export interface MonthlyPayrollReport {
  month: Month;
  totalUnpaid: bigint;
  records: PayrollPublic[];
  orgId: OrgId;
  year: Year;
  totalPaid: bigint;
}

export function makeIndustry(value: string): Industry {
  const kinds = [
    "retail",
    "healthcare",
    "finance",
    "education",
    "technology",
    "manufacturing",
  ] as const;
  if ((kinds as readonly string[]).includes(value)) {
    return {
      __kind__: value as Exclude<Industry["__kind__"], "other">,
      [value]: null,
    } as Industry;
  }
  return { __kind__: "other", other: value };
}

export function industryLabel(industry: Industry): string {
  if (industry.__kind__ === "other") return industry.other;
  const labels: Record<string, string> = {
    retail: "Retail",
    healthcare: "Healthcare",
    finance: "Finance",
    education: "Education",
    technology: "Technology",
    manufacturing: "Manufacturing",
  };
  return labels[industry.__kind__] ?? industry.__kind__;
}

export function formatDateKey(d: DateKey): string {
  return `${d.year}-${String(Number(d.month)).padStart(2, "0")}-${String(Number(d.day)).padStart(2, "0")}`;
}

export function toDateKey(date: Date): DateKey {
  return {
    year: BigInt(date.getFullYear()),
    month: BigInt(date.getMonth() + 1),
    day: BigInt(date.getDate()),
  };
}

export function formatCurrency(amount: bigint): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}
