import { api } from "@/lib/api";
import type {
    Booking,
    BookingList,
    CreateBookingBody,
    NewAddressBody,
    SavedAddress,
} from "@/types/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const addressesKey = ["addresses"] as const;
export const bookingsKey = ["bookings"] as const;

export function useAddresses() {
  return useQuery({
    queryKey: addressesKey,
    queryFn: () => api.get<SavedAddress[]>("/customers/me/addresses"),
  });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: NewAddressBody) =>
      api.post<SavedAddress>("/customers/me/addresses", body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: addressesKey }),
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateBookingBody) =>
      api.post<Booking>("/bookings", body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookingsKey }),
  });
}

export function useMyBookings() {
  return useQuery({
    queryKey: [...bookingsKey, "mine"],
    queryFn: () => api.get<BookingList>("/bookings?limit=50"),
  });
}
