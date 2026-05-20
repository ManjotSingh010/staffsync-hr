import Debug "mo:core/Debug";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import PayrollTypes "../types/payroll";
import OrgLib "../lib/org";
import EmployeeLib "../lib/employee";
import AttendanceLib "../lib/attendance";
import PayrollLib "../lib/payroll";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Principal "mo:core/Principal";

mixin (
  accessControlState : AccessControl.AccessControlState,
  adminOrgIndex : OrgLib.PrincipalOrgMap,
  employees : EmployeeLib.EmployeeMap,
  orgEmployeeIndex : EmployeeLib.OrgEmployeeIndex,
  attendance : AttendanceLib.AttendanceMap,
  payroll : PayrollLib.PayrollMap,
) {
  /// Admin: get or compute payroll for an employee for a given month.
  public shared ({ caller }) func getEmployeePayroll(
    employeeId : Common.UserId,
    year : Common.Year,
    month : Common.Month,
  ) : async PayrollTypes.PayrollPublic {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    let emp = switch (EmployeeLib.getEmployee(employees, employeeId)) {
      case null { Runtime.trap("Employee not found") };
      case (?e) { e };
    };
    if (emp.orgId != orgId) {
      Runtime.trap("Employee does not belong to your organization");
    };
    PayrollLib.computeOrGetPayroll(payroll, attendance, caller, orgId, emp, year, month);
  };

  /// Admin: mark employee salary as paid for a month.
  public shared ({ caller }) func markSalaryPaid(
    employeeId : Common.UserId,
    year : Common.Year,
    month : Common.Month,
  ) : async PayrollTypes.PayrollPublic {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    let emp = switch (EmployeeLib.getEmployee(employees, employeeId)) {
      case null { Runtime.trap("Employee not found") };
      case (?e) { e };
    };
    if (emp.orgId != orgId) {
      Runtime.trap("Employee does not belong to your organization");
    };
    PayrollLib.markAsPaid(payroll, attendance, caller, orgId, emp, year, month);
  };

  /// Admin: get monthly payroll report for the entire org.
  public shared ({ caller }) func getMonthlyPayrollReport(
    year : Common.Year,
    month : Common.Month,
  ) : async PayrollTypes.MonthlyPayrollReport {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    let empList = EmployeeLib.listOrgEmployees(employees, orgEmployeeIndex, orgId);
    PayrollLib.getMonthlyReport(payroll, attendance, orgId, empList, year, month);
  };

  /// Employee: view own salary history.
  public query ({ caller }) func getMyPayrollHistory() : async [PayrollTypes.PayrollPublic] {
    let orgId = switch (employees.get(caller)) {
      case null { Runtime.trap("Employee not found") };
      case (?emp) { emp.orgId };
    };
    let result = List.empty<PayrollTypes.PayrollPublic>();
    for ((_, record) in payroll.entries()) {
      if (record.orgId == orgId and Principal.equal(record.employeeId, caller)) {
        result.add(PayrollLib.toPublic(record));
      };
    };
    result.toArray();
  };

  /// Employee: view own payroll for a specific month.
  public query ({ caller }) func getMyMonthlyPayroll(
    year : Common.Year,
    month : Common.Month,
  ) : async ?PayrollTypes.PayrollPublic {
    let orgId = switch (employees.get(caller)) {
      case null { Runtime.trap("Employee not found") };
      case (?emp) { emp.orgId };
    };
    let key = PayrollLib.buildPayrollKey(orgId, caller, year, month);
    switch (payroll.get(key)) {
      case null { null };
      case (?record) { ?PayrollLib.toPublic(record) };
    };
  };
}
