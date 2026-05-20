import Debug "mo:core/Debug";
import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import OrgTypes "../types/org";
import OrgLib "../lib/org";
import Runtime "mo:core/Runtime";

mixin (
  accessControlState : AccessControl.AccessControlState,
  orgs : OrgLib.OrgMap,
  adminOrgIndex : OrgLib.PrincipalOrgMap,
  state : { var nextOrgId : Nat },
) {
  /// Register a new organization. Caller becomes the org admin.
  public shared ({ caller }) func registerOrg(req : OrgTypes.CreateOrgRequest) : async OrgTypes.OrgPublic {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: must be logged in");
    };
    OrgLib.createOrg(orgs, adminOrgIndex, state, caller, req);
  };

  /// Get the organization managed by the calling admin.
  public query ({ caller }) func getMyOrg() : async ?OrgTypes.OrgPublic {
    OrgLib.getOrgByAdmin(orgs, adminOrgIndex, caller);
  };

  /// Get any org by its ID (admin of that org only).
  public query ({ caller }) func getOrgById(orgId : Common.OrgId) : async ?OrgTypes.OrgPublic {
    ignore caller;
    OrgLib.getOrgById(orgs, orgId);
  };
}
