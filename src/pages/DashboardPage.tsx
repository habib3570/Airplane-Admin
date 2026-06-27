import { useDashboard } from "../hooks/useDashboard";
import StatCard from "../components/ui/StatCard";
import RevenueChart from "../components/charts/RevenueChart";
import { formatCurrency } from "../lib/formatters";

export default function DashboardPage() {
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-700" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        Failed to load dashboard data. Please check your API connection.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your airline operations
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(data.totalRevenue)}
          icon="💰"
          accent="green"
        />
        <StatCard
          label="Revenue Today"
          value={formatCurrency(data.revenueToday)}
          icon="📈"
          accent="navy"
        />
        <StatCard label="Total Bookings" value={data.totalBookings} icon="🎫" />
        <StatCard label="Total Users" value={data.totalUsers} icon="👤" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Confirmed Bookings"
          value={data.confirmedBookings}
          accent="green"
        />
        <StatCard
          label="Pending Bookings"
          value={data.pendingBookings}
          accent="amber"
        />
        <StatCard
          label="Cancelled Bookings"
          value={data.cancelledBookings}
          accent="red"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Active Flights" value={data.activeFlights} icon="✈" />
        <StatCard
          label="Delayed Flights"
          value={data.delayedFlights}
          accent="amber"
        />
        <StatCard
          label="Cancelled Flights"
          value={data.cancelledFlights}
          accent="red"
        />
      </div>

      <div className="mt-6">
        <RevenueChart data={data.revenueByLastSevenDays} />
      </div>
    </div>
  );
}