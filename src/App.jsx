// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import { useEffect, useState } from "react";
// import Analytics from "./components/Analytics";
// // import { useSelector } from "react-redux";


// export default function App() {

//   // FOR FUTURE HMS INTEGRATION (Redux)
//   // const { data } = useSelector((state) => state.userStorage);

//   // TEMP ROLE (Standalone Inventory)
//   const role = localStorage.getItem("role") || "SuperAdmin";

//   const isSuperAdmin = role === "SuperAdmin";
//   const isAdmin = role === "Hostel-Authority";

//   // TEMP HOSTEL FOR ADMIN
//   const adminHostel = localStorage.getItem("hostel") || "H3";



//   const [selectedHostel, setSelectedHostel] = useState(
//     isSuperAdmin ? "" : adminHostel
//   );


//   const [records, setRecords] = useState([]);


//   const [form, setForm] = useState({
//     hostel: "",
//     category: "",
//     item: "",
//     qty: "",
//     unit: "",
//     type: "",
//     toHostel: "",
//   });


//   useEffect(() => {
//     fetch("http://localhost:5000/api/inventory")
//       .then((res) => res.json())
//       .then((data) => setRecords(data))
//       .catch((err) => console.error("Fetch error:", err));
//   }, []);


//   const hostels = ["H1", "H2", "H3", "H4", "H5", "H6", "H7", "H8", "H9", "H10", "H11"];
//   const categories = ["Groceries", "Kitchen Equipment", "Electronic Items", "Furniture", "Cleaning Supplies", "Toiletry Supplies", "Plumbing Materials", "Safety Equipment", "Stationery", "Others",];


//   function handleChange(e) {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   }



//   async function handleSubmit(e) {
//     e.preventDefault();

//     console.log("SAVE CLICKED", form);

//     const finalHostel = isAdmin ? adminHostel : form.hostel;
//     if (form.type === "Transfer" && finalHostel === form.toHostel) {
//       alert("Transfer hostel must be different from source hostel");
//       return;
//     }

//     try {
//       await fetch("http://localhost:5000/api/inventory", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           hostel: finalHostel,
//           category: form.category,
//           item: form.item,
//           qty: form.qty,
//           unit: form.unit,
//           type: form.type,
//           toHostel: form.toHostel,
//         }),
//       });

//       // 🔁 Reload data
//       const res = await fetch("http://localhost:5000/api/inventory");
//       const data = await res.json();
//       setRecords(data);

//       setForm({
//         hostel: "",
//         category: "",
//         item: "",
//         qty: "",
//         type: "",
//         toHostel: "",
//       });
//     } catch (err) {
//       console.error("SAVE ERROR:", err);
//     }
//   }


//   async function deleteRecord(id) {
//     const confirmDelete = window.confirm("Are you sure you want to delete this record?");

//     if (!confirmDelete) return; // user clicked Cancel

//     try {
//       await fetch(`http://localhost:5000/api/inventory/${id}`, {
//         method: "DELETE",
//       });

//       const res = await fetch("http://localhost:5000/api/inventory");
//       const data = await res.json();
//       setRecords(data);
//     } catch (err) {
//       console.error("Delete error:", err);
//     }
//   }

//   const visibleRecords = records.filter((r) => {
//     if (isSuperAdmin) {
//       if (!selectedHostel) return true; // all hostels
//       return r.hostel === selectedHostel || r.to_hostel === selectedHostel;
//     } else {
//       return r.hostel === adminHostel || r.to_hostel === adminHostel;
//     }
//   });


//   // 📊 STOCK CALCULATION
//   const stock = {};
//   visibleRecords.forEach((r) => {
//     const qty = parseInt(r.quantity);
//     const fromKey = `${r.hostel}-${r.category}-${r.item}`;

//     if (r.type === "Purchase") stock[fromKey] = (stock[fromKey] || 0) + qty;
//     else if (r.type === "Issue") stock[fromKey] = (stock[fromKey] || 0) - qty;
//     else if (r.type === "Transfer") {
//       stock[fromKey] = (stock[fromKey] || 0) - qty;

//       if (r.to_hostel) {
//         const toKey = `${r.to_hostel}-${r.category}-${r.item}`;
//         stock[toKey] = (stock[toKey] || 0) + qty;
//       }
//     }
//   });

//   // download excel
//   function downloadExcel() {
//     if (records.length === 0) {
//       alert("No data to download");
//       return;
//     }
//     // json to excel
//     const workbook = XLSX.utils.book_new();

//     // 🔹 Group records by category
//     const categoryMap = {};

//     visibleRecords.forEach((r) => {
//       if (!categoryMap[r.category]) {
//         categoryMap[r.category] = [];
//       }

//       categoryMap[r.category].push({
//         Hostel: r.hostel,
//         Item: r.item,
//         Quantity: r.quantity,
//         Type: r.type,
//         ToHostel: r.to_hostel || "",
//         Date: new Date(r.created_at).toLocaleString(),
//       });
//     });

//     // 🔹 Create one sheet per category
//     Object.keys(categoryMap).forEach((category) => {
//       const worksheet = XLSX.utils.json_to_sheet(categoryMap[category]);
//       XLSX.utils.book_append_sheet(workbook, worksheet, category);
//     });

//     const excelBuffer = XLSX.write(workbook, {
//       bookType: "xlsx",
//       type: "array",
//     });

//     const file = new Blob([excelBuffer], {
//       type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
//     });

//     saveAs(file, "HMS_Inventory_By_Category.xlsx");
//   }


//   return (
//     <div className="min-h-screen bg-slate-100 p-4">
//       <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-lg p-6">
//         <h1 className="text-2xl font-bold text-blue-900 text-center mb-2">
//           HMS Inventory Management System
//         </h1>
//         <p className="text-center text-sm text-gray-600 mb-6">
//           Logged in as:{" "}
//           <b>
//             {isSuperAdmin ? "Super Admin" : `Admin (${adminHostel})`}
//           </b>

//         </p>
//         {/* ✅ SUPER ADMIN HOSTEL FILTER */}
//         {isSuperAdmin && (
//           <div className="mb-4 text-center">
//             <label className="mr-2 font-semibold">View Hostel:</label>
//             <select
//               value={selectedHostel}
//               onChange={(e) => setSelectedHostel(e.target.value)}
//               className="border p-2 rounded"
//             >
//               <option value="">All Hostels</option>
//               {hostels.map((h) => (
//                 <option key={h}>{h}</option>
//               ))}
//             </select>
//           </div>
//         )}


//         <h2 className="text-xl font-semibold text-blue-800 mb-3">Add Inventory Record</h2>

//         <form
//           onSubmit={handleSubmit}
//           className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8"
//         >
//           {/* ✅ HOSTEL FIELD — ROLE BASED */}
//           {isSuperAdmin ? (
//             <select
//               name="hostel"
//               value={form.hostel}
//               onChange={handleChange}
//               required
//               className="border p-2 rounded"
//             >
//               <option value="">From Hostel</option>
//               {hostels.map((h) => (
//                 <option key={h}>{h}</option>
//               ))}
//             </select>
//           ) : (
//             <input
//               value={adminHostel}
//               disabled
//               className="border p-2 rounded bg-gray-100"
//             />
//           )}


//           <select
//             name="category"
//             value={form.category}
//             onChange={handleChange}
//             required
//             className="border p-2 rounded"
//           >
//             <option value="">Select Category</option>
//             {categories.map((c) => (
//               <option key={c}>{c}</option>
//             ))}
//           </select>

//           <input
//             name="item"
//             value={form.item}
//             onChange={handleChange}
//             placeholder="Item Name"
//             required
//             className="border p-2 rounded"
//           />

//           <input
//             name="qty"
//             type="number"
//             value={form.qty}
//             onChange={handleChange}
//             placeholder="Quantity"
//             required
//             className="border p-2 rounded"
//           />

//           <select
//             name="unit"
//             value={form.unit}
//             onChange={handleChange}
//             required
//             className="border p-2 rounded"
//           >
//             <option value="">Select Unit</option>
//             <option>Kg</option>
//             <option>Liter</option>
//             <option>Packet</option>
//             <option>Unit</option>
//             <option>Dozen</option>
//           </select>

//           <select
//             name="type"
//             value={form.type}
//             onChange={handleChange}
//             required
//             className="border p-2 rounded"
//           >
//             <option value="">Select Type</option>
//             <option>Purchase</option>
//             <option>Issue</option>
//             <option>Transfer</option>
//           </select>

//           {form.type === "Transfer" && (
//             <select
//               name="toHostel"
//               value={form.toHostel}
//               onChange={handleChange}
//               required
//               className="border p-2 rounded"
//             >
//               <option value="">Transfer To Hostel</option>
//               {hostels.map((h) => (
//                 <option key={h}>{h}</option>
//               ))}
//             </select>
//           )}

//           <button className="bg-blue-900 text-white rounded p-2 hover:bg-blue-800 col-span-1 sm:col-span-2 lg:col-span-3">
//             Save Record
//           </button>
//         </form>

//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* TRANSACTIONS */}
//           <div>
//             <div className="flex justify-between items-center mb-2">
//               <h2 className="text-lg font-semibold text-blue-800">
//                 Transaction Records
//               </h2>

//               <button
//                 onClick={downloadExcel}
//                 className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
//               >
//                 Download Excel
//               </button>
//             </div>

//             <div className="overflow-x-auto">
//               <table className="w-full border text-sm">
//                 <thead className="bg-blue-100">
//                   <tr>
//                     <th className="border p-2">From</th>
//                     <th className="border p-2">Category</th>
//                     <th className="border p-2">Item</th>
//                     <th className="border p-2">Qty</th>
//                     <th className="border p-2">Unit</th>
//                     <th className="border p-2">Type</th>
//                     <th className="border p-2">To</th>
//                     <th className="border p-2">Date</th>
//                     <th className="border p-2">Del</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {visibleRecords.map((r, i) => (
//                     <tr key={i} className="text-center">
//                       <td className="border p-1">{r.hostel}</td>
//                       <td className="border p-1">{r.category}</td>
//                       <td className="border p-1">{r.item}</td>
//                       <td className="border p-1">{r.quantity}</td>
//                       <td className="border p-1">{r.unit}</td>
//                       <td className="border p-1">{r.type}</td>
//                       <td className="border p-1">{r.to_hostel || "-"}</td>
//                       <td className="border p-1">
//                         {new Date(r.created_at).toLocaleString()}
//                       </td>
//                       <td className="border p-1">
//                         <button
//                           onClick={() => deleteRecord(r.id)}
//                           className="text-red-600 hover:underline"
//                         >
//                           X
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* STOCK SUMMARY */}
//           <div>
//             <h2 className="text-lg font-semibold text-blue-800 mb-2">Current Stock Summary</h2>
//             <div className="overflow-x-auto">
//               <table className="w-full border text-sm">
//                 <thead className="bg-blue-100">
//                   <tr>
//                     <th className="border p-2">Hostel</th>
//                     <th className="border p-2">Category</th>
//                     <th className="border p-2">Item</th>
//                     <th className="border p-2">Qty</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {Object.keys(stock).map((k) => {
//                     const [h, c, i] = k.split("-");
//                     return (
//                       <tr key={k} className="text-center">
//                         <td className="border p-1">{h}</td>
//                         <td className="border p-1">{c}</td>
//                         <td className="border p-1">{i}</td>
//                         <td className="border p-1">{stock[k]}</td>
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       </div>
//       {/* ANALYTICS SECTION */}
//       <div className="mt-10">
//         <h2 className="text-xl font-semibold text-blue-800 mb-4">
//           Inventory Analytics
//         </h2>

//         <Analytics />
//       </div>
//     </div>
//   );
// }


import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";

export default function App() {

  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Login />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/inventory" element={<Inventory />} />

        <Route path="/alerts" element={<Alerts />} />

        <Route path="/reports" element={<Reports />} />

      </Routes>

    </BrowserRouter>
  );
}
