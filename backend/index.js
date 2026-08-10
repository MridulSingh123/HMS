// const express = require("express");
// const cors = require("cors");
// const { Pool } = require("pg");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // 🔑 PostgreSQL Connection
// const pool = new Pool({
//   user: "postgres",
//   password: "#Simran@2002",
//   host: "localhost",
//   port: 5432,
//   database: "hms_inventory",
// });

// // ✅ Test API
// app.get("/", (req, res) => {
//   res.send("HMS Backend Running");
// });

// // ✅ ADD INVENTORY RECORD
// app.post("/api/inventory", async (req, res) => {
//   try {
//     const { hostel, category, item, qty, unit, type, toHostel } = req.body;

//     await pool.query(
//       `INSERT INTO inventory 
//       (itemid, hostelid, quantity, unit, stockstatus)
//       VALUES ($1,$2,$3,$4,$5)`,
//       [item, hostel, qty, unit, "Good"]
//     );

//     res.status(201).json({ message: "Inventory record saved" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Database insert failed" });
//   }
// });

// // ✅ FETCH ALL INVENTORY RECORDS
// app.get("/api/inventory", async (req, res) => {
//   try {
//     const result = await pool.query(
//       "SELECT * FROM inventory ORDER BY inventoryid DESC"
//     );
//     res.json(result.rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Database fetch failed" });
//   }
// });

// // ❌ DELETE INVENTORY RECORD
// app.delete("/api/inventory/:id", async (req, res) => {
//   try {
//     const { id } = req.params;

//     await pool.query(
//       "DELETE FROM inventory WHERE inventoryid = $1",
//       [id]
//     );

//     res.json({ message: "Record deleted" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Delete failed" });
//   }
// });

// //For Analytics: Item Usage
// app.get("/api/analytics/item-usage", async (req, res) => {
//   try {
//     const result = await pool.query(`
//       SELECT i.name, SUM(u.quantityused) AS total
//       FROM usage u
//       JOIN items i ON i.itemid = u.itemid
//       GROUP BY i.name
//       ORDER BY total DESC
//     `);

//     res.json(result.rows);

//   } catch (err) {
//     console.error(err);
//   }
// });


// //For Analytics: Hostel Usage
// app.get("/api/analytics/hostel-usage", async (req, res) => {
//   try {

//     const result = await pool.query(`
//       SELECT h.name, SUM(u.quantityused) AS total
//       FROM usage u
//       JOIN hostels h ON h.hostelid = u.hostelid
//       GROUP BY h.name
//     `);

//     res.json(result.rows);

//   } catch (err) {
//     console.error(err);
//   }
// });

// //For Analytics: Category Usage
// app.get("/api/analytics/category-usage", async (req, res) => {
//   try {

//     const result = await pool.query(`
//       SELECT c.name, SUM(u.quantityused) AS total
//       FROM usage u
//       JOIN items i ON i.itemid = u.itemid
//       JOIN categories c ON c.categoryid = i.categoryid
//       GROUP BY c.name
//     `);

//     res.json(result.rows);

//   } catch (err) {
//     console.error(err);
//   }
// });


// // ▶ Start Server
// app.listen(5000, () => {
//   console.log("Server running on http://localhost:5000");
// });

const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");

const inventoryRoutes = require("./routes/inventoryRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("HMS Backend Running");
});


app.use("/api", inventoryRoutes);
app.use("/api", analyticsRoutes);
app.use("/api", authRoutes);


app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});