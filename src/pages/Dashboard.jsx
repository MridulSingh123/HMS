import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StockChart from "../components/StockCharts";
import { useEffect, useState } from "react";
import { getInventory, getExpiringItems } from "../services/api";
import { FaBoxes, FaExclamationTriangle, FaShoppingCart } from "react-icons/fa";
import CategoryChart from "../components/CategoryChart";
import { useNavigate } from "react-router-dom";
import TopItemsChart from "../components/TopItemsChart";
import { getLowStock } from "../services/api";
import { getRecentPurchases } from "../services/api";
import BarChart from "../components/BarChart";




export default function Dashboard() {
  const role = localStorage.getItem("role");
  const name = localStorage.getItem("userName");
  const hostelId = localStorage.getItem("hostelId");
  const [expiringItems, setExpiringItems] = useState([]);
  const [selectedHostel, setSelectedHostel] = useState(
    localStorage.getItem("selectedHostel") || "all"
  );


  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    lowStock: 0,
    demand: 0
  });

  useEffect(() => {

    const role = localStorage.getItem("role");

    if (!role) {
      navigate("/");
    }

  }, [navigate]);


  useEffect(() => {

    let hostelParam = null;

    if (role === "admin") {
      hostelParam = hostelId.replace("H", "");
    } else if (selectedHostel !== "all") {
      hostelParam = selectedHostel.replace("H", "");
    }

    getInventory().then(data => {

      let filteredData = data;

      if (role === "admin") {

        filteredData = data.filter(item => item.hostelid == hostelId);

      } else if (selectedHostel !== "all") {

        const hostelNumber = selectedHostel.replace("H", "");

        filteredData = data.filter(item => item.hostelid == hostelNumber);

      }

      setInventory(filteredData);

      const total = filteredData.length;

      const lowStockList = filteredData.filter(i => i.quantity < 10);

      const lowStock = lowStockList.length;

      const demand = filteredData
        .filter(i => i.type === "Issue")
        .reduce((sum, i) => sum + Number(i.quantity), 0);

      setStats({
        total,
        lowStock,
        demand
      });

    });


    // RECENT PURCHASES API
    getRecentPurchases(hostelParam).then(data => {
      setTransactions(data);
    });


    // LOW STOCK API
    getLowStock(hostelParam).then(data => {
      setLowStockItems(data);
    });


    // EXPIRING ITEMS API
    getExpiringItems(hostelParam).then(data => {
      setExpiringItems(data);
    });


  }, [selectedHostel, role, hostelId]);

  const hostels = ["H1", "H2", "H3", "H4", "H5", "H6", "H7", "H8"];

  return (

    <div className="flex">

      <Sidebar />

      <div className="flex-1 bg-gray-100 min-h-screen">

        <Navbar />

        <div className="p-6">


          <h1 className="text-2xl font-bold mb-1">
            Dashboard
          </h1>

          <p className="text-gray-500 mb-6">
            Welcome back, {name} 👋
          </p>

          {role === "superadmin" && selectedHostel !== "all" && (
            <p className="text-sm text-blue-600 mb-4">
              Viewing Hostel: {selectedHostel}
            </p>
          )}

          {role === "superadmin" && (

            <div className="mb-6">

              <label className="mr-2 font-semibold">Filter Hostel:</label>

              <select
                value={selectedHostel}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedHostel(value);
                  localStorage.setItem("selectedHostel", value);
                }}
                className="border px-3 py-1 rounded"
              >

                <option value="all">All Hostels</option>

                {hostels.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}

              </select>

            </div>

          )}



          {/* KPI Cards */}

          <div className="grid grid-cols-3 gap-6 mb-8">



            <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white p-6 rounded-xl shadow flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Total Inventory</p>
                <h2 className="text-3xl font-bold">{stats.total}</h2>
              </div>
              <div className="bg-white/20 p-3 rounded-lg">
                <FaBoxes className="text-2xl" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-xl shadow flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Low Stock Alerts</p>
                <h2 className="text-3xl font-bold">{stats.lowStock}</h2>
              </div>
              <div className="bg-white/20 p-3 rounded-lg">
                <FaExclamationTriangle className="text-2xl" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl shadow flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Today's Demand</p>
                <h2 className="text-3xl font-bold">{stats.demand}</h2>
              </div>
              <div className="bg-white/20 p-3 rounded-lg">
                <FaShoppingCart className="text-2xl" />
              </div>
            </div>



          </div>

          {/* Charts Section */}

          {/* ROW 1 */}

          {role === "superadmin" ? (

            <div className="bg-white p-6 rounded-lg shadow mb-6">

              <h2 className="font-semibold mb-4">
                Stock Levels across Hostels
              </h2>

              <StockChart hostel={selectedHostel} />

            </div>

          ) : (

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

              <div className="bg-white p-6 rounded-lg shadow">

                <h2 className="font-semibold mb-4">
                  Inventory by Category
                </h2>

                <BarChart hostel={selectedHostel} />
              </div>

              <div className="bg-white p-6 rounded-lg shadow">

                <h2 className="font-semibold mb-4">
                  Category Distribution
                </h2>

                <CategoryChart />

              </div>

            </div>

          )}

          {/* ROW 2 */}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

            <div className="bg-white p-6 rounded-lg shadow">

              <h2 className="font-semibold mb-4">
                Top Consumed Items
              </h2>

              <TopItemsChart hostel={selectedHostel} />

            </div>

            <div className="bg-white p-6 rounded-lg shadow">

              <h2 className="font-semibold mb-4">
                Recent Purchases
              </h2>

              {transactions.length === 0 ? (
                <p className="text-gray-500 text-sm">No recent purchases</p>
              ) : (
                transactions.map((t, index) => (
                  <div key={index} className="flex justify-between border-b py-3">

                    <div>
                      <p className="font-semibold">{t.item}</p>

                      <p className="text-sm text-gray-500">
                        {new Date(t.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    <p className="font-semibold">
                      {t.quantity}
                    </p>

                  </div>
                ))
              )}

            </div>

          </div>

          {/* ROW 3 */}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

            {/* LOW STOCK */}

            <div className="bg-white p-6 rounded-lg shadow">

              <h2 className="font-semibold mb-4 text-red-600">
                Low Stock Alerts
              </h2>


              {lowStockItems.map((item) => {

                const status =
                  item.quantity <= item.lowstockalertlevel / 2
                    ? "critical"
                    : "warning";

                return (

                  <div key={item.inventoryid} className="flex justify-between border-b py-3">

                    <div>
                      <p className="font-semibold">{item.item}</p>
                      <p className="text-sm text-gray-500">{item.hostel}</p>
                    </div>

                    <div className="flex gap-3 items-center">

                      <span>{item.quantity} {item.unit}</span>

                      <span
                        className={`px-2 py-1 text-xs rounded-full ${status === "critical"
                          ? "bg-red-100 text-red-600"
                          : "bg-yellow-100 text-yellow-600"
                          }`}
                      >
                        {status}
                      </span>

                    </div>

                  </div>

                );

              })}

            </div>


            {/* EXPIRING */}

            <div className="bg-white p-6 rounded-lg shadow">

              <h2 className="font-semibold mb-4 text-orange-600">
                Expiring Soon
              </h2>

              {expiringItems.map((item) => (

                <div key={item.inventoryid} className="flex justify-between border-b py-3">

                  <div>
                    <p className="font-semibold">{item.item}</p>
                    <p className="text-sm text-gray-500">
                      {role === "superadmin" ? item.hostel : ""}
                    </p>
                  </div>

                  <div className="text-right">

                    <p>{item.quantity} {item.unit}</p>

                    <p className="text-orange-500 text-sm">
                      Expires: {new Date(item.expirydate).toLocaleDateString()}
                    </p>

                  </div>

                </div>

              ))}

            </div>

          </div>


        </div>



      </div>

    </div>



  );
}