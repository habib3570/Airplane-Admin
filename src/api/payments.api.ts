import { apiClient } from "./client";
import type {
  PaymentDto,
  PagedResult,
  RefundDto,
  ProcessRefundRequest,
} from "../types/dto";

export interface PaymentParams {
  PageNumber?: number;
  PageSize?: number;
  SearchTerm?: string;
  SortBy?: string;
  SortDescending?: boolean;
}

export async function getAdminPayments(
  params: PaymentParams = {}
): Promise<PagedResult<PaymentDto>> {
  const { data } = await apiClient.get<PagedResult<PaymentDto>>(
    "/payments/admin",
    { params }
  );
  return data;
}

export async function processRefund(
  id: string,
  payload: ProcessRefundRequest
): Promise<RefundDto> {
  const { data } = await apiClient.patch<RefundDto>(
    `/payments/refund/${id}/process`,
    payload
  );
  return data;
}