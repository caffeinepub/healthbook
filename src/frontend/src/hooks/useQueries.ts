import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Booking, Hospital } from "../backend.d";
import { useActor } from "./useActor";

export function useListHospitals(
  page: number,
  pageSize: number,
  city: string | null,
  state: string | null,
  district?: string | null,
  hospitalType?: string | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Hospital[]>({
    queryKey: [
      "hospitals",
      page,
      pageSize,
      city,
      state,
      district,
      hospitalType,
    ],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listHospitals(
        BigInt(page),
        BigInt(pageSize),
        city ?? null,
        state ?? null,
        district ?? null,
        hospitalType ?? null,
      );
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetHospital(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Hospital | null>({
    queryKey: ["hospital", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getHospital(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useGetMyBookings() {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["myBookings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyBookings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAvailableTimeSlots(
  hospitalId: bigint | null,
  date: string,
) {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["timeSlots", hospitalId?.toString(), date],
    queryFn: async () => {
      if (!actor || hospitalId === null || !date) return [];
      return actor.getAvailableTimeSlots(hospitalId, date);
    },
    enabled: !!actor && !isFetching && hospitalId !== null && !!date,
  });
}

export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      hospitalId,
      date,
      timeSlot,
      patientName,
      patientPhone,
      patientAddress,
      reasonForVisit,
    }: {
      hospitalId: bigint;
      date: string;
      timeSlot: string;
      patientName: string;
      patientPhone: string;
      patientAddress: string;
      reasonForVisit: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createBooking(
        hospitalId,
        date,
        timeSlot,
        patientName,
        patientPhone,
        patientAddress,
        reasonForVisit,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["myBookings"] });
    },
  });
}

export function useGetAllBookings() {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["allBookings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBookings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateHospital() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      name,
      address,
      phone,
      opFee,
    }: {
      id: bigint;
      name: string;
      address: string;
      phone: string;
      opFee: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateHospital(id, name, address, phone, opFee);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["hospitals"] });
      void queryClient.invalidateQueries({ queryKey: ["allBookings"] });
    },
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCancelBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.cancelBooking(bookingId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["myBookings"] });
    },
  });
}

export function useRegisterHospitalAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      username,
      password,
      hospitalName,
      city,
      state,
      district,
      address,
      phone,
      opFee,
      hospitalType,
      email,
    }: {
      username: string;
      password: string;
      hospitalName: string;
      city: string;
      state: string;
      district: string;
      address: string;
      phone: string;
      opFee: bigint;
      hospitalType: string;
      email: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerHospitalAdmin(
        username,
        password,
        hospitalName,
        city,
        state,
        district,
        address,
        phone,
        opFee,
        hospitalType,
        email,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["hospitals"] });
    },
  });
}

export function useHospitalAdminLogin() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      username,
      password,
    }: {
      username: string;
      password: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.hospitalAdminLogin(username, password);
    },
  });
}

export function useGetHospitalBookings(
  username: string,
  password: string,
  hospitalId: bigint | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["hospitalBookings", username, hospitalId?.toString()],
    queryFn: async () => {
      if (!actor || hospitalId === null) return [];
      return actor.getHospitalBookings(username, password, hospitalId);
    },
    enabled:
      !!actor && !isFetching && hospitalId !== null && !!username && !!password,
  });
}

export function useRequestOTP() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (contact: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.requestOTP(contact);
    },
  });
}

export function useRegisterPatient() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      name,
      contact,
      otpCode,
    }: {
      name: string;
      contact: string;
      otpCode: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerPatient(name, contact, otpCode);
    },
  });
}

export function useUpdateHospitalByAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      username,
      password,
      hospitalId,
      name,
      address,
      phone,
      opFee,
    }: {
      username: string;
      password: string;
      hospitalId: bigint;
      name: string;
      address: string;
      phone: string;
      opFee: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateHospitalByAdmin(
        username,
        password,
        hospitalId,
        name,
        address,
        phone,
        opFee,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["hospitals"] });
      void queryClient.invalidateQueries({ queryKey: ["hospitalBookings"] });
    },
  });
}
