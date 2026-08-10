import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";


// import { useSelector } from "react-redux";


export default function Inventory() {

  // FOR FUTURE HMS INTEGRATION (Redux)
  // const { data } = useSelector((state) => state.userStorage);

  // TEMP ROLE (Standalone Inventory)
  const [stockSummary, setStockSummary] = useState([]);
  const role = localStorage.getItem("role");

  const isSuperAdmin = role === "superadmin";
  const isAdmin = role === "admin";

  // TEMP HOSTEL FOR ADMIN
  const adminHostel = localStorage.getItem("hostelId");



  const [selectedHostel, setSelectedHostel] = useState(
    isSuperAdmin ? "" : adminHostel
  );


  const [records, setRecords] = useState([]);


  const [form, setForm] = useState({
    hostel: "",
    category: "",
    item: "",
    qty: "",
    unit: "",
    type: "",
    toHostel: "",
  });

  const navigate = useNavigate();

  useEffect(() => {

    const role = localStorage.getItem("role");

    if (!role) {
      navigate("/");
    }

  }, [navigate]);


  useEffect(() => {

    fetch("http://localhost:5000/api/inventory")
      .then((res) => res.json())
      .then((data) => {

        setStockSummary(data);

      })
      .catch((err) => console.error("Fetch error:", err));

  }, []);


  const hostels = ["H1", "H2", "H3", "H4", "H5", "H6", "H7", "H8", "H9", "H10", "H11"];
  const categories = ["Groceries", "Kitchen Equipment", "Electronic Items", "Furniture", "Cleaning Supplies", "Toiletry Supplies", "Plumbing Materials", "Safety Equipment", "Stationery", "Others",];


  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }



  async function handleSubmit(e) {

    e.preventDefault();

    const finalHostel = isAdmin ? adminHostel : form.hostel;

    try {

      let url = "";
      let payload = {};

      if (!form.item || !form.qty) {
        alert("Please fill all fields");
        return;
      }

      if (form.type === "Purchase") {

        url = "http://localhost:5000/api/inventory/purchase";

        payload = {
          item: form.item,
          hostelid: finalHostel,
          quantity: parseInt(form.qty, 10),
          unit: form.unit
        };

      }

      else if (form.type === "Issue") {

        url = "http://localhost:5000/api/inventory/issue";

        payload = {
          item: form.item,
          hostelid: finalHostel,
          quantity: parseInt(form.qty, 10)
        };

      }

      else if (form.type === "Transfer") {

        if (finalHostel === form.toHostel) {
          alert("Transfer hostel must be different from source hostel");
          return;
        }

        url = "http://localhost:5000/api/inventory/transfer";

        payload = {
          item: form.item,   // ✅ FIX 1
          fromHostel: finalHostel,
          toHostel: form.toHostel.replace("H", ""),  // ✅ FIX 2
          quantity: parseInt(form.qty, 10)
        };
      }

      await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const res = await fetch("http://localhost:5000/api/inventory");
      const data = await res.json();

      console.log("API DATA:", data); // DEBUG

      if (Array.isArray(data)) {
        setStockSummary(data);
      } else {
        console.error("Invalid data format:", data);
      }

      setShowForm(false);

      setForm(prev => ({
        ...prev,
        item: "",
        qty: "",
        unit: "",
        toHostel: ""
      }));

      console.log("Updated Data:", data);

    } catch (err) {

      console.error("SAVE ERROR:", err);

    }

  }
  async function deleteRecord(id) {
    const confirmDelete = window.confirm("Are you sure you want to delete this record?");

    if (!confirmDelete) return; // user clicked Cancel

    try {
      await fetch(`http://localhost:5000/api/inventory/${id}`, {
        method: "DELETE",
      });

      const res = await fetch("http://localhost:5000/api/inventory");
      const data = await res.json();
      setRecords(data);
    } catch (err) {
      console.error("Delete error:", err);
    }
  }

  const handlePurchase = () => {
    setForm({ ...form, type: "Purchase" });
    setShowForm(true);
  };

  const handleIssue = () => {
    setForm({ ...form, type: "Issue" });
    setShowForm(true);
  };

  const handleTransfer = () => {
    setForm({ ...form, type: "Transfer" });
    setShowForm(true);
  };

  const visibleRecords = records.filter((r) => {
    if (isSuperAdmin) {
      if (!selectedHostel) return true; // all hostels
      return r.hostel === selectedHostel || r.to_hostel === selectedHostel;
    } else {
      return r.hostel === adminHostel || r.to_hostel === adminHostel;
    }
  });


  // // 📊 STOCK CALCULATION
  // const stock = {};
  // visibleRecords.forEach((r) => {
  //   const qty = parseInt(r.quantity);
  //   const fromKey = `${r.hostel}-${r.category}-${r.item}`;

  //   if (r.type === "Purchase") stock[fromKey] = (stock[fromKey] || 0) + qty;
  //   else if (r.type === "Issue") stock[fromKey] = (stock[fromKey] || 0) - qty;
  //   else if (r.type === "Transfer") {
  //     stock[fromKey] = (stock[fromKey] || 0) - qty;

  //     if (r.to_hostel) {
  //       const toKey = `${r.to_hostel}-${r.category}-${r.item}`;
  //       stock[toKey] = (stock[toKey] || 0) + qty;
  //     }
  //   }
  // });

  // download excel
  function downloadExcel() {
    if (records.length === 0) {
      alert("No data to download");
      return;
    }
    // json to excel
    const workbook = XLSX.utils.book_new();

    // 🔹 Group records by category
    const categoryMap = {};

    visibleRecords.forEach((r) => {
      if (!categoryMap[r.category]) {
        categoryMap[r.category] = [];
      }

      categoryMap[r.category].push({
        Hostel: r.hostel,
        Item: r.item,
        Quantity: r.quantity,
        Type: r.type,
        ToHostel: r.to_hostel || "",
        Date: new Date(r.created_at).toLocaleString(),
      });
    });

    // 🔹 Create one sheet per category
    Object.keys(categoryMap).forEach((category) => {
      const worksheet = XLSX.utils.json_to_sheet(categoryMap[category]);
      XLSX.utils.book_append_sheet(workbook, worksheet, category);
    });

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(file, "HMS_Inventory_By_Category.xlsx");
  }

  const [showForm, setShowForm] = useState(false);
  return (
    <div className="flex">
      <Sidebar />

      <div className="min-h-screen bg-slate-100 p-4">
        <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-lg p-6">
          <h1 className="text-2xl font-bold mb-4">
            Inventory Management
          </h1>
          <p className="text-center text-sm text-gray-600 mb-6">
            Logged in as:{" "}
            <b>
              {isSuperAdmin ? "Super Admin" : `Admin (${adminHostel})`}
            </b>

          </p>
          {/* ✅ SUPER ADMIN HOSTEL FILTER */}
          <div className="flex gap-4 mb-6">

            <input
              type="text"
              placeholder="Search item..."
              className="border p-2 rounded w-64"
            />

            {isSuperAdmin && (
              <select
                value={selectedHostel}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedHostel(value);
                }}
                className="border p-2 rounded"
              >
                <option value="">All Hostels</option>
                {hostels.map(h => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            )}

          </div>

          <div className="flex gap-4 mb-6">

            <button
              onClick={handlePurchase}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              + Purchase
            </button>


            <button
              onClick={handleIssue}
              className="bg-yellow-500 text-white px-4 py-2 rounded"
            >
              Issue
            </button>

            <button
              onClick={handleTransfer}
              className="bg-purple-600 text-white px-4 py-2 rounded"
            >
              Transfer
            </button>

          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="bg-white border shadow-sm p-4 rounded-lg mb-6 flex flex-wrap gap-3 items-center">

              <h2 className="font-bold mb-3">{form.type} Item</h2>

              {!isAdmin && (
                <select name="hostel" onChange={handleChange} className="border p-2 mr-2">
                  <option value="">Select Hostel</option>
                  {hostels.map(h => <option key={h}>{h}</option>)}
                </select>
              )}

              {/* <select name="category" onChange={handleChange} className="border p-2 mr-2">
                <option value="">Category</option>
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>  */}

              <input
                type="text"
                name="item"
                placeholder="Item Name"
                onChange={handleChange}
                className="border p-2 mr-2"
              />

              <input
                type="number"
                name="qty"
                placeholder="Quantity"
                onChange={handleChange}
                className="border p-2 mr-2"
              />

              {form.type === "Purchase" && (
                <input
                  type="text"
                  name="unit"
                  placeholder="Unit (kg, pcs)"
                  onChange={handleChange}
                  className="border p-2 mr-2"
                />
              )}

              {form.type === "Transfer" && (
                <select name="toHostel" onChange={handleChange} className="border p-2 mr-2">
                  <option value="">To Hostel</option>
                  {hostels.map(h => <option key={h}>{h}</option>)}
                </select>
              )}

              <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">
                Submit
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="ml-2 bg-gray-500 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>

            </form>
          )}

          <h2 className="text-lg font-semibold mb-2">Inventory List</h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* STOCK SUMMARY */}
            <div className="bg-white rounded-lg shadow overflow-hidden">

              <table className="w-full border-collapse">

                <thead className="bg-gray-200">
                  <tr>
                    <th className="p-3 text-left">Item</th>
                    <th className="p-3 text-left">Type</th>
                    <th className="p-3 text-left">Hostel</th>
                    <th className="p-3 text-left">Stock</th>
                    <th className="p-3 text-left">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {stockSummary.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center p-4">
                        No data available
                      </td>
                    </tr>
                  ) : (
                    stockSummary
                      .filter((item) => {
                        if (role === "superadmin") {
                          return true;
                        } else {
                          return item.hostel === "H" + adminHostel;
                        }
                      })
                      .map((item, i) => {

                        const status =
                          item.quantity <= 10
                            ? "critical"
                            : item.quantity <= 20
                              ? "low"
                              : "good";

                        return (
                          <tr key={i} className="border-b hover:bg-gray-50">
                            <td className="p-3">{item.item}</td>
                            <td className="p-3">Purchase</td>
                            <td className="p-3">{item.hostel}</td>
                            <td className="p-3">{item.quantity}</td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-1 rounded text-xs ${status === "critical"
                                  ? "bg-red-100 text-red-600"
                                  : status === "low"
                                    ? "bg-yellow-100 text-yellow-600"
                                    : "bg-green-100 text-green-600"
                                  }`}
                              >
                                {status}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>

              </table>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
