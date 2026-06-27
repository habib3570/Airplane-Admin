import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getRevenueReport, getBookingReport } from "../api/dashboard.api";
import { formatCurrency } from "../lib/formatters";
import StatCard from "../components/ui/StatCard";
import Spinner from "../components/ui/Spinner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#172c50", "#1f3a68", "#2f4f86", "#4f72ab", "#7f9dcc", "#aec2e1"];

export default function ReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState<{ from?: string; to?: string }>({});

  const { data: revenue, isLoading: revLoading } = useQuery({
    queryKey: ["revenue-report", applied],
    queryFn: () => getRevenueReport(applied),
  });

  const { data: booking, isLoading: bookLoading } = useQuery({
    queryKey: ["booking-report", applied],
    queryFn: () => getBookingReport(applied),
  });

  function applyFilter() {
    setApplied({ from: from || undefined, to: to || undefined });
  }

  function clearFilter() {
    setFrom("");
    setTo("");
    setApplied({});
  }

  const bookingPieData = booking
    ? [
        { name: "Confirmed", value: booking.confirmed },
        { name: "Cancelled", value: booking.cancelled },
        { name: "Expired", value: booking.expired },
        { name: "Refunded", value: booking.refunded },
      ].filter((d) => d.value > 0)
    : [];

  const topRoutesData = (revenue?.topRoutes ?? []).map((r) => ({
    name: r.originIata + " - " + r.destinationIata,
    revenue: r.revenue,
    bookings: r.bookingCount,
  }));

  const airlineData = (revenue?.revenueByAirline ?? []).map((a) => ({
    name: a.airlineName ?? "Unknown",
    revenue: a.revenue,
    bookings: a.bookingCount,
  }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Reports</h1>
        <p className="mt-1 text-sm text-gray-500">
          Revenue and booking analytics
        </p>
      </div>

      <div className="card mb-6 flex flex-wrap items-end gap-4 p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            From
          </label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="input-field w-44"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            To
          </label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="input-field w-44"
          />
        </div>
        <button onClick={applyFilter} className="btn-primary">
          Apply Filter
        </button>
        {(applied.from || applied.to) && (
          <button onClick={clearFilter} className="btn-secondary">
            Clear
          </button>
        )}
      </div>

      {revLoading || bookLoading ? (
        <Spinner />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Revenue"
              value={formatCurrency(revenue?.totalRevenue ?? 0)}
              icon="💰"
              accent="green"
            />
            <StatCard
              label="Avg Ticket Price"
              value={formatCurrency(revenue?.averageTicketPrice ?? 0)}
              icon="🎫"
              accent="navy"
            />
            <StatCard
              label="Tickets Sold"
              value={revenue?.totalTicketsSold ?? 0}
              icon="📊"
            />
            <StatCard
              label="Total Bookings"
              value={booking?.totalBookings ?? 0}
              icon="📋"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Confirmed"
              value={booking?.confirmed ?? 0}
              accent="green"
            />
            <StatCard
              label="Cancelled"
              value={booking?.cancelled ?? 0}
              accent="red"
            />
            <StatCard
              label="Cancellation Rate"
              value={
                ((booking?.cancellationRate ?? 0) * 100).toFixed(1) + "%"
              }
              accent="amber"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <h3 className="mb-4 text-sm font-semibold text-navy-900">
                Top Routes by Revenue
              </h3>
              {topRoutesData.length === 0 ? (
                <p className="text-sm text-gray-400">No data available.</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={topRoutesData} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11 }}
                      angle={-30}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
                    />
                    <Bar dataKey="revenue" fill="#1f3a68" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card p-5">
              <h3 className="mb-4 text-sm font-semibold text-navy-900">
                Booking Status Distribution
              </h3>
              {bookingPieData.length === 0 ? (
                <p className="text-sm text-gray-400">No data available.</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={bookingPieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      dataKey="value"
                      label={(props) => {
  const percent = props.percent ?? 0;
  return `${props.name} ${(percent * 100).toFixed(0)}%`;
}}
                      
                      labelLine={false}
                    >
                      {bookingPieData.map((_, index) => (
                        <Cell
                          key={"cell-" + index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="mb-4 text-sm font-semibold text-navy-900">
              Revenue by Airline
            </h3>
            {airlineData.length === 0 ? (
              <p className="text-sm text-gray-400">No data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={airlineData} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
                  />
                  <Bar dataKey="revenue" fill="#2f4f86" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
