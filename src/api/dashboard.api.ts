import { apiClient } from "./client";
import type { DashboardDto, RevenueReportDto, BookingReportDto } from "../types/dto";

export interface DateRangeParams {
  from?: string;
  to?: string;
}

export async function getDashboard(params: DateRangeParams = {}): Promise<DashboardDto> {
  const { data } = await apiClient.get<DashboardDto>("/admin/dashboard", { params });
  return data;
}

export async function getRevenueReport(params: DateRangeParams = {}): Promise<RevenueReportDto> {
  const { data } = await apiClient.get<RevenueReportDto>("/admin/reports/revenue", { params });
  return data;
}

export async function getBookingReport(params: DateRangeParams = {}): Promise<BookingReportDto> {
  const { data } = await apiClient.get<BookingReportDto>("/admin/reports/bookings", { params });
  return data;
}
