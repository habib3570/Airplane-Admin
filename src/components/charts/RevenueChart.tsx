import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import type { RevenueByDay } from "../../types/dto";
import { formatShortDate, formatCurrency } from "../../lib/formatters";

interface RevenueChartProps {
  data: RevenueByDay[];
}

export default function RevenueChart({ data }: RevenueChartProps) {
  const chartData = (data ?? []).map((d) => ({
    ...d,
    label: formatShortDate(d.date),
  }));

  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-semibold text-navy-900">
        Revenue — Last 7 Days
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1f3a68" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#1f3a68" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
          <Tooltip
  formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
  contentStyle={{ borderRadius: 8, fontSize: 13 }}
/>
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#1f3a68"
            strokeWidth={2}
            fill="url(#revenueGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}