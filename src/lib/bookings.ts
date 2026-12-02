import { api } from "@/lib/api";
import type {
  Booking,
  BookingList,
  CreateBookingBody,
  NewAddressBody,
  Quote,
  QuoteReply,
  SavedAddress,
} from "@/types/api";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export const addressesKey = ["addresses"] as const;
export const bookingsKey = ["bookings"] as const;

const listKey = [...bookingsKey, "list"] as const;
const detailKey = (reference: string) =>
  [...bookingsKey, "detail", reference] as const;
const quotesKey = (reference: string) =>
  [...bookingsKey, "quotes", reference] as const;

const path = (reference: string) =>
  `/bookings/${encodeURIComponent(reference)}`;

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

// Every page of bookings, newest first. The Bookings tab groups them on the phone.
export function useBookingList() {
  return useInfiniteQuery({
    queryKey: listKey,
    queryFn: ({ pageParam }) =>
      api.get<BookingList>(`/bookings?limit=50&page=${pageParam}`),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination.page < last.pagination.pages
        ? last.pagination.page + 1
        : undefined,
  });
}

export function useBooking(reference: string) {
  return useQuery({
    queryKey: detailKey(reference),
    queryFn: () => api.get<Booking>(path(reference)),
    enabled: !!reference,
  });
}

// Newest version first
export function useBookingQuotes(reference: string) {
  return useQuery({
    queryKey: quotesKey(reference),
    queryFn: () => api.get<Quote[]>(`${path(reference)}/quotes`),
    enabled: !!reference,
  });
}

// After any change, show the server's version straight away, then reload everything that depends on it
function useAfterChange(reference: string) {
  const queryClient = useQueryClient();

  return {
    onSuccess: (booking: Booking) => {
      queryClient.setQueryData(detailKey(reference), booking);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: detailKey(reference) });
      void queryClient.invalidateQueries({ queryKey: quotesKey(reference) });
      void queryClient.invalidateQueries({ queryKey: listKey });
    },
  };
}

export function useAcceptQuote(reference: string) {
  const after = useAfterChange(reference);

  return useMutation({
    mutationFn: () =>
      api.post<QuoteReply>(`${path(reference)}/quotes/current/accept`),
    onSuccess: (reply) => after.onSuccess(reply.booking),
    onSettled: after.onSettled,
  });
}

export function useDeclineQuote(reference: string) {
  const after = useAfterChange(reference);

  return useMutation({
    mutationFn: (reason?: string) =>
      api.post<QuoteReply>(
        `${path(reference)}/quotes/current/decline`,
        reason ? { reason } : {},
      ),
    onSuccess: (reply) => after.onSuccess(reply.booking),
    onSettled: after.onSettled,
  });
}

export function useCancelBooking(reference: string) {
  const after = useAfterChange(reference);

  return useMutation({
    mutationFn: (reason?: string) =>
      api.post<Booking>(`${path(reference)}/cancel`, reason ? { reason } : {}),
    onSuccess: after.onSuccess,
    onSettled: after.onSettled,
  });
}
