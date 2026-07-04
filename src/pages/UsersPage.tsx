import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUsers,
  setUserActive,
  deleteUser,
} from "../api/users.api";
import {
  adminCreateUser,
  adminChangeUserRole,
} from "../api/adminUsers.api";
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

const emptyUserForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phoneNumber: "",
  role: "Passenger" as "Passenger" | "Agent" | "Admin",
  dateOfBirth: "",
  nationality: "",
};

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [createModal, setCreateModal] = useState(false);
  const [userForm, setUserForm] = useState(emptyUserForm);

  const [roleTarget, setRoleTarget] = useState<{
    id: string;
    email: string;
    currentRole: string;
  } | null>(null);
  const [newRole, setNewRole] = useState<"Passenger" | "Agent" | "Admin">(
    "Passenger"
  );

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

  const createUserMutation = useMutation({
    mutationFn: () =>
      adminCreateUser({
        firstName: userForm.firstName,
        lastName: userForm.lastName,
        email: userForm.email,
        password: userForm.password,
        phoneNumber: userForm.phoneNumber || undefined,
        role: userForm.role,
        dateOfBirth: userForm.dateOfBirth,
        nationality: userForm.nationality || undefined,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      setCreateModal(false);
      setUserForm(emptyUserForm);
      toast.success("User created successfully.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  const roleMutation = useMutation({
    mutationFn: () => adminChangeUserRole(roleTarget!.id, newRole),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      setRoleTarget(null);
      toast.success("User role updated successfully.");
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
          <button
            onClick={() => {
              setUserForm(emptyUserForm);
              setCreateModal(true);
            }}
            className="btn-primary"
          >
            + Create User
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
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            setRoleTarget({
                              id: u.id,
                              email: u.email ?? "",
                              currentRole: u.role,
                            });
                            setNewRole(
                              u.role as "Passenger" | "Agent" | "Admin"
                            );
                          }}
                          className="text-xs text-amber-600 hover:underline"
                        >
                          Change Role
                        </button>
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

      {createModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="card w-full max-w-lg p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">
              Create User
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  First Name
                </label>
                <input
                  type="text"
                  value={userForm.firstName}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, firstName: e.target.value }))
                  }
                  className="input-field"
                  placeholder="John"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Last Name
                </label>
                <input
                  type="text"
                  value={userForm.lastName}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, lastName: e.target.value }))
                  }
                  className="input-field"
                  placeholder="Doe"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="input-field"
                  placeholder="user@example.com"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, password: e.target.value }))
                  }
                  className="input-field"
                  placeholder="Min 8 characters"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={userForm.phoneNumber}
                  onChange={(e) =>
                    setUserForm((p) => ({
                      ...p,
                      phoneNumber: e.target.value,
                    }))
                  }
                  className="input-field"
                  placeholder="+8801..."
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Role
                </label>
                <select
                  value={userForm.role}
                  onChange={(e) =>
                    setUserForm((p) => ({
                      ...p,
                      role: e.target.value as "Passenger" | "Agent" | "Admin",
                    }))
                  }
                  className="input-field"
                >
                  <option value="Passenger">Passenger</option>
                  <option value="Agent">Agent</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={userForm.dateOfBirth}
                  onChange={(e) =>
                    setUserForm((p) => ({
                      ...p,
                      dateOfBirth: e.target.value,
                    }))
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Nationality
                </label>
                <input
                  type="text"
                  value={userForm.nationality}
                  onChange={(e) =>
                    setUserForm((p) => ({
                      ...p,
                      nationality: e.target.value,
                    }))
                  }
                  className="input-field"
                  placeholder="Bangladeshi"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setCreateModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => createUserMutation.mutate()}
                disabled={createUserMutation.isPending}
                className="btn-primary"
              >
                {createUserMutation.isPending ? "Creating..." : "Create User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {roleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card w-full max-w-sm p-6">
            <h2 className="mb-1 text-base font-semibold text-navy-900">
              Change Role
            </h2>
            <p className="mb-4 text-xs text-gray-400">{roleTarget.email}</p>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                New Role
              </label>
              <select
                value={newRole}
                onChange={(e) =>
                  setNewRole(
                    e.target.value as "Passenger" | "Agent" | "Admin"
                  )
                }
                className="input-field"
              >
                <option value="Passenger">Passenger</option>
                <option value="Agent">Agent</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setRoleTarget(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => roleMutation.mutate()}
                disabled={roleMutation.isPending}
                className="btn-primary"
              >
                {roleMutation.isPending ? "Saving..." : "Save Role"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}