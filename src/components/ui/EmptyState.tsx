interface EmptyStateProps {
  message?: string;
}

export default function EmptyState({
  message = "No data found.",
}: EmptyStateProps) {
  return (
    <div className="flex h-40 items-center justify-center text-sm text-gray-400">
      {message}
    </div>
  );
}