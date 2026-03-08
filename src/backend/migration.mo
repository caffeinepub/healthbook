import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Principal "mo:core/Principal";

module {
  type OldHospital = {
    id : Nat;
    name : Text;
    city : Text;
    state : Text;
    district : Text;
    address : Text;
    phone : Text;
    rating : Float;
    specialties : [Text];
    opFee : Nat;
  };

  type OldBooking = {
    id : Nat;
    userId : Principal;
    hospitalId : Nat;
    date : Text;
    timeSlot : Text;
    patientName : Text;
    patientPhone : Text;
    patientAddress : Text;
    reasonForVisit : Text;
    opFee : Nat;
    status : Text;
    createdAt : Int;
  };

  type OldUserProfile = {
    name : Text;
  };

  type OldActor = {
    hospitals : Map.Map<Nat, OldHospital>;
    bookings : Map.Map<Nat, OldBooking>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    bookingIdCounter : Nat;
  };

  type NewHospital = {
    id : Nat;
    name : Text;
    city : Text;
    state : Text;
    district : Text;
    address : Text;
    phone : Text;
    rating : Float;
    specialties : [Text];
    opFee : Nat;
    hospitalType : Text;
  };

  type NewBooking = {
    id : Nat;
    userId : Principal;
    hospitalId : Nat;
    date : Text;
    timeSlot : Text;
    patientName : Text;
    patientPhone : Text;
    patientAddress : Text;
    reasonForVisit : Text;
    opFee : Nat;
    status : Text;
    createdAt : Int;
  };

  type NewUserProfile = {
    name : Text;
  };

  type NewActor = {
    hospitals : Map.Map<Nat, NewHospital>;
    bookings : Map.Map<Nat, NewBooking>;
    userProfiles : Map.Map<Principal, NewUserProfile>;
    bookingIdCounter : Nat;
  };

  public func run(old : OldActor) : NewActor {
    let newHospitals = old.hospitals.map<Nat, OldHospital, NewHospital>(
      func(_id, oldHospital) {
        {
          oldHospital with
          hospitalType = "unknown";
        };
      }
    );

    { old with hospitals = newHospitals };
  };
};
