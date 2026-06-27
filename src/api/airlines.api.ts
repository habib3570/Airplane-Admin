import { apiClient } from "./client";
import type { CreateAirlineRequest } from "../types/dto";

export interface AirlineDto {
  id: string;
  iataCode?: string;
  name?: string;
  country?: string;
  logoUrl?: string;
  contactEmail?: string;
}

export async function getAirlines(): Promise<AirlineDto[]> {
  const { data } = await apiClient.get<AirlineDto[]>("/airlines");
  return data;
}

export async function createAirline(
  payload: CreateAirlineRequest
): Promise<AirlineDto> {
  const { data } = await apiClient.post<AirlineDto>("/airlines", payload);
  return data;
}

export async function updateAirline(
  id: string,
  payload: CreateAirlineRequest
): Promise<AirlineDto> {
  const { data } = await apiClient.put<AirlineDto>(`/airlines/${id}`, payload);
  return data;
}