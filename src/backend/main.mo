import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import OrgMixin "mixins/org-api";
import EmployeeMixin "mixins/employee-api";
import AttendanceMixin "mixins/attendance-api";
import LeaveMixin "mixins/leave-api";
import PayrollMixin "mixins/payroll-api";
import OrgLib "lib/org";
import EmployeeLib "lib/employee";
import AttendanceLib "lib/attendance";
import LeaveLib "lib/leave";
import PayrollLib "lib/payroll";

actor {
  // --- Authorization ---
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // --- Shared counters ---
  let counters = { var nextOrgId : Nat = 1; var nextLeaveId : Nat = 1 };

  // --- Org state ---
  let orgs : OrgLib.OrgMap = Map.empty();
  let adminOrgIndex : OrgLib.PrincipalOrgMap = Map.empty();
  include OrgMixin(accessControlState, orgs, adminOrgIndex, counters);

  // --- Employee state ---
  let employees : EmployeeLib.EmployeeMap = Map.empty();
  let orgEmployeeIndex : EmployeeLib.OrgEmployeeIndex = Map.empty();
  include EmployeeMixin(accessControlState, orgs, adminOrgIndex, employees, orgEmployeeIndex);

  // --- Attendance state ---
  let attendance : AttendanceLib.AttendanceMap = Map.empty();
  include AttendanceMixin(accessControlState, adminOrgIndex, employees, orgEmployeeIndex, attendance);

  // --- Leave state ---
  let leaves : LeaveLib.LeaveMap = Map.empty();
  include LeaveMixin(accessControlState, adminOrgIndex, employees, orgEmployeeIndex, leaves, counters);

  // --- Payroll state ---
  let payroll : PayrollLib.PayrollMap = Map.empty();
  include PayrollMixin(accessControlState, adminOrgIndex, employees, orgEmployeeIndex, attendance, payroll);
}
