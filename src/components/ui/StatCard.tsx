interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string;
  accent?: "navy" | "green" | "red" | "amber";
}

const accentMap: Record<string, string> = {
  navy: "bg-navy-50 text-navy-700",
  green: "bg-green-50 text-green-700",
  red: "bg-red-50 text-red-700",
  amber: "bg-amber-50 text-amber-700",
};

export default function StatCard({
  label,
  value,
  icon,
  accent = "navy",
}: StatCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-navy-900">{value}</p>
        </div>
        {icon && (
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg ${accentMap[accent]}`}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}