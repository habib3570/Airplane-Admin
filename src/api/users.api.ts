import { apiClient } from "./client";
import type {
  UserDto,
  PagedResult,
  CreateAgentRequest,
  SetActiveRequest,
} from "../types/dto";

export interface UserParams {
  PageNumber?: number;
  PageSize?: number;
  SearchTerm?: string;
  SortBy?: string;
  SortDescending?: boolean;
}

export async function getUsers(
  params: UserParams = {}
): Promise<PagedResult<UserDto>> {
  const { data } = await apiClient.get<PagedResult<UserDto>>("/users", {
    params,
  });
  return data;
}

export async function getUserById(id: string): Promise<UserDto> {
  const { data } = await apiClient.get<UserDto>(`/users/${id}`);
  return data;
}

export async function createAgent(
  payload: CreateAgentRequest
): Promise<UserDto> {
  const { data } = await apiClient.post<UserDto>("/admin/agents", payload);
  return data;
}

export async function setUserActive(
  id: string,
  payload: SetActiveRequest
): Promise<void> {
  await apiClient.patch(`/users/${id}/activate`, payload);
}

export async function deleteUser(id: string): Promise<void> {
  await apiClient.delete(`/users/${id}`);
}