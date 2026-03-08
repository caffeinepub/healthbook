import List "mo:core/List";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Iter "mo:core/Iter";
import Debug "mo:core/Debug";
import Float "mo:core/Float";



actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type Hospital = {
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

  type HospitalAdmin = {
    id : Nat;
    username : Text;
    passwordHash : Text;
    hospitalId : Nat;
    email : Text;
  };

  public type Booking = {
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

  public type UserProfile = {
    name : Text;
  };

  public type PatientRegistration = {
    contact : Text;
    name : Text;
    otpCode : Text;
    verified : Bool;
    createdAt : Int;
  };

  let hospitals = Map.empty<Nat, Hospital>();
  let hospitalAdmins = Map.empty<Nat, HospitalAdmin>();
  let bookings = Map.empty<Nat, Booking>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let otpCodes = Map.empty<Text, Text>();
  let patientRegistrations = Map.empty<Text, PatientRegistration>();

  var hospitalIdCounter = 1;
  var adminIdCounter = 1;
  var bookingIdCounter = 1;

  let timeSlots = [
    "09:00 AM",
    "09:30 AM",
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "12:00 PM",
    "12:30 PM",
    "02:00 PM",
    "02:30 PM",
    "03:00 PM",
    "03:30 PM",
    "04:00 PM",
    "04:30 PM",
    "05:00 PM",
  ];

  public shared ({ caller }) func registerHospitalAdmin(
    username : Text,
    password : Text,
    hospitalName : Text,
    city : Text,
    state : Text,
    district : Text,
    address : Text,
    phone : Text,
    opFee : Nat,
    hospitalType : Text,
    email : Text,
  ) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only platform admins can register hospitals");
    };

    let newHospital : Hospital = {
      id = hospitalIdCounter;
      name = hospitalName;
      city;
      state;
      district;
      address;
      phone;
      rating = 0.0;
      specialties = [];
      opFee;
      hospitalType;
    };

    let newAdmin : HospitalAdmin = {
      id = adminIdCounter;
      username;
      passwordHash = password;
      hospitalId = hospitalIdCounter;
      email;
    };

    hospitals.add(hospitalIdCounter, newHospital);
    hospitalAdmins.add(adminIdCounter, newAdmin);

    let hospitalId = hospitalIdCounter;
    hospitalIdCounter += 1;
    adminIdCounter += 1;
    hospitalId;
  };

  public query ({ caller }) func hospitalAdminLogin(username : Text, password : Text) : async ?Nat {
    let admins = hospitalAdmins.toArray();
    Debug.print("Admin count: " # debug_show (admins.size()));

    var foundHospitalId : ?Nat = null;
    for ((_, admin) in admins.values()) {
      if (admin.username == username and admin.passwordHash == password) {
        switch (foundHospitalId) {
          case (null) {
            Debug.print("Username and password matched: " # admin.username);
            foundHospitalId := ?admin.hospitalId;
          };
          case (_) {};
        };
      };
    };
    switch (foundHospitalId) {
      case (?hospitalId) { Debug.print("Hospital ID found: " # debug_show (hospitalId)) };
      case (null) { Debug.print("No hospital ID found for username: " # username) };
    };
    foundHospitalId;
  };

  public query ({ caller }) func getHospitalBookings(username : Text, password : Text, hospitalId : Nat) : async [Booking] {
    let admins = hospitalAdmins.toArray();
    var loginSuccessful = false;
    for ((_, admin) in admins.values()) {
      if (Text.equal(admin.username, username) and Text.equal(admin.passwordHash, password) and admin.hospitalId == hospitalId) {
        loginSuccessful := true;
      };
    };

    if (not loginSuccessful) {
      Runtime.trap("Invalid credentials");
    };

    bookings.values().toArray().filter(
      func(b) { b.hospitalId == hospitalId }
    );
  };

  public shared ({ caller }) func updateHospitalByAdmin(
    username : Text,
    password : Text,
    hospitalId : Nat,
    name : Text,
    address : Text,
    phone : Text,
    opFee : Nat,
  ) : async () {
    let admins = hospitalAdmins.toArray();
    var loginSuccessful = false;
    for ((_, admin) in admins.values()) {
      if (Text.equal(admin.username, username) and Text.equal(admin.passwordHash, password) and admin.hospitalId == hospitalId) {
        loginSuccessful := true;
      };
    };

    if (not loginSuccessful) {
      Runtime.trap("Invalid credentials");
    };

    switch (hospitals.get(hospitalId)) {
      case (null) { Runtime.trap("Hospital not found") };
      case (?hospital) {
        let updatedHospital = { hospital with name; address; phone; opFee };
        hospitals.add(hospitalId, updatedHospital);
      };
    };
  };

  public query ({ caller }) func listHospitals(
    page : Nat,
    pageSize : Nat,
    city : ?Text,
    state : ?Text,
    district : ?Text,
    hospitalType : ?Text,
  ) : async [Hospital] {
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
        let districtMatch = switch (district) {
          case (null) { true };
          case (?d) { Text.equal(hosp.district, d) };
        };
        let typeMatch = switch (hospitalType) {
          case (null) { true };
          case (?t) { Text.equal(hosp.hospitalType, t) };
        };
        cityMatch and stateMatch and districtMatch and typeMatch;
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

  public shared ({ caller }) func createBooking(
    hospitalId : Nat,
    date : Text,
    timeSlot : Text,
    patientName : Text,
    patientPhone : Text,
    patientAddress : Text,
    reasonForVisit : Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    let hospital = switch (hospitals.get(hospitalId)) {
      case (null) { Runtime.trap("Hospital not found") };
      case (?hosp) { hosp };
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
      date;
      timeSlot;
      patientName;
      patientPhone;
      patientAddress;
      reasonForVisit;
      opFee = hospital.opFee;
      status = "confirmed";
      createdAt = Time.now();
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

  public shared ({ caller }) func updateHospital(id : Nat, name : Text, address : Text, phone : Text, opFee : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (hospitals.get(id)) {
      case (null) { Runtime.trap("Hospital not found") };
      case (?hospital) {
        let updatedHospital = { hospital with name; address; phone; opFee };
        hospitals.add(id, updatedHospital);
      };
    };
  };

  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    bookings.values().toArray();
  };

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

  public shared ({ caller }) func requestOTP(contact : Text) : async Text {
    // No authorization check - accessible to guests for registration
    let timeValue = Int.abs(Time.now()) % 1000000;
    let otp = timeValue.toText();
    let paddingNeeded = 6 - otp.size();
    let padding : Text = if (paddingNeeded > 0) {
      Array.tabulate(paddingNeeded, func(_) { '_' }).toText();
    } else { "" };
    let paddedOtp = padding # otp;

    otpCodes.add(contact, paddedOtp);
    paddedOtp;
  };

  public shared ({ caller }) func verifyOTP(contact : Text, otp : Text) : async Bool {
    // No authorization check - accessible to guests for registration
    switch (otpCodes.get(contact)) {
      case (?storedOtp) {
        Debug.print("Verifying OTP: stored=" # storedOtp # ", provided=" # otp);
        if (Text.equal(storedOtp, otp)) {
          otpCodes.remove(contact);
          Debug.print("OTP verification successful for contact " # contact);
          true;
        } else {
          Debug.print("OTP verification failed for contact " # contact);
          false;
        };
      };
      case (null) {
        Debug.print("No OTP found for contact " # contact);
        false;
      };
    };
  };

  public shared ({ caller }) func registerPatient(name : Text, contact : Text, otpCode : Text) : async Bool {
    // No authorization check - accessible to guests for registration
    // However, this function will create a user profile for the caller
    switch (otpCodes.get(contact)) {
      case (?storedOtp) {
        Debug.print("Verifying OTP: stored=" # storedOtp # ", provided=" # otpCode);
        if (storedOtp == otpCode) {
          let newRegistration : PatientRegistration = {
            contact;
            name;
            otpCode;
            verified = true;
            createdAt = Time.now();
          };
          patientRegistrations.add(contact, newRegistration);
          otpCodes.remove(contact);

          let userProfile : UserProfile = { name };
          userProfiles.add(caller, userProfile);

          Debug.print("Registration successful for " # contact);
          true;
        } else {
          Debug.print("OTP did not match for contact " # contact);
          false;
        };
      };
      case (null) {
        Debug.print("No OTP found for contact " # contact);
        false;
      };
    };
  };

  public query ({ caller }) func getPatientRegistration(contact : Text) : async ?PatientRegistration {
    // Authorization: Users can only view their own registration, admins can view any
    // We need to check if the caller owns this registration
    switch (patientRegistrations.get(contact)) {
      case (null) { null };
      case (?registration) {
        // Check if caller is admin
        if (AccessControl.isAdmin(accessControlState, caller)) {
          return ?registration;
        };

        // Check if caller is a user and owns this registration
        if (AccessControl.hasPermission(accessControlState, caller, #user)) {
          // Verify the caller's profile matches this registration
          switch (userProfiles.get(caller)) {
            case (?profile) {
              if (Text.equal(profile.name, registration.name)) {
                return ?registration;
              };
            };
            case (null) {};
          };
        };

        Runtime.trap("Unauthorized: Can only view your own registration");
      };
    };
  };

  public shared ({ caller }) func initApp() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    let hospitalData = [
      {
        id = 1;
        name = "Apollo Hospitals";
        city = "Mumbai";
        state = "Maharashtra";
        district = "Mumbai";
        address = "123 Apollo St, Mumbai";
        phone = "1234567890";
        rating = 4.5;
        specialties = ["Cardiology", "Neurology"];
        opFee = 500;
        hospitalType = "private";
      },
      {
        id = 2;
        name = "Fortis Healthcare";
        city = "Delhi";
        state = "Delhi";
        district = "New Delhi";
        address = "456 Fortis Rd, Delhi";
        phone = "2345678901";
        rating = 4.3;
        specialties = ["Orthopedics", "Pediatrics"];
        opFee = 600;
        hospitalType = "private";
      },
      {
        id = 3;
        name = "Manipal Hospital";
        city = "Bangalore";
        state = "Karnataka";
        district = "Bangalore Urban";
        address = "789 Manipal Ave, Bangalore";
        phone = "3456789012";
        rating = 4.4;
        specialties = ["Gastroenterology", "Dermatology"];
        opFee = 450;
        hospitalType = "private";
      },
      {
        id = 4;
        name = "Apollo Children Hospital";
        city = "Chennai";
        state = "Tamil Nadu";
        district = "Chennai";
        address = "12 Apollo Children St, Chennai";
        phone = "4567890123";
        rating = 4.6;
        specialties = ["Pediatrics", "ENT"];
        opFee = 550;
        hospitalType = "private";
      },
      {
        id = 5;
        name = "Yashoda Hospital";
        city = "Hyderabad";
        state = "Telangana";
        district = "Hyderabad";
        address = "34 Yashoda Rd, Hyderabad";
        phone = "5678901234";
        rating = 4.2;
        specialties = ["Cardiology", "Urology"];
        opFee = 500;
        hospitalType = "private";
      },
      {
        id = 6;
        name = "AMRI Hospitals";
        city = "Kolkata";
        state = "West Bengal";
        district = "Kolkata";
        address = "56 AMRI Ave, Kolkata";
        phone = "6789012345";
        rating = 4.3;
        specialties = ["Neurology", "Oncology"];
        opFee = 650;
        hospitalType = "private";
      },
      {
        id = 7;
        name = "Ruby Hall Clinic";
        city = "Pune";
        state = "Maharashtra";
        district = "Pune";
        address = "78 Ruby Hall Rd, Pune";
        phone = "7890123456";
        rating = 4.4;
        specialties = ["Orthopedics", "Pediatrics"];
        opFee = 700;
        hospitalType = "private";
      },
      {
        id = 8;
        name = "CIMS Hospital";
        city = "Ahmedabad";
        state = "Gujarat";
        district = "Ahmedabad";
        address = "90 CIMS St, Ahmedabad";
        phone = "8901234567";
        rating = 4.5;
        specialties = ["Cardiology", "Dermatology"];
        opFee = 400;
        hospitalType = "private";
      },
      {
        id = 9;
        name = "Eternal Hospital";
        city = "Jaipur";
        state = "Rajasthan";
        district = "Jaipur";
        address = "23 Eternal Rd, Jaipur";
        phone = "9012345678";
        rating = 4.4;
        specialties = ["Gastroenterology", "ENT"];
        opFee = 350;
        hospitalType = "private";
      },
      {
        id = 10;
        name = "Sahara Hospital";
        city = "Lucknow";
        state = "Uttar Pradesh";
        district = "Lucknow";
        address = "45 Sahara Ave, Lucknow";
        phone = "1239987654";
        rating = 4.3;
        specialties = ["Neurology", "Pediatrics"];
        opFee = 250;
        hospitalType = "private";
      },
      {
        id = 11;
        name = "Fortis Hospital";
        city = "Chandigarh";
        state = "Chandigarh";
        district = "Chandigarh";
        address = "67 Fortis Rd, Chandigarh";
        phone = "2345678910";
        rating = 4.6;
        specialties = ["Cardiology", "Oncology"];
        opFee = 450;
        hospitalType = "private";
      },
      {
        id = 12;
        name = "Aster Medcity";
        city = "Kochi";
        state = "Kerala";
        district = "Ernakulam";
        address = "89 Aster St, Kochi";
        phone = "3456789121";
        rating = 4.5;
        specialties = ["Gastroenterology", "Pediatrics"];
        opFee = 550;
        hospitalType = "private";
      },
      {
        id = 13;
        name = "Choithram Hospital";
        city = "Indore";
        state = "Madhya Pradesh";
        district = "Indore";
        address = "10 Choithram Ave, Indore";
        phone = "4567812334";
        rating = 4.4;
        specialties = ["Cardiology", "Dermatology"];
        opFee = 300;
        hospitalType = "private";
      },
      {
        id = 14;
        name = "Care Hospitals";
        city = "Nagpur";
        state = "Maharashtra";
        district = "Nagpur";
        address = "32 Care Rd, Nagpur";
        phone = "5678912344";
        rating = 4.3;
        specialties = ["Gastroenterology", "Pediatrics"];
        opFee = 400;
        hospitalType = "private";
      },
      {
        id = 15;
        name = "SevenHills Hospital";
        city = "Visakhapatnam";
        state = "Andhra Pradesh";
        district = "Visakhapatnam";
        address = "54 SevenHills St, Visakhapatnam";
        phone = "6789123454";
        rating = 4.5;
        specialties = ["Cardiology", "ENT"];
        opFee = 200;
        hospitalType = "private";
      },
      {
        id = 16;
        name = "Ruban Hospital";
        city = "Patna";
        state = "Bihar";
        district = "Patna";
        address = "76 Ruban Rd, Patna";
        phone = "7891234543";
        rating = 4.6;
        specialties = ["Pediatrics", "Dermatology"];
        opFee = 350;
        hospitalType = "private";
      },
      {
        id = 17;
        name = "Kalinga Hospital";
        city = "Bhubaneswar";
        state = "Odisha";
        district = "Khurda";
        address = "98 Kalinga St, Bhubaneswar";
        phone = "8989876543";
        rating = 4.4;
        specialties = ["Cardiology", "Oncology"];
        opFee = 600;
        hospitalType = "private";
      },
      {
        id = 18;
        name = "Apollo Hospital";
        city = "Guwahati";
        state = "Assam";
        district = "Kamrup";
        address = "12 Apollo Ave, Guwahati";
        phone = "1239876543";
        rating = 4.3;
        specialties = ["Neurology", "Pediatrics"];
        opFee = 800;
        hospitalType = "private";
      },
      {
        id = 19;
        name = "KIMS Hospital";
        city = "Hyderabad";
        state = "Telangana";
        district = "Hyderabad";
        address = "34 KIMS Rd, Hyderabad";
        phone = "5678901234";
        rating = 4.7;
        specialties = ["Orthopedics", "Urology"];
        opFee = 780;
        hospitalType = "private";
      },
      {
        id = 20;
        name = "Columbia Asia Hospital";
        city = "Bangalore";
        state = "Karnataka";
        district = "Bangalore Urban";
        address = "89 Columbia St, Bangalore";
        phone = "4123456781";
        rating = 4.3;
        specialties = ["Cardiology", "ENT"];
        opFee = 540;
        hospitalType = "private";
      },
      {
        id = 21;
        name = "AIIMS Delhi";
        city = "Delhi";
        state = "Delhi";
        district = "New Delhi";
        address = "AIIMS Campus G Road, New Delhi";
        phone = "7890123432";
        rating = 4.7;
        specialties = ["Cardiology", "Neurology", "Orthopedics", "Pediatrics"];
        opFee = 100;
        hospitalType = "government";
      },
      {
        id = 22;
        name = "Government General Hospital";
        city = "Chennai";
        state = "Tamil Nadu";
        district = "Chennai";
        address = "GH Road, Chennai";
        phone = "5678903212";
        rating = 4.2;
        specialties = ["Orthopedics", "Pediatrics", "ENT"];
        opFee = 80;
        hospitalType = "government";
      },
      {
        id = 23;
        name = "District Hospital";
        city = "Jaipur";
        state = "Rajasthan";
        district = "Jaipur";
        address = "District Hospital St, Jaipur";
        phone = "1234567889";
        rating = 3.8;
        specialties = ["Cardiology", "Dermatology", "ENT"];
        opFee = 50;
        hospitalType = "government";
      },
      {
        id = 24;
        name = "Civil Hospital";
        city = "Mumbai";
        state = "Maharashtra";
        district = "Mumbai";
        address = "Civil Hospital St, Mumbai";
        phone = "2345678998";
        rating = 4.0;
        specialties = ["Gastroenterology", "Pediatrics"];
        opFee = 60;
        hospitalType = "government";
      },
      {
        id = 25;
        name = "AIIMS Mumbai";
        city = "Mumbai";
        state = "Maharashtra";
        district = "Mumbai";
        address = "AIIMS St, Mumbai";
        phone = "3456789007";
        rating = 4.5;
        specialties = ["Cardiology", "Neurology", "Orthopedics", "Pediatrics"];
        opFee = 120;
        hospitalType = "government";
      },
      {
        id = 26;
        name = "Primary Health Centre";
        city = "Nagpur";
        state = "Maharashtra";
        district = "Nagpur";
        address = "PHC St, Nagpur";
        phone = "4567890006";
        rating = 3.5;
        specialties = ["General Medicine"];
        opFee = 30;
        hospitalType = "government";
      },
      {
        id = 27;
        name = "General Hospital";
        city = "Pune";
        state = "Maharashtra";
        district = "Pune";
        address = "General Hospital Road, Pune";
        phone = "5678900019";
        rating = 3.7;
        specialties = ["Cardiology", "ENT"];
        opFee = 40;
        hospitalType = "government";
      },
      {
        id = 28;
        name = "District Hospital";
        city = "Jaipur";
        state = "Rajasthan";
        district = "Jaipur";
        address = "District Hospital St, Jaipur";
        phone = "6789000128";
        rating = 3.9;
        specialties = ["Gastroenterology", "Pediatrics", "Dermatology"];
        opFee = 55;
        hospitalType = "government";
      },
      {
        id = 29;
        name = "Primary Health Centre";
        city = "Bangalore";
        state = "Karnataka";
        district = "Bangalore Urban";
        address = "PHC St, Bangalore";
        phone = "7890001235";
        rating = 3.6;
        specialties = ["General Medicine"];
        opFee = 35;
        hospitalType = "government";
      },
      {
        id = 30;
        name = "Government Medical College Hospital";
        city = "Lucknow";
        state = "Uttar Pradesh";
        district = "Lucknow";
        address = "GMCH Rd, Lucknow";
        phone = "9000000005";
        rating = 3.7;
        specialties = ["Cardiology", "Nephrology", "Pediatrics"];
        opFee = 55;
        hospitalType = "government";
      },
    ];

    for (hospital in hospitalData.values()) {
      hospitals.add(hospital.id, hospital);
    };
  };
};
