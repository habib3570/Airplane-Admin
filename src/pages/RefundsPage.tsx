import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminPayments, processRefund } from "../api/payments.api";
import Badge from "../components/ui/Badge";
import Spinner from "../components/ui/Spinner";
import Pagination from "../components/ui/Pagination";
import { formatDateTime, formatCurrency } from "../lib/formatters";

export default function RefundsPage() {
  const [page, setPage] = useState(1);
  const [refundId, setRefundId] = useState<string | null>(null);
  const [denyReason, setDenyReason] = useState("");
  ;
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["refunds", page],
    queryFn: () => getAdminPayments({ PageNumber: page, PageSize: 10 }),
  });

  const refunds = data?.items?.filter((p) => p.status === "Refunded") ?? [];

  const processMutation = useMutation({
    mutationFn: ({ approve }: { approve: boolean }) =>
      processRefund(refundId!, {
        approve,
        denialReason: approve ? undefined : denyReason,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["refunds"] });
      setRefundId(null);
      setDenyReason("");
    },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Refunds</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review and process refund requests
        </p>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <Spinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Booking Ref</th>
                  <th className="table-th">Amount</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Paid At</th>
                  <th className="table-th">Action</th>
                </tr>
              </thead>
              <tbody>
                {refunds.length === 0 && (
                  <tr>
                    <td colSpan={5} className="table-td text-center text-gray-400">
                      No refund requests found.
                    </td>
                  </tr>
                )}
                {refunds.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="table-td font-medium text-navy-800">
                      {p.bookingReference}
                    </td>
                    <td className="table-td">
                      {formatCurrency(p.amount, p.currencyCode ?? "USD")}
                    </td>
                    <td className="table-td">
                      <Badge label={p.status} variant="blue" />
                    </td>
                    <td className="table-td text-gray-500">
                      {p.paidAt ? formatDateTime(p.paidAt) : "—"}
                    </td>
                    <td className="table-td">
                      <button
                        onClick={() => {
                          setRefundId(p.id);
   

                        }}
                        className="text-xs text-navy-600 hover:underline"
                      >
                        Process
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              pageNumber={data?.pageNumber ?? 1}
              totalPages={data?.totalPages ?? 1}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {refundId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-sm p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">
              Process Refund
            </h2>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Denial Reason (if rejecting)
              </label>
              <input
                type="text"
                value={denyReason}
                onChange={(e) => setDenyReason(e.target.value)}
                className="input-field"
                placeholder="Optional..."
              />
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setRefundId(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => processMutation.mutate({ approve: false })}
                disabled={processMutation.isPending}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                Deny
              </button>
              <button
                onClick={() => processMutation.mutate({ approve: true })}
                disabled={processMutation.isPending}
                className="btn-primary"
              >
                {processMutation.isPending ? "Processing..." : "Approve"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}