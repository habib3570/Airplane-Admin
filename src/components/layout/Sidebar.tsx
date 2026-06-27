import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard", icon: "🏠", end: true },
  { to: "/bookings", label: "Bookings", icon: "🎫" },
  { to: "/flights", label: "Flights", icon: "✈" },
  { to: "/airlines", label: "Airlines", icon: "🏢" },
  { to: "/airports", label: "Airports", icon: "📍" },
  { to: "/users", label: "Users", icon: "👤" },
  { to: "/payments", label: "Payments", icon: "💳" },
  { to: "/refunds", label: "Refunds", icon: "↩" },
  { to: "/reports", label: "Reports", icon: "📊" },
  { to: "/audit-logs", label: "Audit Logs", icon: "📋" },
];

export default function Sidebar() {
  return (
    <aside className="hidden w-64 flex-col bg-navy-900 text-white md:flex">
      <div className="flex h-16 shrink-0 items-center gap-2 border-b border-navy-800 px-5">
        <span className="text-xl leading-none">✈</span>
        <span className="text-base font-semibold leading-none">
          AirplaneSystem
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [
                "flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm font-medium",
                "transition-colors duration-150",
                isActive
                  ? "bg-navy-700 text-white"
                  : "text-navy-300 hover:bg-navy-800 hover:text-white",
              ].join(" ")
            }
          >
            <span className="flex w-4 items-center justify-center text-base leading-none">
              {item.icon}
            </span>
            <span className="leading-none">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}