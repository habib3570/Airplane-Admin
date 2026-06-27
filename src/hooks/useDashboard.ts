import { useQuery } from "@tanstack/react-query";
import { getDashboard } from "../api/dashboard.api";
import type { DateRangeParams } from "../api/dashboard.api";

export function useDashboard(params: DateRangeParams = {}) {
  return useQuery({
    queryKey: ["dashboard", params],
    queryFn: () => getDashboard(params),
  });
}