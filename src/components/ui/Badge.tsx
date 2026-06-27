interface BadgeProps {
  label: string;
  variant?: "green" | "red" | "amber" | "blue" | "gray" | "navy";
}

const variantMap: Record<string, string> = {
  green: "bg-green-100 text-green-700",
  red: "bg-red-100 text-red-700",
  amber: "bg-amber-100 text-amber-700",
  blue: "bg-blue-100 text-blue-700",
  gray: "bg-gray-100 text-gray-600",
  navy: "bg-navy-100 text-navy-700",
};

export default function Badge({ label, variant = "gray" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variantMap[variant]}`}
    >
      {label}
    </span>
  );
}