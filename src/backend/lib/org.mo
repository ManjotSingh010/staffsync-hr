import Debug "mo:core/Debug";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Common "../types/common";
import OrgTypes "../types/org";
import Runtime "mo:core/Runtime";

module {
  public type OrgMap = Map.Map<Common.OrgId, OrgTypes.Org>;
  public type PrincipalOrgMap = Map.Map<Common.UserId, Common.OrgId>;

  public func createOrg(
    orgs : OrgMap,
    adminOrgIndex : PrincipalOrgMap,
    state : { var nextOrgId : Nat },
    caller : Common.UserId,
    req : OrgTypes.CreateOrgRequest,
  ) : OrgTypes.OrgPublic {
    switch (adminOrgIndex.get(caller)) {
      case (?_) { Runtime.trap("Caller is already an admin of an organization") };
      case null {};
    };
    let orgId = state.nextOrgId;
    state.nextOrgId += 1;
    let org : OrgTypes.Org = {
      id = orgId;
      name = req.name;
      industry = req.industry;
      contactEmail = req.contactEmail;
      contactPhone = req.contactPhone;
      adminId = caller;
      var createdAt = Time.now();
    };
    orgs.add(orgId, org);
    adminOrgIndex.add(caller, orgId);
    toPublic(org);
  };

  public func getOrgByAdmin(
    orgs : OrgMap,
    adminOrgIndex : PrincipalOrgMap,
    caller : Common.UserId,
  ) : ?OrgTypes.OrgPublic {
    switch (adminOrgIndex.get(caller)) {
      case null { null };
      case (?orgId) {
        switch (orgs.get(orgId)) {
          case null { null };
          case (?org) { ?toPublic(org) };
        };
      };
    };
  };

  public func getOrgById(
    orgs : OrgMap,
    orgId : Common.OrgId,
  ) : ?OrgTypes.OrgPublic {
    switch (orgs.get(orgId)) {
      case null { null };
      case (?org) { ?toPublic(org) };
    };
  };

  public func isOrgAdmin(
    adminOrgIndex : PrincipalOrgMap,
    caller : Common.UserId,
    orgId : Common.OrgId,
  ) : Bool {
    switch (adminOrgIndex.get(caller)) {
      case (?id) { id == orgId };
      case null { false };
    };
  };

  public func toPublic(org : OrgTypes.Org) : OrgTypes.OrgPublic {
    {
      id = org.id;
      name = org.name;
      industry = org.industry;
      contactEmail = org.contactEmail;
      contactPhone = org.contactPhone;
      adminId = org.adminId;
      createdAt = org.createdAt;
    };
  };
}
