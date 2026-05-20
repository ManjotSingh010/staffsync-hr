import type { Principal } from "@dfinity/principal";
import type { backendInterface } from "../backend";
import {
  AttendanceStatus,
  EmployeeRole,
  LeaveType,
  PaymentStatus,
  UserRole,
} from "../backend";

const MOCK_PRINCIPAL = "aaaaa-aa" as unknown as Principal;

const PRINCIPAL_A = "aaaaa-aa";
const PRINCIPAL_B = "bbbbb-bb";
const ORG_ID = BigInt(1);
const NOW = BigInt(Date.now()) * BigInt(1_000_000);

const mockEmployee1 = {
  id: PRINCIPAL_A as any,
  dailyRate: BigInt(2500),
  orgId: ORG_ID,
  name: "Rahul Sharma",
  createdAt: NOW,
  role: EmployeeRole.employee,
  joiningDate: { day: BigInt(1), month: BigInt(1), year: BigInt(2024) },
  isActive: true,
  email: "rahul.sharma@techcorp.com",
};

const mockEmployee2 = {
  id: PRINCIPAL_B as any,
  dailyRate: BigInt(3000),
  orgId: ORG_ID,
  name: "Priya Patel",
  createdAt: NOW,
  role: EmployeeRole.employee,
  joiningDate: { day: BigInt(15), month: BigInt(3), year: BigInt(2023) },
  isActive: true,
  email: "priya.patel@techcorp.com",
};

const mockOrg = {
  id: ORG_ID,
  name: "TechCorp Solutions Pvt. Ltd.",
  createdAt: NOW,
  contactEmail: "admin@techcorp.com",
  adminId: PRINCIPAL_A as any,
  industry: { __kind__: "technology" as const, technology: null },
  contactPhone: "+91 98765 43210",
};

const mockAttendanceRecord = {
  status: AttendanceStatus.present,
  orgId: ORG_ID,
  date: { day: BigInt(20), month: BigInt(5), year: BigInt(2026) },
  employeeId: PRINCIPAL_A as any,
  markedAt: NOW,
  markedBy: PRINCIPAL_A as any,
};

const mockLeave = {
  id: BigInt(1),
  endDate: { day: BigInt(22), month: BigInt(5), year: BigInt(2026) },
  orgId: ORG_ID,
  recordedAt: NOW,
  recordedBy: PRINCIPAL_A as any,
  employeeId: PRINCIPAL_B as any,
  leaveType: LeaveType.sick,
  startDate: { day: BigInt(21), month: BigInt(5), year: BigInt(2026) },
  reason: "Fever",
};

const mockPayroll1 = {
  month: BigInt(5),
  paymentStatus: PaymentStatus.paid,
  dailyRate: BigInt(2500),
  orgId: ORG_ID,
  year: BigInt(2026),
  employeeId: PRINCIPAL_A as any,
  calculatedSalary: BigInt(57500),
  daysPresent: BigInt(23),
  paidAt: NOW,
  paidBy: PRINCIPAL_A as any,
};

const mockPayroll2 = {
  month: BigInt(5),
  paymentStatus: PaymentStatus.unpaid,
  dailyRate: BigInt(3000),
  orgId: ORG_ID,
  year: BigInt(2026),
  employeeId: PRINCIPAL_B as any,
  calculatedSalary: BigInt(63000),
  daysPresent: BigInt(21),
};

export const mockBackend: backendInterface = {
  addEmployee: async () => mockEmployee1,

  assignCallerUserRole: async () => undefined,

  deactivateEmployee: async () => undefined,

  deleteLeave: async () => undefined,

  getAttendance: async () => mockAttendanceRecord,

  getCallerUserRole: async () => UserRole.admin,

  getEmployee: async () => mockEmployee1,

  getEmployeeLeaves: async () => [mockLeave],

  getEmployeePayroll: async () => mockPayroll1,

  getMonthlyAttendance: async () => [
    mockAttendanceRecord,
    { ...mockAttendanceRecord, date: { day: BigInt(19), month: BigInt(5), year: BigInt(2026) }, status: AttendanceStatus.absent },
  ],

  getMonthlyAttendanceSummary: async () => ({
    month: BigInt(5),
    year: BigInt(2026),
    daysAbsent: BigInt(2),
    totalMarked: BigInt(20),
    employeeId: PRINCIPAL_A as any,
    daysPresent: BigInt(18),
  }),

  getMonthlyPayrollReport: async () => ({
    month: BigInt(5),
    totalUnpaid: BigInt(63000),
    records: [mockPayroll1, mockPayroll2],
    orgId: ORG_ID,
    year: BigInt(2026),
    totalPaid: BigInt(57500),
  }),

  getMyLeaves: async () => [mockLeave],

  getMyMonthlyPayroll: async () => mockPayroll1,

  getMyOrg: async () => mockOrg,

  getMyPayrollHistory: async () => [
    mockPayroll1,
    { ...mockPayroll1, month: BigInt(4), calculatedSalary: BigInt(52500), daysPresent: BigInt(21), paymentStatus: PaymentStatus.paid },
  ],

  getMyProfile: async () => mockEmployee1,

  getOrgById: async () => mockOrg,

  getOrgLeavesForMonth: async () => [mockLeave],

  isCallerAdmin: async () => true,

  listEmployees: async () => [mockEmployee1, mockEmployee2],

  markAttendance: async () => mockAttendanceRecord,

  markSalaryPaid: async () => ({ ...mockPayroll2, paymentStatus: PaymentStatus.paid, paidAt: NOW, paidBy: PRINCIPAL_A as any }),

  recordLeave: async () => mockLeave,

  registerOrg: async () => mockOrg,

  selfRegisterEmployee: async () => mockEmployee1,

  updateEmployee: async () => mockEmployee1,

  _initializeAccessControl: async () => undefined,
};
