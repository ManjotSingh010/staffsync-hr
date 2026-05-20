import Debug "mo:core/Debug";
import Map "mo:core/Map";
import Common "../types/common";
import AttendanceTypes "../types/attendance";
import Time "mo:core/Time";
import List "mo:core/List";
import Principal "mo:core/Principal";

module {
  // Key: (orgId, employeeId, year, month, day) encoded as Text
  public type AttendanceMap = Map.Map<Text, AttendanceTypes.AttendanceRecord>;

  public func buildKey(
    orgId : Common.OrgId,
    employeeId : Common.UserId,
    date : Common.DateKey,
  ) : Text {
    orgId.toText() # "|" # employeeId.toText() # "|" # date.year.toText() # "|" # date.month.toText() # "|" # date.day.toText();
  };

  public func markAttendance(
    attendance : AttendanceMap,
    caller : Common.UserId,
    orgId : Common.OrgId,
    req : AttendanceTypes.MarkAttendanceRequest,
  ) : AttendanceTypes.AttendanceRecord {
    let key = buildKey(orgId, req.employeeId, req.date);
    let record : AttendanceTypes.AttendanceRecord = {
      employeeId = req.employeeId;
      orgId = orgId;
      date = req.date;
      status = req.status;
      markedAt = Time.now();
      markedBy = caller;
    };
    attendance.add(key, record);
    record;
  };

  public func getAttendance(
    attendance : AttendanceMap,
    orgId : Common.OrgId,
    employeeId : Common.UserId,
    date : Common.DateKey,
  ) : ?AttendanceTypes.AttendanceRecord {
    let key = buildKey(orgId, employeeId, date);
    attendance.get(key);
  };

  public func getMonthlyAttendance(
    attendance : AttendanceMap,
    orgId : Common.OrgId,
    employeeId : Common.UserId,
    year : Common.Year,
    month : Common.Month,
  ) : [AttendanceTypes.AttendanceRecord] {
    let result = List.empty<AttendanceTypes.AttendanceRecord>();
    for ((_, record) in attendance.entries()) {
      if (
        record.orgId == orgId and
        Principal.equal(record.employeeId, employeeId) and
        record.date.year == year and
        record.date.month == month
      ) {
        result.add(record);
      };
    };
    result.toArray();
  };

  public func computeMonthlySummary(
    attendance : AttendanceMap,
    orgId : Common.OrgId,
    employeeId : Common.UserId,
    year : Common.Year,
    month : Common.Month,
  ) : AttendanceTypes.MonthlyAttendanceSummary {
    let records = getMonthlyAttendance(attendance, orgId, employeeId, year, month);
    var daysPresent : Nat = 0;
    var daysAbsent : Nat = 0;
    for (rec in records.vals()) {
      switch (rec.status) {
        case (#present) { daysPresent += 1 };
        case (#absent) { daysAbsent += 1 };
      };
    };
    {
      employeeId = employeeId;
      year = year;
      month = month;
      daysPresent = daysPresent;
      daysAbsent = daysAbsent;
      totalMarked = daysPresent + daysAbsent;
    };
  };
}
