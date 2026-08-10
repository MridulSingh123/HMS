import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
    Legend
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
    Legend
);

import { useEffect, useState } from "react";
import { getTransactions } from "../services/api";


export default function Reports() {

    <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Reports</h1>

        <button className="bg-green-600 text-white px-4 py-2 rounded">
            Export Excel
        </button>
    </div>

    const role = localStorage.getItem("role");
    const hostelId = localStorage.getItem("hostelId");

    const [data, setData] = useState([]);

    const [filters, setFilters] = useState({
        hostel: "all",
        item: "",
        fromDate: "",
        toDate: ""
    });

    const [chartData, setChartData] = useState({
        labels: [],
        datasets: []
    });

    useEffect(() => {
        getTransactions().then(res => {

            let filtered = res;

            if (role === "admin") {
                filtered = res.filter(
                    item => item.from_hostel == hostelId || item.to_hostel == hostelId
                );
            }

            setData(filtered);

        });

        // 🔥 GROUP BY DATE
        const dateMap = {};

        filtered.forEach(item => {
            const date = new Date(item.created_at).toLocaleDateString();

            dateMap[date] = (dateMap[date] || 0) + Number(item.quantity);
        });

        setChartData({
            labels: Object.keys(dateMap),
            datasets: [
                {
                    label: "Transactions",
                    data: Object.values(dateMap),
                    borderColor: "#2563eb",
                    backgroundColor: "#93c5fd",
                    tension: 0.4
                }
            ]
        });
    }, []);
    return (
        <div className="p-6">

            <h1 className="text-2xl font-bold mb-6">Reports</h1>

            {/* Filters */}
            <div className="bg-white p-4 rounded shadow mb-6 flex gap-4 flex-wrap">

                <select
                    className="border p-2 rounded"
                    onChange={(e) =>
                        setFilters({ ...filters, hostel: e.target.value })
                    }
                >
                    <option value="all">All Hostels</option>
                    <option value="H1">H1</option>
                    <option value="H2">H2</option>
                </select>

                <input
                    type="text"
                    placeholder="Item name"
                    className="border p-2 rounded"
                    onChange={(e) =>
                        setFilters({ ...filters, item: e.target.value })
                    }
                />

                <input
                    type="date"
                    className="border p-2 rounded"
                    onChange={(e) =>
                        setFilters({ ...filters, fromDate: e.target.value })
                    }
                />

                <input
                    type="date"
                    className="border p-2 rounded"
                    onChange={(e) =>
                        setFilters({ ...filters, toDate: e.target.value })
                    }
                />

                <button className="bg-blue-600 text-white px-4 py-2 rounded">
                    Generate
                </button>

            </div>

            {/* Table Placeholder */}
            <div className="bg-white p-4 rounded shadow">
                <table className="w-full text-sm">

                    <thead>
                        <tr className="border-b">
                            <th className="text-left p-2">Item</th>
                            <th className="text-left p-2">Type</th>
                            <th className="text-left p-2">Quantity</th>
                            <th className="text-left p-2">From</th>
                            <th className="text-left p-2">To</th>
                            <th className="text-left p-2">Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        {data.map((item, index) => (
                            <tr key={index} className="border-b hover:bg-gray-50">

                                <td className="p-2">{item.item}</td>
                                <td className="p-2">{item.type}</td>
                                <td className="p-2">{item.quantity}</td>
                                <td className="p-2">{item.from_hostel || "-"}</td>
                                <td className="p-2">{item.to_hostel || "-"}</td>
                                <td className="p-2">
                                    {new Date(item.created_at).toLocaleDateString()}
                                </td>

                            </tr>
                        ))}
                    </tbody>

                </table>
            </div>

        </div>
    );
}