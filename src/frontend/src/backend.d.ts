import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Booking {
    id: bigint;
    status: string;
    userId: Principal;
    date: string;
    createdAt: bigint;
    patientPhone: string;
    hospitalId: bigint;
    patientName: string;
    timeSlot: string;
    packageId: bigint;
}
export interface HealthPackage {
    id: bigint;
    name: string;
    description: string;
    durationMinutes: bigint;
    category: string;
    price: bigint;
}
export interface UserProfile {
    name: string;
}
export interface Hospital {
    id: bigint;
    packages: Array<bigint>;
    city: string;
    name: string;
    state: string;
    address: string;
    specialties: Array<string>;
    rating: number;
    phone: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancelBooking(bookingId: bigint): Promise<void>;
    createBooking(hospitalId: bigint, packageId: bigint, date: string, timeSlot: string, patientName: string, patientPhone: string): Promise<bigint>;
    getAvailableTimeSlots(hospitalId: bigint, date: string): Promise<Array<string>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getHealthPackages(): Promise<Array<HealthPackage>>;
    getHospital(id: bigint): Promise<Hospital>;
    getMyBookings(): Promise<Array<Booking>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initApp(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    listHospitals(page: bigint, pageSize: bigint, city: string | null, state: string | null): Promise<Array<Hospital>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
