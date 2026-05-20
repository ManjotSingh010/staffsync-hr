import Common "common";

module {
  public type EmployeeId = Common.UserId;

  public type EmployeeRole = {
    #admin;
    #employee;
  };

  public type Employee = {
    id : EmployeeId;
    orgId : Common.OrgId;
    name : Text;
    email : Text;
    role : EmployeeRole;
    dailyRate : Nat;
    joiningDate : Common.DateKey;
    var isActive : Bool;
    var createdAt : Common.Timestamp;
  };

  public type EmployeePublic = {
    id : EmployeeId;
    orgId : Common.OrgId;
    name : Text;
    email : Text;
    role : EmployeeRole;
    dailyRate : Nat;
    joiningDate : Common.DateKey;
    isActive : Bool;
    createdAt : Common.Timestamp;
  };

  public type CreateEmployeeRequest = {
    name : Text;
    email : Text;
    dailyRate : Nat;
    joiningDate : Common.DateKey;
  };

  public type UpdateEmployeeRequest = {
    name : Text;
    email : Text;
    dailyRate : Nat;
  };

  public type SelfRegisterRequest = {
    orgId : Common.OrgId;
    name : Text;
    email : Text;
  };
}
