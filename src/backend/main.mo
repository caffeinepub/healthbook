import List "mo:core/List";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Hospital = {
    id : Nat;
    name : Text;
    city : Text;
    state : Text;
    address : Text;
    phone : Text;
    rating : Float;
    specialties : [Text];
    packages : [Nat];
  };

  type HealthPackage = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat;
    durationMinutes : Nat;
    category : Text;
  };

  type Booking = {
    id : Nat;
    userId : Principal;
    hospitalId : Nat;
    packageId : Nat;
    date : Text;
    timeSlot : Text;
    status : Text;
    createdAt : Int;
    patientName : Text;
    patientPhone : Text;
  };

  public type UserProfile = {
    name : Text;
  };

  let hospitals = Map.empty<Nat, Hospital>();

  let healthPackages = Map.empty<Nat, HealthPackage>();

  let bookings = Map.empty<Nat, Booking>();

  let userProfiles = Map.empty<Principal, UserProfile>();

  var bookingIdCounter = 1;

  let timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
  ];

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func initApp() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    // Seed hospitals
    let hospitalData = [
      {
        id = 1;
        name = "Apollo Hospitals";
        city = "Mumbai";
        state = "Maharashtra";
        address = "123 Apollo St, Mumbai";
        phone = "1234567890";
        rating = 4.5;
        specialties = ["Cardiology", "Neurology"];
        packages = [1, 2, 3];
      },
      {
        id = 2;
        name = "Fortis Healthcare";
        city = "Delhi";
        state = "Delhi";
        address = "456 Fortis Rd, Delhi";
        phone = "2345678901";
        rating = 4.3;
        specialties = ["Orthopedics", "Pediatrics"];
        packages = [1, 2, 4];
      },
      {
        id = 3;
        name = "Manipal Hospital";
        city = "Bangalore";
        state = "Karnataka";
        address = "789 Manipal Ave, Bangalore";
        phone = "3456789012";
        rating = 4.4;
        specialties = ["Gastroenterology", "Dermatology"];
        packages = [1, 2, 5];
      },
      {
        id = 4;
        name = "Apollo Children Hospital";
        city = "Chennai";
        state = "Tamil Nadu";
        address = "12 Apollo Children St, Chennai";
        phone = "4567890123";
        rating = 4.6;
        specialties = ["Pediatrics", "ENT"];
        packages = [1, 2, 3];
      },
      {
        id = 5;
        name = "Yashoda Hospital";
        city = "Hyderabad";
        state = "Telangana";
        address = "34 Yashoda Rd, Hyderabad";
        phone = "5678901234";
        rating = 4.2;
        specialties = ["Cardiology", "Urology"];
        packages = [1, 2, 4];
      },
      {
        id = 6;
        name = "AMRI Hospitals";
        city = "Kolkata";
        state = "West Bengal";
        address = "56 AMRI Ave, Kolkata";
        phone = "6789012345";
        rating = 4.3;
        specialties = ["Neurology", "Oncology"];
        packages = [1, 2, 5];
      },
      {
        id = 7;
        name = "Ruby Hall Clinic";
        city = "Pune";
        state = "Maharashtra";
        address = "78 Ruby Hall Rd, Pune";
        phone = "7890123456";
        rating = 4.4;
        specialties = ["Orthopedics", "Pediatrics"];
        packages = [1, 2, 3];
      },
      {
        id = 8;
        name = "CIMS Hospital";
        city = "Ahmedabad";
        state = "Gujarat";
        address = "90 CIMS St, Ahmedabad";
        phone = "8901234567";
        rating = 4.5;
        specialties = ["Cardiology", "Dermatology"];
        packages = [1, 2, 4];
      },
      {
        id = 9;
        name = "Eternal Hospital";
        city = "Jaipur";
        state = "Rajasthan";
        address = "23 Eternal Rd, Jaipur";
        phone = "9012345678";
        rating = 4.4;
        specialties = ["Gastroenterology", "ENT"];
        packages = [1, 2, 5];
      },
      {
        id = 10;
        name = "Sahara Hospital";
        city = "Lucknow";
        state = "Uttar Pradesh";
        address = "45 Sahara Ave, Lucknow";
        phone = "1239987654";
        rating = 4.3;
        specialties = ["Neurology", "Pediatrics"];
        packages = [1, 2, 3];
      },
      {
        id = 11;
        name = "Fortis Hospital";
        city = "Chandigarh";
        state = "Chandigarh";
        address = "67 Fortis Rd, Chandigarh";
        phone = "2345678910";
        rating = 4.6;
        specialties = ["Cardiology", "Oncology"];
        packages = [1, 2, 4];
      },
      {
        id = 12;
        name = "Aster Medcity";
        city = "Kochi";
        state = "Kerala";
        address = "89 Aster St, Kochi";
        phone = "3456789121";
        rating = 4.5;
        specialties = ["Gastroenterology", "Pediatrics"];
        packages = [1, 2, 5];
      },
      {
        id = 13;
        name = "Choithram Hospital";
        city = "Indore";
        state = "Madhya Pradesh";
        address = "10 Choithram Ave, Indore";
        phone = "4567812334";
        rating = 4.4;
        specialties = ["Cardiology", "Dermatology"];
        packages = [1, 2, 3];
      },
      {
        id = 14;
        name = "Care Hospitals";
        city = "Nagpur";
        state = "Maharashtra";
        address = "32 Care Rd, Nagpur";
        phone = "5678912344";
        rating = 4.3;
        specialties = ["Gastroenterology", "Pediatrics"];
        packages = [1, 2, 4];
      },
      {
        id = 15;
        name = "SevenHills Hospital";
        city = "Visakhapatnam";
        state = "Andhra Pradesh";
        address = "54 SevenHills St, Visakhapatnam";
        phone = "6789123454";
        rating = 4.5;
        specialties = ["Cardiology", "ENT"];
        packages = [1, 2, 5];
      },
      {
        id = 16;
        name = "Ruban Hospital";
        city = "Patna";
        state = "Bihar";
        address = "76 Ruban Rd, Patna";
        phone = "7891234543";
        rating = 4.6;
        specialties = ["Pediatrics", "Dermatology"];
        packages = [1, 2, 3];
      },
      {
        id = 17;
        name = "Kalinga Hospital";
        city = "Bhubaneswar";
        state = "Odisha";
        address = "98 Kalinga St, Bhubaneswar";
        phone = "8989876543";
        rating = 4.4;
        specialties = ["Cardiology", "Oncology"];
        packages = [1, 2, 4];
      },
      {
        id = 18;
        name = "Apollo Hospital";
        city = "Guwahati";
        state = "Assam";
        address = "12 Apollo Ave, Guwahati";
        phone = "1239876543";
        rating = 4.3;
        specialties = ["Neurology", "Pediatrics"];
        packages = [1, 2, 5];
      },
    ];

    for (hospital in hospitalData.values()) {
      hospitals.add(hospital.id, hospital);
    };

    // Seed health packages
    let packageData = [
      {
        id = 1;
        name = "Blood Test Basic";
        description = "Includes CBC, blood sugar, cholesterol.";
        price = 500;
        durationMinutes = 30;
        category = "Blood Test";
      },
      {
        id = 2;
        name = "Full Body Checkup";
        description = "Comprehensive health assessment including blood tests, ECG, X-ray.";
        price = 2000;
        durationMinutes = 120;
        category = "Full Body";
      },
      {
        id = 3;
        name = "ECG";
        description = "Electrocardiogram to check heart health.";
        price = 800;
        durationMinutes = 45;
        category = "Cardiology";
      },
      {
        id = 4;
        name = "Eye Test";
        description = "Vision testing and eye health assessment.";
        price = 600;
        durationMinutes = 40;
        category = "Ophthalmology";
      },
      {
        id = 5;
        name = "Dental Checkup";
        description = "Comprehensive dental examination.";
        price = 700;
        durationMinutes = 50;
        category = "Dental";
      },
      {
        id = 6;
        name = "X-Ray Chest";
        description = "Chest X-ray to check for respiratory issues.";
        price = 1000;
        durationMinutes = 60;
        category = "Radiology";
      },
    ];

    for (p in packageData.values()) {
      healthPackages.add(p.id, p);
    };
  };

  public query ({ caller }) func listHospitals(page : Nat, pageSize : Nat, city : ?Text, state : ?Text) : async [Hospital] {
    let filteredHospitals = hospitals.values().toArray().filter(
      func(hosp) {
        let cityMatch = switch (city) {
          case (null) { true };
          case (?c) { Text.equal(hosp.city, c) };
        };
        let stateMatch = switch (state) {
          case (null) { true };
          case (?s) { Text.equal(hosp.state, s) };
        };
        cityMatch and stateMatch;
      }
    );

    let start = page * pageSize;
    let end = if (start + pageSize > filteredHospitals.size()) {
      filteredHospitals.size();
    } else {
      start + pageSize;
    };

    if (start >= filteredHospitals.size()) {
      return [];
    };

    filteredHospitals.sliceToArray(start, end);
  };

  public query ({ caller }) func getHospital(id : Nat) : async Hospital {
    switch (hospitals.get(id)) {
      case (null) { Runtime.trap("Hospital not found") };
      case (?hospital) { hospital };
    };
  };

  public query ({ caller }) func getHealthPackages() : async [HealthPackage] {
    healthPackages.values().toArray();
  };

  public query ({ caller }) func getAvailableTimeSlots(hospitalId : Nat, date : Text) : async [Text] {
    if (not hospitals.containsKey(hospitalId)) {
      Runtime.trap("Hospital not found");
    };

    let bookedSlots = bookings.values().toArray().filter(
      func(b) { b.hospitalId == hospitalId and Text.equal(b.date, date) }
    ).map(func(b) { b.timeSlot });

    timeSlots.filter(
      func(slot) { not bookedSlots.any(func(booked) { Text.equal(booked, slot) }) }
    );
  };

  public shared ({ caller }) func createBooking(hospitalId : Nat, packageId : Nat, date : Text, timeSlot : Text, patientName : Text, patientPhone : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    if (not hospitals.containsKey(hospitalId)) {
      Runtime.trap("Hospital not found");
    };

    if (not healthPackages.containsKey(packageId)) {
      Runtime.trap("Health package not found");
    };

    if (not timeSlots.any(func(slot) { Text.equal(slot, timeSlot) })) {
      Runtime.trap("Invalid time slot");
    };

    let existing = bookings.values().toArray().filter(
      func(b) { b.hospitalId == hospitalId and Text.equal(b.date, date) and Text.equal(b.timeSlot, timeSlot) }
    );

    if (existing.size() > 0) {
      Runtime.trap("Time slot already booked");
    };

    let newBooking : Booking = {
      id = bookingIdCounter;
      userId = caller;
      hospitalId;
      packageId;
      date;
      timeSlot;
      status = "confirmed";
      createdAt = Time.now();
      patientName;
      patientPhone;
    };

    bookings.add(bookingIdCounter, newBooking);
    let bookingId = bookingIdCounter;
    bookingIdCounter += 1;
    bookingId;
  };

  public query ({ caller }) func getMyBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    bookings.values().toArray().filter(
      func(b) { b.userId == caller }
    );
  };

  public shared ({ caller }) func cancelBooking(bookingId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel bookings");
    };

    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) {
        if (not Principal.equal(caller, booking.userId)) {
          Runtime.trap("Unauthorized: Only the owner can cancel");
        };
        let updatedBooking = { booking with status = "cancelled" };
        bookings.add(bookingId, updatedBooking);
      };
    };
  };
};
