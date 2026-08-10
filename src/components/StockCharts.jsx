// import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

// export default function StockChart() {

//   const data = [
//     { hostel: "H1", stock: 500 },
//     { hostel: "H2", stock: 540 },
//     { hostel: "H3", stock: 560 },
//     { hostel: "H4", stock: 450 },
//     { hostel: "H5", stock: 500 },
//     { hostel: "H6", stock: 600 },
//     { hostel: "H7", stock: 390 },
//     { hostel: "H8", stock: 550 }
//   ];

//   return (
//     <BarChart width={500} height={250} data={data}>
//       <CartesianGrid strokeDasharray="3 3" />
//       <XAxis dataKey="hostel" />
//       <YAxis />
//       <Tooltip />
//       <Bar dataKey="stock" fill="#1e3a8a" />
//     </BarChart>
//   );
// }

import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useEffect, useState } from "react";
import { getStockChart } from "../services/api";
import { ResponsiveContainer } from "recharts";

export default function StockChart({ hostel }) {

  const [data, setData] = useState([]);

  useEffect(() => {

    const hostelId =
      hostel === "all"
        ? null
        : hostel.replace("H", "");

    getStockChart(hostelId).then(res => {
      setData(res);
    });

  }, [hostel]);

  return (
    <ResponsiveContainer width="100%" height={250}>
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="hostel" />
      <YAxis />
      <Tooltip />
      <Bar dataKey="stock" fill="#1e3a8a" />
    </BarChart>
    </ResponsiveContainer>
  );
}