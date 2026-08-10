import { Link, useLocation } from "react-router-dom";
import { FaChartPie, FaBoxes, FaFileAlt, FaCog, FaBell } from "react-icons/fa";


export default function Sidebar() {

  const location = useLocation();

  const menu = [
    { name: "Dashboard", path: "/dashboard", icon: <FaChartPie /> },
    { name: "Inventory", path: "/inventory", icon: <FaBoxes /> },
    { name: "Alerts", path: "/alerts", icon: <FaBell /> },
    { name: "Reports", path: "/reports", icon: <FaFileAlt /> },
    { name: "Settings", path: "/settings", icon: <FaCog /> }
  ];

  return (
    <div className="w-64 bg-blue-900 text-white min-h-screen p-6 flex flex-col">

      {/* Logo */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold tracking-wide">HMS</h2>
        <p className="text-sm text-blue-300">Inventory System</p>
      </div>

      {/* Menu */}
      <nav className="flex flex-col gap-2">

        {menu.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200
              ${isActive
                  ? "bg-blue-700 shadow-md"
                  : "hover:bg-blue-800 hover:pl-5"
                }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          );
        })}

      </nav>

      {/* Bottom Section */}
      <div className="mt-auto pt-6 border-t border-blue-700">
        <p className="text-xs text-blue-300">© HMS System</p>
      </div>

    </div>
  );
}