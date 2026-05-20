import { useActor } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";
import {
  AttendanceStatus as BEAttendanceStatus,
  LeaveType as BELeaveType,
} from "../backend";
import type {
  AttendanceRecord,
  CreateEmployeeRequest,
  CreateLeaveRequest,
  CreateOrgRequest,
  DateKey,
  EmployeePublic,
  LeaveRecord,
  MarkAttendanceRequest,
  MonthlyAttendanceSummary,
  MonthlyPayrollReport,
  OrgId,
  OrgPublic,
  PayrollPublic,
  SelfRegisterRequest,
  UpdateEmployeeRequest,
  UserId,
} from "../types";

export function useBackend() {
  const { actor } = useActor(createActor);

  return {
    // Org
    registerOrg: async (req: CreateOrgRequest): Promise<OrgPublic> => {
      if (!actor) throw new Error("Not connected");
      return actor.registerOrg(req);
    },
    getMyOrg: async (): Promise<OrgPublic | null> => {
      if (!actor) return null;
      return actor.getMyOrg();
    },
    getOrgById: async (orgId: OrgId): Promise<OrgPublic | null> => {
      if (!actor) return null;
      return actor.getOrgById(orgId);
    },

    // Profile
    getMyProfile: async (): Promise<EmployeePublic | null> => {
      if (!actor) return null;
      return actor.getMyProfile();
    },
    isCallerAdmin: async (): Promise<boolean> => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },

    // Employees (admin)
    listEmployees: async (): Promise<EmployeePublic[]> => {
      if (!actor) return [];
      return actor.listEmployees();
    },
    addEmployee: async (
      req: CreateEmployeeRequest,
    ): Promise<EmployeePublic> => {
      if (!actor) throw new Error("Not connected");
      return actor.addEmployee(req);
    },
    updateEmployee: async (
      employeeId: UserId,
      req: UpdateEmployeeRequest,
    ): Promise<EmployeePublic> => {
      if (!actor) throw new Error("Not connected");
      return actor.updateEmployee(employeeId, req);
    },
    deactivateEmployee: async (employeeId: UserId): Promise<void> => {
      if (!actor) throw new Error("Not connected");
      return actor.deactivateEmployee(employeeId);
    },
    getEmployee: async (employeeId: UserId): Promise<EmployeePublic | null> => {
      if (!actor) return null;
      return actor.getEmployee(employeeId);
    },
    selfRegisterEmployee: async (
      req: SelfRegisterRequest,
    ): Promise<EmployeePublic> => {
      if (!actor) throw new Error("Not connected");
      return actor.selfRegisterEmployee(req);
    },

    // Attendance
    markAttendance: async (
      req: MarkAttendanceRequest,
    ): Promise<AttendanceRecord> => {
      if (!actor) throw new Error("Not connected");
      const beReq = {
        ...req,
        status:
          req.status === "present"
            ? BEAttendanceStatus.present
            : BEAttendanceStatus.absent,
      };
      return actor.markAttendance(beReq) as Promise<AttendanceRecord>;
    },
    getAttendance: async (
      employeeId: UserId,
      date: DateKey,
    ): Promise<AttendanceRecord | null> => {
      if (!actor) return null;
      return actor.getAttendance(employeeId, date);
    },
    getMonthlyAttendance: async (
      employeeId: UserId,
      year: bigint,
      month: bigint,
    ): Promise<AttendanceRecord[]> => {
      if (!actor) return [];
      return actor.getMonthlyAttendance(employeeId, year, month);
    },
    getMonthlyAttendanceSummary: async (
      employeeId: UserId,
      year: bigint,
      month: bigint,
    ): Promise<MonthlyAttendanceSummary> => {
      if (!actor) throw new Error("Not connected");
      return actor.getMonthlyAttendanceSummary(employeeId, year, month);
    },

    // Leaves
    recordLeave: async (req: CreateLeaveRequest): Promise<LeaveRecord> => {
      if (!actor) throw new Error("Not connected");
      const leaveTypeMap: Record<string, BELeaveType> = {
        sick: BELeaveType.sick,
        casual: BELeaveType.casual,
        annual: BELeaveType.annual,
        unpaid: BELeaveType.unpaid,
      };
      const beReq = {
        ...req,
        leaveType: leaveTypeMap[req.leaveType] ?? BELeaveType.casual,
      };
      return actor.recordLeave(beReq) as Promise<LeaveRecord>;
    },
    getMyLeaves: async (): Promise<LeaveRecord[]> => {
      if (!actor) return [];
      return actor.getMyLeaves();
    },
    getEmployeeLeaves: async (employeeId: UserId): Promise<LeaveRecord[]> => {
      if (!actor) return [];
      return actor.getEmployeeLeaves(employeeId);
    },
    deleteLeave: async (leaveId: bigint): Promise<void> => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteLeave(leaveId);
    },
    getOrgLeavesForMonth: async (
      year: bigint,
      month: bigint,
    ): Promise<LeaveRecord[]> => {
      if (!actor) return [];
      return actor.getOrgLeavesForMonth(year, month);
    },

    // Payroll
    getMyPayrollHistory: async (): Promise<PayrollPublic[]> => {
      if (!actor) return [];
      return actor.getMyPayrollHistory();
    },
    getMyMonthlyPayroll: async (
      year: bigint,
      month: bigint,
    ): Promise<PayrollPublic | null> => {
      if (!actor) return null;
      return actor.getMyMonthlyPayroll(year, month);
    },
    getEmployeePayroll: async (
      employeeId: UserId,
      year: bigint,
      month: bigint,
    ): Promise<PayrollPublic> => {
      if (!actor) throw new Error("Not connected");
      return actor.getEmployeePayroll(employeeId, year, month);
    },
    getMonthlyPayrollReport: async (
      year: bigint,
      month: bigint,
    ): Promise<MonthlyPayrollReport> => {
      if (!actor) throw new Error("Not connected");
      return actor.getMonthlyPayrollReport(year, month);
    },
    markSalaryPaid: async (
      employeeId: UserId,
      year: bigint,
      month: bigint,
    ): Promise<PayrollPublic> => {
      if (!actor) throw new Error("Not connected");
      return actor.markSalaryPaid(employeeId, year, month);
    },
  };
}
