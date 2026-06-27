import { apiClient } from "./client";
import type { AuditLogDto, PagedResult } from "../types/dto";

export interface AuditLogParams {
  PageNumber?: number;
  PageSize?: number;
  SearchTerm?: string;
  EntityName?: string;
  Action?: string;
  From?: string;
  To?: string;
}

export async function getAuditLogs(
  params: AuditLogParams = {}
): Promise<PagedResult<AuditLogDto>> {
  const { data } = await apiClient.get<PagedResult<AuditLogDto>>(
    "/admin/audit-logs",
    { params }
  );
  return data;
}