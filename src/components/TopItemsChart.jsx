import { BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { useEffect, useState } from "react";
import { getTopItems } from "../services/api";
import { ResponsiveContainer } from "recharts";

export default function TopItemsChart({ hostel }) {

  const [data, setData] = useState([]);

  useEffect(() => {

    const hostelId =
      hostel === "all"
        ? null
        : hostel?.replace("H", "");

    getTopItems(hostelId).then(res => {

      const formatted = res.map(r => ({
        item: r.item,
        total: parseInt(r.total || 0)
      }));

      setData(formatted);

    });

  }, [hostel]);

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data}>

        <XAxis dataKey="item" />

        <YAxis />

        <Tooltip />

        <Bar dataKey="total" fill="#2563eb" />

      </BarChart>
    </ResponsiveContainer>

  );

}