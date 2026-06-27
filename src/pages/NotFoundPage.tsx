import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <p className="text-6xl font-bold text-navy-200">404</p>
      <h1 className="mt-4 text-xl font-semibold text-navy-900">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-gray-500">
        The page you are looking for does not exist.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Back to Dashboard
      </Link>
    </div>
  );
}