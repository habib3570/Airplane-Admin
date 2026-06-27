import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAuditLogs } from "../api/auditLogs.api";
import Spinner from "../components/ui/Spinner";
import Pagination from "../components/ui/Pagination";
import SearchInput from "../components/ui/SearchInput";
import { formatDateTime } from "../lib/formatters";

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["audit-logs", page, search],
    queryFn: () =>
      getAuditLogs({ PageNumber: page, PageSize: 15, SearchTerm: search }),
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Audit Logs</h1>
          <p className="mt-1 text-sm text-gray-500">
            System activity and change history
          </p>
        </div>
        <SearchInput
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search logs..."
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
                  <th className="table-th">Entity</th>
                  <th className="table-th">Action</th>
                  <th className="table-th">User</th>
                  <th className="table-th">IP Address</th>
                  <th className="table-th">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {data?.items?.length === 0 && (
                  <tr>
                    <td colSpan={5} className="table-td text-center text-gray-400">
                      No audit logs found.
                    </td>
                  </tr>
                )}
                {data?.items?.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="table-td">
                      <p className="font-medium text-navy-800">
                        {log.entityName}
                      </p>
                      <p className="text-xs text-gray-400">{log.entityId}</p>
                    </td>
                    <td className="table-td">
                      <span className="rounded bg-navy-50 px-2 py-0.5 text-xs font-medium text-navy-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="table-td text-gray-600">{log.userEmail}</td>
                    <td className="table-td font-mono text-xs text-gray-500">
                      {log.ipAddress}
                    </td>
                    <td className="table-td text-gray-500">
                      {formatDateTime(log.timestamp)}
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