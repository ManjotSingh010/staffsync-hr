import Principal "mo:core/Principal";

module {
  public type UserId = Principal;
  public type OrgId = Nat;
  public type Timestamp = Int;
  public type Year = Nat;
  public type Month = Nat; // 1-12
  public type Day = Nat;   // 1-31

  public type DateKey = {
    year : Year;
    month : Month;
    day : Day;
  };

  public type MonthKey = {
    year : Year;
    month : Month;
  };
}
