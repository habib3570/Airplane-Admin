import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminLayout from "../components/layout/AdminLayout";
import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import BookingsPage from "../pages/BookingsPage";
import FlightsPage from "../pages/FlightsPage";
import AirlinesPage from "../pages/AirlinesPage";
import AirportsPage from "../pages/AirportsPage";
import UsersPage from "../pages/UsersPage";
import PaymentsPage from "../pages/PaymentsPage";
import RefundsPage from "../pages/RefundsPage";
import ReportsPage from "../pages/ReportsPage";
import AuditLogsPage from "../pages/AuditLogsPage";
import NotFoundPage from "../pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: "/", element: <DashboardPage /> },
          { path: "/bookings", element: <BookingsPage /> },
          { path: "/flights", element: <FlightsPage /> },
          { path: "/airlines", element: <AirlinesPage /> },
          { path: "/airports", element: <AirportsPage /> },
          { path: "/users", element: <UsersPage /> },
          { path: "/payments", element: <PaymentsPage /> },
          { path: "/refunds", element: <RefundsPage /> },
          { path: "/reports", element: <ReportsPage /> },
          { path: "/audit-logs", element: <AuditLogsPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
