import Debug "mo:core/Debug";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import AttendanceTypes "../types/attendance";
import OrgLib "../lib/org";
import EmployeeLib "../lib/employee";
import AttendanceLib "../lib/attendance";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

mixin (
  accessControlState : AccessControl.AccessControlState,
  adminOrgIndex : OrgLib.PrincipalOrgMap,
  employees : EmployeeLib.EmployeeMap,
  orgEmployeeIndex : EmployeeLib.OrgEmployeeIndex,
  attendance : AttendanceLib.AttendanceMap,
) {
  /// Admin: mark or update a single employee's attendance for a date.
  public shared ({ caller }) func markAttendance(req : AttendanceTypes.MarkAttendanceRequest) : async AttendanceTypes.AttendanceRecord {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    // Verify employee belongs to org
    switch (employees.get(req.employeeId)) {
      case null { Runtime.trap("Employee not found") };
      case (?emp) {
        if (emp.orgId != orgId) {
          Runtime.trap("Employee does not belong to your organization");
        };
      };
    };
    AttendanceLib.markAttendance(attendance, caller, orgId, req);
  };

  /// Admin or employee: get attendance for a specific date.
  public query ({ caller }) func getAttendance(
    employeeId : Common.UserId,
    date : Common.DateKey,
  ) : async ?AttendanceTypes.AttendanceRecord {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case (?id) { id };
      case null {
        // Employee accessing own record
        if (not Principal.equal(caller, employeeId)) {
          Runtime.trap("Unauthorized: can only view your own attendance");
        };
        switch (employees.get(caller)) {
          case null { Runtime.trap("Employee not found") };
          case (?emp) { emp.orgId };
        };
      };
    };
    AttendanceLib.getAttendance(attendance, orgId, employeeId, date);
  };

  /// Admin or employee: get all attendance records for a month.
  public query ({ caller }) func getMonthlyAttendance(
    employeeId : Common.UserId,
    year : Common.Year,
    month : Common.Month,
  ) : async [AttendanceTypes.AttendanceRecord] {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case (?id) { id };
      case null {
        if (not Principal.equal(caller, employeeId)) {
          Runtime.trap("Unauthorized: can only view your own attendance");
        };
        switch (employees.get(caller)) {
          case null { Runtime.trap("Employee not found") };
          case (?emp) { emp.orgId };
        };
      };
    };
    AttendanceLib.getMonthlyAttendance(attendance, orgId, employeeId, year, month);
  };

  /// Admin or employee: get monthly attendance summary (days present/absent).
  public query ({ caller }) func getMonthlyAttendanceSummary(
    employeeId : Common.UserId,
    year : Common.Year,
    month : Common.Month,
  ) : async AttendanceTypes.MonthlyAttendanceSummary {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case (?id) { id };
      case null {
        if (not Principal.equal(caller, employeeId)) {
          Runtime.trap("Unauthorized: can only view your own attendance");
        };
        switch (employees.get(caller)) {
          case null { Runtime.trap("Employee not found") };
          case (?emp) { emp.orgId };
        };
      };
    };
    AttendanceLib.computeMonthlySummary(attendance, orgId, employeeId, year, month);
  };
}
