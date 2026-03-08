import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Hospital {
    id: bigint;
    opFee: bigint;
    city: string;
    name: string;
    district: string;
    state: string;
    address: string;
    specialties: Array<string>;
    rating: number;
    hospitalType: string;
    phone: string;
}
export interface Booking {
    id: bigint;
    status: string;
    reasonForVisit: string;
    patientAddress: string;
    opFee: bigint;
    userId: Principal;
    date: string;
    createdAt: bigint;
    patientPhone: string;
    hospitalId: bigint;
    patientName: string;
    timeSlot: string;
}
export interface UserProfile {
    name: string;
}
export interface PatientRegistration {
    otpCode: string;
    verified: boolean;
    contact: string;
    name: string;
    createdAt: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancelBooking(bookingId: bigint): Promise<void>;
    createBooking(hospitalId: bigint, date: string, timeSlot: string, patientName: string, patientPhone: string, patientAddress: string, reasonForVisit: string): Promise<bigint>;
    getAllBookings(): Promise<Array<Booking>>;
    getAvailableTimeSlots(hospitalId: bigint, date: string): Promise<Array<string>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getHospital(id: bigint): Promise<Hospital>;
    getHospitalBookings(username: string, password: string, hospitalId: bigint): Promise<Array<Booking>>;
    getMyBookings(): Promise<Array<Booking>>;
    getPatientRegistration(contact: string): Promise<PatientRegistration | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    hospitalAdminLogin(username: string, password: string): Promise<bigint | null>;
    initApp(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    listHospitals(page: bigint, pageSize: bigint, city: string | null, state: string | null, district: string | null, hospitalType: string | null): Promise<Array<Hospital>>;
    registerHospitalAdmin(username: string, password: string, hospitalName: string, city: string, state: string, district: string, address: string, phone: string, opFee: bigint, hospitalType: string, email: string): Promise<bigint>;
    registerPatient(name: string, contact: string, otpCode: string): Promise<boolean>;
    requestOTP(contact: string): Promise<string>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateHospital(id: bigint, name: string, address: string, phone: string, opFee: bigint): Promise<void>;
    updateHospitalByAdmin(username: string, password: string, hospitalId: bigint, name: string, address: string, phone: string, opFee: bigint): Promise<void>;
    verifyOTP(contact: string, otp: string): Promise<boolean>;
}
