import { apiClient } from "./client";

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  role: "Passenger" | "Agent" | "Admin";
  dateOfBirth: string;
  nationality?: string;
}

export interface UserRoleResponse {
  id: string;
  fullName?: string;
  email?: string;
  role: string;
}

export async function adminCreateUser(
  payload: CreateUserRequest
): Promise<UserRoleResponse> {
  const { data } = await apiClient.post<UserRoleResponse>(
    "/admin/users",
    payload
  );
  return data;
}

export async function adminChangeUserRole(
  userId: string,
  role: string
): Promise<UserRoleResponse> {
  const { data } = await apiClient.put<UserRoleResponse>(
    `/admin/users/${userId}/role`,
    { role }
  );
  return data;
}