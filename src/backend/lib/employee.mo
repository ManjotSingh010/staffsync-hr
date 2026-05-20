import Debug "mo:core/Debug";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Common "../types/common";
import EmployeeTypes "../types/employee";
import Runtime "mo:core/Runtime";
import List "mo:core/List";

module {
  public type EmployeeMap = Map.Map<Common.UserId, EmployeeTypes.Employee>;
  public type OrgEmployeeIndex = Map.Map<Common.OrgId, Map.Map<Common.UserId, Bool>>;

  public func addEmployee(
    employees : EmployeeMap,
    orgEmployeeIndex : OrgEmployeeIndex,
    caller : Common.UserId,
    orgId : Common.OrgId,
    req : EmployeeTypes.CreateEmployeeRequest,
  ) : EmployeeTypes.EmployeePublic {
    if (employees.containsKey(caller)) {
      Runtime.trap("Principal is already registered as an employee");
    };
    let emp : EmployeeTypes.Employee = {
      id = caller;
      orgId = orgId;
      name = req.name;
      email = req.email;
      role = #employee;
      dailyRate = req.dailyRate;
      joiningDate = req.joiningDate;
      var isActive = true;
      var createdAt = Time.now();
    };
    employees.add(caller, emp);
    let orgSet = switch (orgEmployeeIndex.get(orgId)) {
      case (?s) { s };
      case null {
        let s : Map.Map<Common.UserId, Bool> = Map.empty();
        orgEmployeeIndex.add(orgId, s);
        s;
      };
    };
    orgSet.add(caller, true);
    toPublic(emp);
  };

  public func selfRegister(
    employees : EmployeeMap,
    orgEmployeeIndex : OrgEmployeeIndex,
    caller : Common.UserId,
    req : EmployeeTypes.SelfRegisterRequest,
  ) : EmployeeTypes.EmployeePublic {
    if (employees.containsKey(caller)) {
      Runtime.trap("Principal is already registered as an employee");
    };
    let emp : EmployeeTypes.Employee = {
      id = caller;
      orgId = req.orgId;
      name = req.name;
      email = req.email;
      role = #employee;
      dailyRate = 0;
      joiningDate = { year = 2024; month = 1; day = 1 };
      var isActive = true;
      var createdAt = Time.now();
    };
    employees.add(caller, emp);
    let orgSet = switch (orgEmployeeIndex.get(req.orgId)) {
      case (?s) { s };
      case null {
        let s : Map.Map<Common.UserId, Bool> = Map.empty();
        orgEmployeeIndex.add(req.orgId, s);
        s;
      };
    };
    orgSet.add(caller, true);
    toPublic(emp);
  };

  public func updateEmployee(
    employees : EmployeeMap,
    caller : Common.UserId,
    employeeId : Common.UserId,
    orgId : Common.OrgId,
    req : EmployeeTypes.UpdateEmployeeRequest,
  ) : EmployeeTypes.EmployeePublic {
    ignore caller;
    let emp = switch (employees.get(employeeId)) {
      case null { Runtime.trap("Employee not found") };
      case (?e) { e };
    };
    if (emp.orgId != orgId) {
      Runtime.trap("Employee does not belong to your organization");
    };
    let updated : EmployeeTypes.Employee = {
      id = emp.id;
      orgId = emp.orgId;
      name = req.name;
      email = req.email;
      role = emp.role;
      dailyRate = req.dailyRate;
      joiningDate = emp.joiningDate;
      var isActive = emp.isActive;
      var createdAt = emp.createdAt;
    };
    employees.add(employeeId, updated);
    toPublic(updated);
  };

  public func getEmployee(
    employees : EmployeeMap,
    employeeId : Common.UserId,
  ) : ?EmployeeTypes.EmployeePublic {
    switch (employees.get(employeeId)) {
      case null { null };
      case (?emp) { ?toPublic(emp) };
    };
  };

  public func listOrgEmployees(
    employees : EmployeeMap,
    orgEmployeeIndex : OrgEmployeeIndex,
    orgId : Common.OrgId,
  ) : [EmployeeTypes.EmployeePublic] {
    switch (orgEmployeeIndex.get(orgId)) {
      case null { [] };
      case (?orgSet) {
        let result = List.empty<EmployeeTypes.EmployeePublic>();
        for ((empId, _) in orgSet.entries()) {
          switch (employees.get(empId)) {
            case (?emp) { result.add(toPublic(emp)) };
            case null {};
          };
        };
        result.toArray();
      };
    };
  };

  public func getEmployeeOrgId(
    employees : EmployeeMap,
    employeeId : Common.UserId,
  ) : ?Common.OrgId {
    switch (employees.get(employeeId)) {
      case null { null };
      case (?emp) { ?emp.orgId };
    };
  };

  public func deactivateEmployee(
    employees : EmployeeMap,
    caller : Common.UserId,
    employeeId : Common.UserId,
    orgId : Common.OrgId,
  ) : () {
    ignore caller;
    let emp = switch (employees.get(employeeId)) {
      case null { Runtime.trap("Employee not found") };
      case (?e) { e };
    };
    if (emp.orgId != orgId) {
      Runtime.trap("Employee does not belong to your organization");
    };
    emp.isActive := false;
  };

  public func toPublic(emp : EmployeeTypes.Employee) : EmployeeTypes.EmployeePublic {
    {
      id = emp.id;
      orgId = emp.orgId;
      name = emp.name;
      email = emp.email;
      role = emp.role;
      dailyRate = emp.dailyRate;
      joiningDate = emp.joiningDate;
      isActive = emp.isActive;
      createdAt = emp.createdAt;
    };
  };
}
