import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

function Analytics() {

    const [data, setData] = useState([]);

    useEffect(() => {
        fetch("http://localhost:5000/api/analytics/item-usage")
            .then(res => res.json())
            .then(data => setData(data));
    }, []);

    return (
        <div style={{ padding: "20px" }}>
            <h2>Item Usage Analysis</h2>

            <BarChart width={600} height={300} data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="item" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" />
            </BarChart>

        </div>
    );
}

export default Analytics;