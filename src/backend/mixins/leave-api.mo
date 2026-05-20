import Debug "mo:core/Debug";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import LeaveTypes "../types/leave";
import OrgLib "../lib/org";
import EmployeeLib "../lib/employee";
import LeaveLib "../lib/leave";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import List "mo:core/List";

mixin (
  accessControlState : AccessControl.AccessControlState,
  adminOrgIndex : OrgLib.PrincipalOrgMap,
  employees : EmployeeLib.EmployeeMap,
  orgEmployeeIndex : EmployeeLib.OrgEmployeeIndex,
  leaves : LeaveLib.LeaveMap,
  leaveState : { var nextLeaveId : Nat },
) {
  /// Admin: record a leave for an employee.
  public shared ({ caller }) func recordLeave(req : LeaveTypes.CreateLeaveRequest) : async LeaveTypes.LeaveRecord {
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
    LeaveLib.recordLeave(leaves, leaveState, caller, orgId, req);
  };

  /// Admin: delete a leave record.
  public shared ({ caller }) func deleteLeave(leaveId : Nat) : async () {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    LeaveLib.deleteLeave(leaves, caller, leaveId, orgId);
  };

  /// Admin: list all leaves for an employee.
  public query ({ caller }) func getEmployeeLeaves(employeeId : Common.UserId) : async [LeaveTypes.LeaveRecord] {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    LeaveLib.getEmployeeLeaves(leaves, orgId, employeeId);
  };

  /// Admin: list all leaves across the org for a month.
  public query ({ caller }) func getOrgLeavesForMonth(
    year : Common.Year,
    month : Common.Month,
  ) : async [LeaveTypes.LeaveRecord] {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    let allOrgLeaves = LeaveLib.getOrgLeaves(leaves, orgId);
    let result = List.empty<LeaveTypes.LeaveRecord>();
    for (record in allOrgLeaves.values()) {
      if (
        (record.startDate.year == year and record.startDate.month == month) or
        (record.endDate.year == year and record.endDate.month == month)
      ) {
        result.add(record);
      };
    };
    result.toArray();
  };

  /// Employee: view own leaves.
  public query ({ caller }) func getMyLeaves() : async [LeaveTypes.LeaveRecord] {
    let orgId = switch (employees.get(caller)) {
      case null { Runtime.trap("Employee not found") };
      case (?emp) { emp.orgId };
    };
    LeaveLib.getEmployeeLeaves(leaves, orgId, caller);
  };
}
