import { apiClient } from "./client";
import type { BookingDto, PagedResult } from "../types/dto";

export interface BookingParams {
  PageNumber?: number;
  PageSize?: number;
  SearchTerm?: string;
  SortBy?: string;
  SortDescending?: boolean;
}

export async function getAdminBookings(
  params: BookingParams = {}
): Promise<PagedResult<BookingDto>> {
  const { data } = await apiClient.get<PagedResult<BookingDto>>(
    "/bookings/admin",
    { params }
  );
  return data;
}

export async function getBookingById(id: string): Promise<BookingDto> {
  const { data } = await apiClient.get<BookingDto>(`/bookings/${id}`);
  return data;
}

export async function cancelBooking(
  id: string,
  reason?: string
): Promise<void> {
  await apiClient.patch(`/bookings/${id}/cancel`, { reason });
}