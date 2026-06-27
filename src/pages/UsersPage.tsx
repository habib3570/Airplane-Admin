import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUsers,
  setUserActive,
  deleteUser,
  createAgent,
} from "../api/users.api";
import Badge from "../components/ui/Badge";
import Spinner from "../components/ui/Spinner";
import Pagination from "../components/ui/Pagination";
import SearchInput from "../components/ui/SearchInput";
import { formatDate } from "../lib/formatters";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../lib/errors";
import type { UserRole } from "../types/enums";

type BadgeVariant = "navy" | "blue" | "gray";

const roleVariant: Record<UserRole, BadgeVariant> = {
  Admin: "navy",
  Agent: "blue",
  Passenger: "gray",
};

const emptyAgent = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
};

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [agentModal, setAgentModal] = useState(false);
  const [agentForm, setAgentForm] = useState(emptyAgent);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["users", page, search],
    queryFn: () =>
      getUsers({ PageNumber: page, PageSize: 10, SearchTerm: search }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      setUserActive(id, { isActive }),
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(
        vars.isActive ? "User activated successfully." : "User deactivated."
      );
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("User deleted successfully.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  const agentMutation = useMutation({
    mutationFn: () => createAgent(agentForm),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      setAgentModal(false);
      setAgentForm(emptyAgent);
      toast.success("Agent created successfully.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Users</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all registered users
          </p>
        </div>
        <div className="flex gap-3">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search users..."
          />
          <button onClick={() => setAgentModal(true)} className="btn-primary">
            + Create Agent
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
                  <th className="table-th">Name</th>
                  <th className="table-th">Email</th>
                  <th className="table-th">Role</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Joined</th>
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
                      No users found.
                    </td>
                  </tr>
                )}
                {data?.items?.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="table-td font-medium text-navy-800">
                      {u.fullName}
                    </td>
                    <td className="table-td text-gray-500">{u.email}</td>
                    <td className="table-td">
                      <Badge label={u.role} variant={roleVariant[u.role]} />
                    </td>
                    <td className="table-td">
                      <Badge
                        label={u.isActive ? "Active" : "Inactive"}
                        variant={u.isActive ? "green" : "red"}
                      />
                    </td>
                    <td className="table-td text-gray-500">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="table-td">
                      <div className="flex gap-3">
                        <button
                          onClick={() =>
                            toggleMutation.mutate({
                              id: u.id,
                              isActive: !u.isActive,
                            })
                          }
                          className="text-xs text-navy-600 hover:underline"
                        >
                          {u.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          onClick={() => deleteMutation.mutate(u.id)}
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

      {agentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-md p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">
              Create Agent
            </h2>
            <div className="space-y-3">
              {[
                { key: "firstName", label: "First Name" },
                { key: "lastName", label: "Last Name" },
                { key: "email", label: "Email" },
                { key: "phoneNumber", label: "Phone Number" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={agentForm[key as keyof typeof emptyAgent]}
                    onChange={(e) =>
                      setAgentForm((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                    className="input-field"
                  />
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setAgentModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => agentMutation.mutate()}
                disabled={agentMutation.isPending}
                className="btn-primary"
              >
                {agentMutation.isPending ? "Creating..." : "Create Agent"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}