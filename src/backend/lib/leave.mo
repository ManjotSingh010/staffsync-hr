import Debug "mo:core/Debug";
import Map "mo:core/Map";
import Common "../types/common";
import LeaveTypes "../types/leave";
import Time "mo:core/Time";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

module {
  // Key: leave id
  public type LeaveMap = Map.Map<Nat, LeaveTypes.LeaveRecord>;

  public func recordLeave(
    leaves : LeaveMap,
    state : { var nextLeaveId : Nat },
    caller : Common.UserId,
    orgId : Common.OrgId,
    req : LeaveTypes.CreateLeaveRequest,
  ) : LeaveTypes.LeaveRecord {
    let id = state.nextLeaveId;
    state.nextLeaveId += 1;
    let record : LeaveTypes.LeaveRecord = {
      id = id;
      employeeId = req.employeeId;
      orgId = orgId;
      startDate = req.startDate;
      endDate = req.endDate;
      leaveType = req.leaveType;
      reason = req.reason;
      recordedBy = caller;
      recordedAt = Time.now();
    };
    leaves.add(id, record);
    record;
  };

  public func deleteLeave(
    leaves : LeaveMap,
    caller : Common.UserId,
    leaveId : Nat,
    orgId : Common.OrgId,
  ) : () {
    ignore caller;
    switch (leaves.get(leaveId)) {
      case null { Runtime.trap("Leave record not found") };
      case (?record) {
        if (record.orgId != orgId) {
          Runtime.trap("Leave record does not belong to your organization");
        };
        leaves.remove(leaveId);
      };
    };
  };

  public func getEmployeeLeaves(
    leaves : LeaveMap,
    orgId : Common.OrgId,
    employeeId : Common.UserId,
  ) : [LeaveTypes.LeaveRecord] {
    let result = List.empty<LeaveTypes.LeaveRecord>();
    for ((_, record) in leaves.entries()) {
      if (record.orgId == orgId and Principal.equal(record.employeeId, employeeId)) {
        result.add(record);
      };
    };
    result.toArray();
  };

  public func getEmployeeLeavesForMonth(
    leaves : LeaveMap,
    orgId : Common.OrgId,
    employeeId : Common.UserId,
    year : Common.Year,
    month : Common.Month,
  ) : [LeaveTypes.LeaveRecord] {
    let result = List.empty<LeaveTypes.LeaveRecord>();
    for ((_, record) in leaves.entries()) {
      if (
        record.orgId == orgId and
        Principal.equal(record.employeeId, employeeId) and
        (
          (record.startDate.year == year and record.startDate.month == month) or
          (record.endDate.year == year and record.endDate.month == month)
        )
      ) {
        result.add(record);
      };
    };
    result.toArray();
  };

  public func getOrgLeaves(
    leaves : LeaveMap,
    orgId : Common.OrgId,
  ) : [LeaveTypes.LeaveRecord] {
    let result = List.empty<LeaveTypes.LeaveRecord>();
    for ((_, record) in leaves.entries()) {
      if (record.orgId == orgId) {
        result.add(record);
      };
    };
    result.toArray();
  };
}
