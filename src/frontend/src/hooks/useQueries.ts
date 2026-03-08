import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Booking, HealthPackage, Hospital } from "../backend.d";
import { useActor } from "./useActor";

export function useListHospitals(
  page: number,
  pageSize: number,
  city: string | null,
  state: string | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Hospital[]>({
    queryKey: ["hospitals", page, pageSize, city, state],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listHospitals(
        BigInt(page),
        BigInt(pageSize),
        city ?? null,
        state ?? null,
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

export function useGetHealthPackages() {
  const { actor, isFetching } = useActor();
  return useQuery<HealthPackage[]>({
    queryKey: ["healthPackages"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHealthPackages();
    },
    enabled: !!actor && !isFetching,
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
      packageId,
      date,
      timeSlot,
      patientName,
      patientPhone,
    }: {
      hospitalId: bigint;
      packageId: bigint;
      date: string;
      timeSlot: string;
      patientName: string;
      patientPhone: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createBooking(
        hospitalId,
        packageId,
        date,
        timeSlot,
        patientName,
        patientPhone,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["myBookings"] });
    },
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
