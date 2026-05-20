import Common "common";

module {
  public type OrgId = Common.OrgId;

  public type Industry = {
    #technology;
    #manufacturing;
    #retail;
    #healthcare;
    #education;
    #finance;
    #other : Text;
  };

  public type Org = {
    id : OrgId;
    name : Text;
    industry : Industry;
    contactEmail : Text;
    contactPhone : Text;
    adminId : Common.UserId;
    var createdAt : Common.Timestamp;
  };

  public type OrgPublic = {
    id : OrgId;
    name : Text;
    industry : Industry;
    contactEmail : Text;
    contactPhone : Text;
    adminId : Common.UserId;
    createdAt : Common.Timestamp;
  };

  public type CreateOrgRequest = {
    name : Text;
    industry : Industry;
    contactEmail : Text;
    contactPhone : Text;
  };
}
