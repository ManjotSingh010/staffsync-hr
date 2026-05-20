import Debug "mo:core/Debug";
import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import EmployeeTypes "../types/employee";
import OrgLib "../lib/org";
import EmployeeLib "../lib/employee";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

mixin (
  accessControlState : AccessControl.AccessControlState,
  orgs : OrgLib.OrgMap,
  adminOrgIndex : OrgLib.PrincipalOrgMap,
  employees : EmployeeLib.EmployeeMap,
  orgEmployeeIndex : EmployeeLib.OrgEmployeeIndex,
) {
  /// Employee self-registration under an organization.
  public shared ({ caller }) func selfRegisterEmployee(req : EmployeeTypes.SelfRegisterRequest) : async EmployeeTypes.EmployeePublic {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: must be logged in");
    };
    // Verify the org exists
    switch (OrgLib.getOrgById(orgs, req.orgId)) {
      case null { Runtime.trap("Organization not found") };
      case (?_) {};
    };
    EmployeeLib.selfRegister(employees, orgEmployeeIndex, caller, req);
  };

  /// Admin: add a managed employee to their org.
  public shared ({ caller }) func addEmployee(req : EmployeeTypes.CreateEmployeeRequest) : async EmployeeTypes.EmployeePublic {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    EmployeeLib.addEmployee(employees, orgEmployeeIndex, caller, orgId, req);
  };

  /// Admin: update employee profile and daily rate.
  public shared ({ caller }) func updateEmployee(employeeId : Common.UserId, req : EmployeeTypes.UpdateEmployeeRequest) : async EmployeeTypes.EmployeePublic {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    EmployeeLib.updateEmployee(employees, caller, employeeId, orgId, req);
  };

  /// Admin: deactivate an employee.
  public shared ({ caller }) func deactivateEmployee(employeeId : Common.UserId) : async () {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    EmployeeLib.deactivateEmployee(employees, caller, employeeId, orgId);
  };

  /// Admin: list all employees in own org.
  public query ({ caller }) func listEmployees() : async [EmployeeTypes.EmployeePublic] {
    let orgId = switch (adminOrgIndex.get(caller)) {
      case null { Runtime.trap("Unauthorized: caller is not an org admin") };
      case (?id) { id };
    };
    EmployeeLib.listOrgEmployees(employees, orgEmployeeIndex, orgId);
  };

  /// Employee or admin: get a specific employee record.
  public query ({ caller }) func getEmployee(employeeId : Common.UserId) : async ?EmployeeTypes.EmployeePublic {
    // Admin can view any employee in their org; employee can view themselves
    let callerEmp = employees.get(caller);
    let callerOrgId = switch (adminOrgIndex.get(caller)) {
      case (?orgId) { ?orgId };
      case null {
        switch (callerEmp) {
          case (?emp) { ?emp.orgId };
          case null { null };
        };
      };
    };
    let targetEmp = employees.get(employeeId);
    switch (targetEmp, callerOrgId) {
      case (?emp, ?orgId) {
        if (emp.orgId == orgId or Principal.equal(caller, employeeId)) {
          ?EmployeeLib.toPublic(emp);
        } else {
          Runtime.trap("Unauthorized: cannot view this employee");
        };
      };
      case (_, _) { null };
    };
  };

  /// Employee: get own profile.
  public query ({ caller }) func getMyProfile() : async ?EmployeeTypes.EmployeePublic {
    EmployeeLib.getEmployee(employees, caller);
  };
}
