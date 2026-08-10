import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from "chart.js";

ChartJS.register(
    CategoryScale,   // 🔥 THIS FIXES YOUR ERROR
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

import { Bar } from "react-chartjs-2";
import { useEffect, useState } from "react";
import { getCategoryUsage } from "../services/api";

export default function BarChart({ hostel }) {

    const options = {
        responsive: true,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: "#111827",
                titleColor: "#fff",
                bodyColor: "#fff",
                padding: 10
            }
        },
        scales: {
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    color: "#374151",
                    font: {
                        size: 12,
                        weight: "500"
                    }
                }
            },
            y: {
                grid: {
                    color: "#e5e7eb"
                },
                ticks: {
                    color: "#6b7280"
                }
            }
        }
    };

    const [data, setData] = useState({
        labels: [],
        datasets: [
            {
                label: "Stock",
                data: []
            }
        ]
    });

    useEffect(() => {

        const hostelId =
            hostel === "all"
                ? null
                : hostel?.replace("H", "");

        getCategoryUsage(hostelId).then(res => {

            if (!res || res.length === 0) {
                return;
            }

            const labels = res.map(item => item.category);
            const values = res.map(item => Number(item.total || 0));

            setData({
                labels: labels,
                datasets: [
                    {
                        label: "Stock Quantity",
                        data: values,
                        backgroundColor: [
                            "#2563eb",
                            "#16a34a",
                            "#f59e0b",
                            "#ef4444",
                            "#9333ea",
                            "#0ea5e9"
                        ],
                        borderRadius: 8
                    }
                ]
            });

        });

    }, [hostel]);

    <h2 className="text-lg font-semibold mb-4">
        Inventory by Category
    </h2>

    if (!data || !data.datasets) return <p>Loading...</p>;

    return <Bar data={data} options={options} />;

}