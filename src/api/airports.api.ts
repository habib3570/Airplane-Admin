import { apiClient } from "./client";
import type {
  AirportDto,
  PagedResult,
  CreateAirportRequest,
} from "../types/dto";

export interface AirportParams {
  PageNumber?: number;
  PageSize?: number;
  SearchTerm?: string;
}

export async function getAirports(
  params: AirportParams = {}
): Promise<PagedResult<AirportDto>> {
  const { data } = await apiClient.get<PagedResult<AirportDto>>("/airports", {
    params,
  });
  return data;
}

export async function createAirport(
  payload: CreateAirportRequest
): Promise<AirportDto> {
  const { data } = await apiClient.post<AirportDto>("/airports", payload);
  return data;
}

export async function updateAirport(
  id: string,
  payload: CreateAirportRequest
): Promise<AirportDto> {
  const { data } = await apiClient.put<AirportDto>(
    `/airports/${id}`,
    payload
  );
  return data;
}

export async function deleteAirport(id: string): Promise<void> {
  await apiClient.delete(`/airports/${id}`);
}