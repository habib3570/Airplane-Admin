import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAirlines, createAirline, updateAirline } from "../api/airlines.api";
import type { AirlineDto } from "../api/airlines.api";
import Spinner from "../components/ui/Spinner";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../lib/errors";

const emptyForm = {
  iataCode: "",
  name: "",
  country: "",
  logoUrl: "",
  contactEmail: "",
};

export default function AirlinesPage() {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<AirlineDto | null>(null);
  const [form, setForm] = useState(emptyForm);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["airlines"],
    queryFn: getAirlines,
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      editing ? updateAirline(editing.id, form) : createAirline(form),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["airlines"] });
      setModal(false);
      setEditing(null);
      setForm(emptyForm);
      toast.success(editing ? "Airline updated." : "Airline created.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModal(true);
  }

  function openEdit(a: AirlineDto) {
    setEditing(a);
    setForm({
      iataCode: a.iataCode ?? "",
      name: a.name ?? "",
      country: a.country ?? "",
      logoUrl: a.logoUrl ?? "",
      contactEmail: a.contactEmail ?? "",
    });
    setModal(true);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Airlines</h1>
          <p className="mt-1 text-sm text-gray-500">Manage airline records</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          + Add Airline
        </button>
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
                  <th className="table-th">Country</th>
                  <th className="table-th">Contact Email</th>
                  <th className="table-th">Action</th>
                </tr>
              </thead>
              <tbody>
                {(data ?? []).length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="table-td text-center text-gray-400"
                    >
                      No airlines found.
                    </td>
                  </tr>
                )}
                {(data ?? []).map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="table-td font-mono font-medium text-navy-700">
                      {a.iataCode}
                    </td>
                    <td className="table-td font-medium">{a.name}</td>
                    <td className="table-td">{a.country}</td>
                    <td className="table-td text-gray-500">{a.contactEmail}</td>
                    <td className="table-td">
                      <button
                        onClick={() => openEdit(a)}
                        className="text-xs text-navy-600 hover:underline"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-md p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">
              {editing ? "Edit Airline" : "Add Airline"}
            </h2>
            <div className="space-y-3">
              {(
                [
                  { key: "iataCode", label: "IATA Code" },
                  { key: "name", label: "Name" },
                  { key: "country", label: "Country" },
                  { key: "logoUrl", label: "Logo URL" },
                  { key: "contactEmail", label: "Contact Email" },
                ] as { key: keyof typeof emptyForm; label: string }[]
              ).map(({ key, label }) => (
                <div key={key}>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={form[key]}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="input-field"
                  />
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setModal(false)}
                className="btn-secondary"
              >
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
    </div>
  );
}