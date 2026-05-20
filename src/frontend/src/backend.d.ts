import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Year = bigint;
export type Timestamp = bigint;
export type OrgId = bigint;
export interface DateKey {
    day: Day;
    month: Month;
    year: Year;
}
export interface CreateEmployeeRequest {
    dailyRate: bigint;
    name: string;
    joiningDate: DateKey;
    email: string;
}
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
export interface OrgPublic {
    id: OrgId;
    name: string;
    createdAt: Timestamp;
    contactEmail: string;
    adminId: UserId;
    industry: Industry;
    contactPhone: string;
}
export type Day = bigint;
export type Month = bigint;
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
export type Industry = {
    __kind__: "retail";
    retail: null;
} | {
    __kind__: "healthcare";
    healthcare: null;
} | {
    __kind__: "finance";
    finance: null;
} | {
    __kind__: "other";
    other: string;
} | {
    __kind__: "education";
    education: null;
} | {
    __kind__: "technology";
    technology: null;
} | {
    __kind__: "manufacturing";
    manufacturing: null;
};
export interface MonthlyAttendanceSummary {
    month: Month;
    year: Year;
    daysAbsent: bigint;
    totalMarked: bigint;
    employeeId: UserId;
    daysPresent: bigint;
}
export interface CreateLeaveRequest {
    endDate: DateKey;
    employeeId: UserId;
    leaveType: LeaveType;
    startDate: DateKey;
    reason?: string;
}
export type UserId = Principal;
export interface UpdateEmployeeRequest {
    dailyRate: bigint;
    name: string;
    email: string;
}
export type EmployeeId = Principal;
export interface SelfRegisterRequest {
    orgId: OrgId;
    name: string;
    email: string;
}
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
export interface CreateOrgRequest {
    name: string;
    contactEmail: string;
    industry: Industry;
    contactPhone: string;
}
export interface MonthlyPayrollReport {
    month: Month;
    totalUnpaid: bigint;
    records: Array<PayrollPublic>;
    orgId: OrgId;
    year: Year;
    totalPaid: bigint;
}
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
export enum AttendanceStatus {
    present = "present",
    absent = "absent"
}
export enum EmployeeRole {
    admin = "admin",
    employee = "employee"
}
export enum LeaveType {
    sick = "sick",
    annual = "annual",
    unpaid = "unpaid",
    casual = "casual"
}
export enum PaymentStatus {
    paid = "paid",
    unpaid = "unpaid"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addEmployee(req: CreateEmployeeRequest): Promise<EmployeePublic>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deactivateEmployee(employeeId: UserId): Promise<void>;
    deleteLeave(leaveId: bigint): Promise<void>;
    getAttendance(employeeId: UserId, date: DateKey): Promise<AttendanceRecord | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEmployee(employeeId: UserId): Promise<EmployeePublic | null>;
    getEmployeeLeaves(employeeId: UserId): Promise<Array<LeaveRecord>>;
    getEmployeePayroll(employeeId: UserId, year: Year, month: Month): Promise<PayrollPublic>;
    getMonthlyAttendance(employeeId: UserId, year: Year, month: Month): Promise<Array<AttendanceRecord>>;
    getMonthlyAttendanceSummary(employeeId: UserId, year: Year, month: Month): Promise<MonthlyAttendanceSummary>;
    getMonthlyPayrollReport(year: Year, month: Month): Promise<MonthlyPayrollReport>;
    getMyLeaves(): Promise<Array<LeaveRecord>>;
    getMyMonthlyPayroll(year: Year, month: Month): Promise<PayrollPublic | null>;
    getMyOrg(): Promise<OrgPublic | null>;
    getMyPayrollHistory(): Promise<Array<PayrollPublic>>;
    getMyProfile(): Promise<EmployeePublic | null>;
    getOrgById(orgId: OrgId): Promise<OrgPublic | null>;
    getOrgLeavesForMonth(year: Year, month: Month): Promise<Array<LeaveRecord>>;
    isCallerAdmin(): Promise<boolean>;
    listEmployees(): Promise<Array<EmployeePublic>>;
    markAttendance(req: MarkAttendanceRequest): Promise<AttendanceRecord>;
    markSalaryPaid(employeeId: UserId, year: Year, month: Month): Promise<PayrollPublic>;
    recordLeave(req: CreateLeaveRequest): Promise<LeaveRecord>;
    registerOrg(req: CreateOrgRequest): Promise<OrgPublic>;
    selfRegisterEmployee(req: SelfRegisterRequest): Promise<EmployeePublic>;
    updateEmployee(employeeId: UserId, req: UpdateEmployeeRequest): Promise<EmployeePublic>;
}
