import Common "common";

module {
  public type LeaveType = {
    #sick;
    #casual;
    #annual;
    #unpaid;
  };

  public type LeaveRecord = {
    id : Nat;
    employeeId : Common.UserId;
    orgId : Common.OrgId;
    startDate : Common.DateKey;
    endDate : Common.DateKey;
    leaveType : LeaveType;
    reason : ?Text;
    recordedBy : Common.UserId;
    recordedAt : Common.Timestamp;
  };

  public type CreateLeaveRequest = {
    employeeId : Common.UserId;
    startDate : Common.DateKey;
    endDate : Common.DateKey;
    leaveType : LeaveType;
    reason : ?Text;
  };
}
