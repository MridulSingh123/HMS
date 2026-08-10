import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { getLowStock, getExpiringItems } from "../services/api";


export default function Alerts() {

    const role = localStorage.getItem("role");
    const hostelId = localStorage.getItem("hostelId");
    const selectedHostel = localStorage.getItem("selectedHostel");

    const [lowStockItems, setLowStockItems] = useState([]);
    const [expiringItems, setExpiringItems] = useState([]);


    useEffect(() => {

        let hostelParam = null;

        if (role === "admin") {

            hostelParam = hostelId.replace("H", "");

        } else if (selectedHostel && selectedHostel !== "all") {

            hostelParam = selectedHostel.replace("H", "");

        }
        // LOW STOCK
        getLowStock(hostelParam).then(data => {
            setLowStockItems(data);
        });

        // EXPIRING ITEMS
        getExpiringItems(hostelParam).then(data => {
            setExpiringItems(data);
        });

    }, [role, hostelId, selectedHostel]);

    return (

        <div className="flex">

            <Sidebar />

            <div className="flex-1 bg-gray-100 min-h-screen">

                <Navbar />

                <div className="p-6">

                    <h1 className="text-2xl font-bold mb-6">
                        Inventory Alerts
                    </h1>

                    {/* LOW STOCK ALERTS */}

                    <div className="bg-white p-6 rounded-lg shadow mb-6">

                        <h2 className="text-red-600 font-semibold mb-4">
                            Low Stock Alerts
                        </h2>

                        {lowStockItems.length === 0 ? (

                            <p className="text-gray-500 text-sm">
                                No low stock items
                            </p>

                        ) : (

                            lowStockItems.map(item => {

                                const status =
                                    item.quantity <= item.lowstockalertlevel / 2
                                        ? "critical"
                                        : "warning";

                                return (

                                    <div
                                        key={item.inventoryid}
                                        className="flex justify-between border-b py-3"
                                    >

                                        <div>
                                            <p className="font-semibold">{item.item}</p>
                                            <p className="text-sm text-gray-500">
                                                {item.hostel}
                                            </p>
                                        </div>

                                        <div className="text-right">

                                            <p className="font-semibold">
                                                {item.quantity}
                                            </p>

                                            <p className="text-green-600 text-sm">
                                                Buy {item.recommended_purchase}
                                            </p>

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

                            })

                        )}

                    </div>



                    {/* EXPIRING ITEMS */}

                    <div className="bg-white p-6 rounded-lg shadow">

                        <h2 className="text-orange-600 font-semibold mb-4">
                            Expiring Soon
                        </h2>

                        {expiringItems.length === 0 ? (

                            <p className="text-gray-500 text-sm">
                                No expiring items
                            </p>

                        ) : (

                            expiringItems.map(item => (

                                <div
                                    key={item.inventoryid}
                                    className="flex justify-between border-b py-3"
                                >

                                    <div>
                                        <p className="font-semibold">{item.item}</p>

                                        <p className="text-sm text-gray-500">
                                            {item.hostel}
                                        </p>
                                    </div>

                                    <div className="text-right">

                                        <p>
                                            {item.quantity}
                                        </p>

                                        <p className="text-orange-500 text-sm">
                                            Expires:
                                            {new Date(item.expirydate).toLocaleDateString()}
                                        </p>

                                    </div>

                                </div>

                            ))

                        )}

                    </div>

                </div>

            </div>

        </div>

    );
}