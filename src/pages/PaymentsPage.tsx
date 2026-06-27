import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAdminPayments } from "../api/payments.api";
import Badge from "../components/ui/Badge";
import Spinner from "../components/ui/Spinner";
import Pagination from "../components/ui/Pagination";
import SearchInput from "../components/ui/SearchInput";
import { formatDateTime, formatCurrency } from "../lib/formatters";
import type { PaymentStatus } from "../types/enums";

type BadgeVariant = "green" | "red" | "amber" | "gray" | "blue";

const statusVariant: Record<PaymentStatus, BadgeVariant> = {
  Succeeded: "green",
  Failed: "red",
  Pending: "amber",
  Cancelled: "gray",
  Refunded: "blue",
};

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["payments", page, search],
    queryFn: () =>
      getAdminPayments({ PageNumber: page, PageSize: 10, SearchTerm: search }),
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Payments</h1>
          <p className="mt-1 text-sm text-gray-500">All payment transactions</p>
        </div>
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search payments..."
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
                  <th className="table-th">Booking Ref</th>
                  <th className="table-th">Amount</th>
                  <th className="table-th">Currency</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Paid At</th>
                  <th className="table-th">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {data?.items?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="table-td text-center text-gray-400">
                      No payments found.
                    </td>
                  </tr>
                )}
                {data?.items?.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="table-td font-medium text-navy-800">
                      {p.bookingReference}
                    </td>
                    <td className="table-td">
                      {formatCurrency(p.amount, p.currencyCode ?? "USD")}
                    </td>
                    <td className="table-td">{p.currencyCode}</td>
                    <td className="table-td">
                      <Badge
                        label={p.status}
                        variant={statusVariant[p.status]}
                      />
                    </td>
                    <td className="table-td text-gray-500">
                      {p.paidAt ? formatDateTime(p.paidAt) : "-"}
                    </td>
                    <td className="table-td">
                      {p.receiptUrl ? (
                        <a
                          href={p.receiptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-navy-600 hover:underline"
                        >
                          View Receipt
                        </a>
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
    </div>
  );
}
