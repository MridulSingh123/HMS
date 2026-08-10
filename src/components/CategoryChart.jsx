import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { useEffect, useState } from "react";
import { getCategoryUsage } from "../services/api";
import { ResponsiveContainer } from "recharts";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#ef4444", "#9333ea", "#0ea5e9"];

export default function CategoryChart({ hostel }) {

  const [data, setData] = useState([]);

  useEffect(() => {

    const hostelId =
      hostel === "all"
        ? null
        : hostel?.replace("H", "");

    getCategoryUsage(hostelId).then(res => {

      if (!res || res.length === 0) {
        setData([]);
        return;
      }

      const formatted = res.map(item => ({
        name: item.category,
        value: Number(item.total || 0)
      }));

      setData(formatted);

    });

  }, [hostel]);

  if (!data || data.length === 0) {
    return <p className="text-gray-500 text-sm">No category data available</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart width={350} height={250}>

        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          outerRadius={90}
          label
        >

          {data.map((entry, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}

        </Pie>


        <Tooltip />
        <Legend />

      </PieChart>
    </ResponsiveContainer>

  );
}