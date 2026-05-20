import Common "common";

module {
  public type PaymentStatus = {
    #paid;
    #unpaid;
  };

  public type PayrollRecord = {
    employeeId : Common.UserId;
    orgId : Common.OrgId;
    year : Common.Year;
    month : Common.Month;
    daysPresent : Nat;
    dailyRate : Nat;
    calculatedSalary : Nat;
    var paymentStatus : PaymentStatus;
    var paidAt : ?Common.Timestamp;
    var paidBy : ?Common.UserId;
  };

  public type PayrollPublic = {
    employeeId : Common.UserId;
    orgId : Common.OrgId;
    year : Common.Year;
    month : Common.Month;
    daysPresent : Nat;
    dailyRate : Nat;
    calculatedSalary : Nat;
    paymentStatus : PaymentStatus;
    paidAt : ?Common.Timestamp;
    paidBy : ?Common.UserId;
  };

  public type MonthlyPayrollReport = {
    year : Common.Year;
    month : Common.Month;
    orgId : Common.OrgId;
    records : [PayrollPublic];
    totalPaid : Nat;
    totalUnpaid : Nat;
  };
}
