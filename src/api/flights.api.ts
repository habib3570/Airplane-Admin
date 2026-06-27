import { apiClient } from "./client";
import type {
  FlightDto,
  PagedResult,
  CreateFlightRequest,
  UpdateFlightStatusRequest,
} from "../types/dto";

export interface FlightParams {
  PageNumber?: number;
  PageSize?: number;
  SearchTerm?: string;
  SortBy?: string;
  SortDescending?: boolean;
}

export async function getFlights(
  params: FlightParams = {}
): Promise<PagedResult<FlightDto>> {
  const { data } = await apiClient.get<PagedResult<FlightDto>>("/flights", {
    params,
  });
  return data;
}

export async function getFlightById(id: string): Promise<FlightDto> {
  const { data } = await apiClient.get<FlightDto>(`/flights/${id}`);
  return data;
}

export async function createFlight(
  payload: CreateFlightRequest
): Promise<FlightDto> {
  const { data } = await apiClient.post<FlightDto>("/flights", payload);
  return data;
}

export async function updateFlight(
  id: string,
  payload: CreateFlightRequest
): Promise<FlightDto> {
  const { data } = await apiClient.put<FlightDto>(`/flights/${id}`, payload);
  return data;
}

export async function deleteFlight(id: string): Promise<void> {
  await apiClient.delete(`/flights/${id}`);
}

export async function updateFlightStatus(
  id: string,
  payload: UpdateFlightStatusRequest
): Promise<void> {
  await apiClient.patch(`/flights/${id}/status`, payload);
}