import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminBookings, cancelBooking } from "../api/bookings.api";
import Badge from "../components/ui/Badge";
import Spinner from "../components/ui/Spinner";
import Pagination from "../components/ui/Pagination";
import SearchInput from "../components/ui/SearchInput";
import { formatDateTime, formatCurrency } from "../lib/formatters";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../lib/errors";
import type { BookingStatus } from "../types/enums";

type BadgeVariant = "green" | "red" | "amber" | "gray" | "blue";

const statusVariant: Record<BookingStatus, BadgeVariant> = {
  Confirmed: "green",
  Cancelled: "red",
  PendingPayment: "amber",
  Expired: "gray",
  Refunded: "blue",
};

export default function BookingsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [cancelId, setCancelId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["bookings", page, search],
    queryFn: () =>
      getAdminBookings({ PageNumber: page, PageSize: 10, SearchTerm: search }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelBooking(id, "Cancelled by admin"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      setCancelId(null);
      toast.success("Booking cancelled successfully.");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err));
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Bookings</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all passenger bookings
          </p>
        </div>
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search bookings..."
        />
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <Spinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Reference</th>
                  <th className="table-th">Trip Type</th>
                  <th className="table-th">Amount</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Created</th>
                  <th className="table-th">Action</th>
                </tr>
              </thead>
              <tbody>
                {data?.items?.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="table-td text-center text-gray-400"
                    >
                      No bookings found.
                    </td>
                  </tr>
                )}
                {data?.items?.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="table-td font-medium text-navy-800">
                      {b.bookingReference}
                    </td>
                    <td className="table-td">{b.tripType}</td>
                    <td className="table-td">
                      {formatCurrency(b.totalAmount, b.currencyCode ?? "USD")}
                    </td>
                    <td className="table-td">
                      <Badge
                        label={b.status}
                        variant={statusVariant[b.status]}
                      />
                    </td>
                    <td className="table-td text-gray-500">
                      {formatDateTime(b.createdAt)}
                    </td>
                    <td className="table-td">
                      {b.status === "Confirmed" ||
                      b.status === "PendingPayment" ? (
                        <button
                          onClick={() => setCancelId(b.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-xs text-gray-300">-</span>
                      )}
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

      {cancelId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-sm p-6">
            <h2 className="text-base font-semibold text-navy-900">
              Cancel Booking?
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setCancelId(null)}
                className="btn-secondary"
              >
                Keep Booking
              </button>
              <button
                onClick={() => cancelMutation.mutate(cancelId)}
                disabled={cancelMutation.isPending}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {cancelMutation.isPending ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}