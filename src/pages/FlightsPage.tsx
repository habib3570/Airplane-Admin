import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getFlights,
  deleteFlight,
  updateFlightStatus,
} from "../api/flights.api";
import Badge from "../components/ui/Badge";
import Spinner from "../components/ui/Spinner";
import Pagination from "../components/ui/Pagination";
import SearchInput from "../components/ui/SearchInput";
import { formatDateTime, formatDuration } from "../lib/formatters";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../lib/errors";
import type { FlightStatus } from "../types/enums";
import type { UpdateFlightStatusRequest } from "../types/dto";
import PhotoModal from "../components/photos/PhotoModal";

type BadgeVariant = "green" | "red" | "amber" | "gray" | "blue" | "navy";

const statusVariant: Record<FlightStatus, BadgeVariant> = {
  Scheduled: "blue",
  Delayed: "amber",
  Cancelled: "red",
  Boarding: "navy",
  Departed: "green",
  Arrived: "gray",
};

const allStatuses: FlightStatus[] = [
  "Scheduled",
  "Delayed",
  "Cancelled",
  "Boarding",
  "Departed",
  "Arrived",
];

export default function FlightsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [statusFlight, setStatusFlight] = useState<{
    id: string;
    current: FlightStatus;
  } | null>(null);
  const [newStatus, setNewStatus] = useState<FlightStatus>("Scheduled");
  const [delayReason, setDelayReason] = useState("");
  const [photoTarget, setPhotoTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["flights", page, search],
    queryFn: () =>
      getFlights({ PageNumber: page, PageSize: 10, SearchTerm: search }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFlight,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["flights"] });
      setDeleteId(null);
      toast.success("Flight deleted successfully.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateFlightStatusRequest;
    }) => updateFlightStatus(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["flights"] });
      setStatusFlight(null);
      setDelayReason("");
      toast.success("Flight status updated.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  function openStatusModal(id: string, current: FlightStatus) {
    setStatusFlight({ id, current });
    setNewStatus(current);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Flights</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all scheduled flights
          </p>
        </div>
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search flights..."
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
                  <th className="table-th">Flight</th>
                  <th className="table-th">Route</th>
                  <th className="table-th">Departure</th>
                  <th className="table-th">Duration</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.items?.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="table-td text-center text-gray-400"
                    >
                      No flights found.
                    </td>
                  </tr>
                )}
                {data?.items?.map((f) => (
                  <tr key={f.id} className="hover:bg-gray-50">
                    <td className="table-td">
                      <p className="font-medium text-navy-800">
                        {f.flightNumber}
                      </p>
                      <p className="text-xs text-gray-400">{f.airlineName}</p>
                    </td>
                    <td className="table-td">
                      {f.originIata} to {f.destinationIata}
                    </td>
                    <td className="table-td text-gray-500">
                      {formatDateTime(f.departureTime)}
                    </td>
                    <td className="table-td">
                      {formatDuration(f.durationMinutes)}
                    </td>
                    <td className="table-td">
                      <Badge
                        label={f.status}
                        variant={statusVariant[f.status]}
                      />
                    </td>
                    <td className="table-td">
                      <div className="flex gap-3">
                        <button
                          onClick={() =>
                            setPhotoTarget({
                              id: f.id,
                              name: f.flightNumber ?? f.id,
                            })
                          }
                          className="text-xs text-purple-600 hover:underline"
                        >
                          Photos
                        </button>
                        <button
                          onClick={() => openStatusModal(f.id, f.status)}
                          className="text-xs text-navy-600 hover:underline"
                        >
                          Update Status
                        </button>
                        <button
                          onClick={() => setDeleteId(f.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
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

      {photoTarget && (
        <PhotoModal
          id={photoTarget.id}
          name={photoTarget.name}
          type="flight"
          onClose={() => setPhotoTarget(null)}
        />
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-sm p-6">
            <h2 className="text-base font-semibold text-navy-900">
              Delete Flight?
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteId)}
                disabled={deleteMutation.isPending}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {statusFlight && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-sm p-6">
            <h2 className="text-base font-semibold text-navy-900">
              Update Flight Status
            </h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  New Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) =>
                    setNewStatus(e.target.value as FlightStatus)
                  }
                  className="input-field"
                >
                  {allStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {newStatus === "Delayed" && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Delay Reason
                  </label>
                  <input
                    type="text"
                    value={delayReason}
                    onChange={(e) => setDelayReason(e.target.value)}
                    className="input-field"
                    placeholder="e.g. Weather conditions"
                  />
                </div>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setStatusFlight(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  statusMutation.mutate({
                    id: statusFlight.id,
                    payload: {
                      status: newStatus,
                      delayReason: delayReason || undefined,
                    },
                  })
                }
                disabled={statusMutation.isPending}
                className="btn-primary"
              >
                {statusMutation.isPending ? "Saving..." : "Save Status"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}