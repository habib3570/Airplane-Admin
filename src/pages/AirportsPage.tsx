import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAirports,
  createAirport,
  updateAirport,
  deleteAirport,
} from "../api/airports.api";
import type { AirportDto } from "../types/dto";
import Spinner from "../components/ui/Spinner";
import Pagination from "../components/ui/Pagination";
import SearchInput from "../components/ui/SearchInput";
import PhotoModal from "../components/photos/PhotoModal";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../lib/errors";

const emptyForm = {
  iataCode: "",
  icaoCode: "",
  name: "",
  city: "",
  country: "",
  countryCode: "",
  latitude: 0,
  longitude: 0,
  timeZone: "",
};

export default function AirportsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<AirportDto | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [photoTarget, setPhotoTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["airports", page, search],
    queryFn: () =>
      getAirports({ PageNumber: page, PageSize: 10, SearchTerm: search }),
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      editing ? updateAirport(editing.id, form) : createAirport(form),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["airports"] });
      setModal(false);
      setEditing(null);
      setForm(emptyForm);
      toast.success(editing ? "Airport updated." : "Airport created.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAirport,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["airports"] });
      setDeleteId(null);
      toast.success("Airport deleted.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  function openEdit(a: AirportDto) {
    setEditing(a);
    setForm({
      iataCode: a.iataCode ?? "",
      icaoCode: a.icaoCode ?? "",
      name: a.name ?? "",
      city: a.city ?? "",
      country: a.country ?? "",
      countryCode: a.countryCode ?? "",
      latitude: a.latitude,
      longitude: a.longitude,
      timeZone: a.timeZone ?? "",
    });
    setModal(true);
  }

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModal(true);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Airports</h1>
          <p className="mt-1 text-sm text-gray-500">Manage airport records</p>
        </div>
        <div className="flex gap-3">
          <SearchInput
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="Search airports..."
          />
          <button onClick={openCreate} className="btn-primary">
            + Add Airport
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <Spinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">IATA</th>
                  <th className="table-th">Name</th>
                  <th className="table-th">City</th>
                  <th className="table-th">Country</th>
                  <th className="table-th">Timezone</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.items?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="table-td text-center text-gray-400">
                      No airports found.
                    </td>
                  </tr>
                )}
                {data?.items?.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="table-td font-mono font-bold text-navy-700">
                      {a.iataCode}
                    </td>
                    <td className="table-td">{a.name}</td>
                    <td className="table-td">{a.city}</td>
                    <td className="table-td">{a.country}</td>
                    <td className="table-td text-gray-500">{a.timeZone}</td>
                    <td className="table-td">
                      <div className="flex gap-3">
                        <button
                          onClick={() =>
                            setPhotoTarget({
                              id: a.id,
                              name: a.name ?? a.iataCode ?? "",
                            })
                          }
                          className="text-xs text-purple-600 hover:underline"
                        >
                          Photos
                        </button>
                        <button
                          onClick={() => openEdit(a)}
                          className="text-xs text-navy-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteId(a.id)}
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
          type="airport"
          onClose={() => setPhotoTarget(null)}
        />
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-md p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">
              {editing ? "Edit Airport" : "Add Airport"}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: "iataCode", label: "IATA Code" },
                { key: "icaoCode", label: "ICAO Code" },
                { key: "name", label: "Name" },
                { key: "city", label: "City" },
                { key: "country", label: "Country" },
                { key: "countryCode", label: "Country Code" },
                { key: "latitude", label: "Latitude" },
                { key: "longitude", label: "Longitude" },
                { key: "timeZone", label: "Timezone" },
              ].map(({ key, label }) => (
                <div
                  key={key}
                  className={
                    key === "name" || key === "timeZone" ? "col-span-2" : ""
                  }
                >
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    {label}
                  </label>
                  <input
                    type={
                      key === "latitude" || key === "longitude"
                        ? "number"
                        : "text"
                    }
                    value={form[key as keyof typeof emptyForm]}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [key]:
                          key === "latitude" || key === "longitude"
                            ? parseFloat(e.target.value)
                            : e.target.value,
                      }))
                    }
                    className="input-field"
                  />
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => setModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending}
                className="btn-primary"
              >
                {saveMutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-sm p-6">
            <h2 className="text-base font-semibold text-navy-900">
              Delete Airport?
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
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}