import Debug "mo:core/Debug";
import Map "mo:core/Map";
import Common "../types/common";
import PayrollTypes "../types/payroll";
import AttendanceLib "attendance";
import EmployeeTypes "../types/employee";
import Time "mo:core/Time";
import List "mo:core/List";
import Runtime "mo:core/Runtime";

module {
  // Key: (orgId, employeeId, year, month) encoded as Text
  public type PayrollMap = Map.Map<Text, PayrollTypes.PayrollRecord>;

  public func buildPayrollKey(
    orgId : Common.OrgId,
    employeeId : Common.UserId,
    year : Common.Year,
    month : Common.Month,
  ) : Text {
    orgId.toText() # "|" # employeeId.toText() # "|" # year.toText() # "|" # month.toText();
  };

  public func computeOrGetPayroll(
    payrollMap : PayrollMap,
    attendanceMap : AttendanceLib.AttendanceMap,
    caller : Common.UserId,
    orgId : Common.OrgId,
    employee : EmployeeTypes.EmployeePublic,
    year : Common.Year,
    month : Common.Month,
  ) : PayrollTypes.PayrollPublic {
    ignore caller;
    let key = buildPayrollKey(orgId, employee.id, year, month);
    switch (payrollMap.get(key)) {
      case (?existing) { toPublic(existing) };
      case null {
        let summary = AttendanceLib.computeMonthlySummary(
          attendanceMap, orgId, employee.id, year, month
        );
        let record : PayrollTypes.PayrollRecord = {
          employeeId = employee.id;
          orgId = orgId;
          year = year;
          month = month;
          daysPresent = summary.daysPresent;
          dailyRate = employee.dailyRate;
          calculatedSalary = summary.daysPresent * employee.dailyRate;
          var paymentStatus = #unpaid;
          var paidAt = null;
          var paidBy = null;
        };
        payrollMap.add(key, record);
        toPublic(record);
      };
    };
  };

  public func markAsPaid(
    payrollMap : PayrollMap,
    attendanceMap : AttendanceLib.AttendanceMap,
    caller : Common.UserId,
    orgId : Common.OrgId,
    employee : EmployeeTypes.EmployeePublic,
    year : Common.Year,
    month : Common.Month,
  ) : PayrollTypes.PayrollPublic {
    // Ensure payroll record exists (create if needed)
    ignore computeOrGetPayroll(payrollMap, attendanceMap, caller, orgId, employee, year, month);
    let key = buildPayrollKey(orgId, employee.id, year, month);
    let record = switch (payrollMap.get(key)) {
      case null { Runtime.trap("Payroll record not found") };
      case (?r) { r };
    };
    record.paymentStatus := #paid;
    record.paidAt := ?Time.now();
    record.paidBy := ?caller;
    toPublic(record);
  };

  public func getMonthlyReport(
    payrollMap : PayrollMap,
    attendanceMap : AttendanceLib.AttendanceMap,
    orgId : Common.OrgId,
    employees : [EmployeeTypes.EmployeePublic],
    year : Common.Year,
    month : Common.Month,
  ) : PayrollTypes.MonthlyPayrollReport {
    let records = List.empty<PayrollTypes.PayrollPublic>();
    var totalPaid : Nat = 0;
    var totalUnpaid : Nat = 0;
    for (emp in employees.vals()) {
      let pr = computeOrGetPayroll(payrollMap, attendanceMap, emp.id, orgId, emp, year, month);
      records.add(pr);
      switch (pr.paymentStatus) {
        case (#paid) { totalPaid += pr.calculatedSalary };
        case (#unpaid) { totalUnpaid += pr.calculatedSalary };
      };
    };
    {
      year = year;
      month = month;
      orgId = orgId;
      records = records.toArray();
      totalPaid = totalPaid;
      totalUnpaid = totalUnpaid;
    };
  };

  public func toPublic(record : PayrollTypes.PayrollRecord) : PayrollTypes.PayrollPublic {
    {
      employeeId = record.employeeId;
      orgId = record.orgId;
      year = record.year;
      month = record.month;
      daysPresent = record.daysPresent;
      dailyRate = record.dailyRate;
      calculatedSalary = record.calculatedSalary;
      paymentStatus = record.paymentStatus;
      paidAt = record.paidAt;
      paidBy = record.paidBy;
    };
  };
}
