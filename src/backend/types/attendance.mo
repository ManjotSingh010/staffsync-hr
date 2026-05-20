import Common "common";

module {
  public type AttendanceStatus = {
    #present;
    #absent;
  };

  public type AttendanceRecord = {
    employeeId : Common.UserId;
    orgId : Common.OrgId;
    date : Common.DateKey;
    status : AttendanceStatus;
    markedAt : Common.Timestamp;
    markedBy : Common.UserId;
  };

  public type MarkAttendanceRequest = {
    employeeId : Common.UserId;
    date : Common.DateKey;
    status : AttendanceStatus;
  };

  public type MonthlyAttendanceSummary = {
    employeeId : Common.UserId;
    year : Common.Year;
    month : Common.Month;
    daysPresent : Nat;
    daysAbsent : Nat;
    totalMarked : Nat;
  };
}
