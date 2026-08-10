const pool = require("../config/db");

// ADD INVENTORY
// exports.addInventory = async (req, res) => {
//   try {

//     const { itemid, hostelid, quantity, unit } = req.body;

//     await pool.query(
//       `INSERT INTO inventory (itemid, hostelid, quantity, unit, stockstatus)
//        VALUES ($1,$2,$3,$4,$5)`,
//       [itemid, hostelid, quantity, unit, "Good"]
//     );

//     res.json({ message: "Inventory added successfully" });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Insert failed" });
//   }
// };



// FETCH INVENTORY
exports.getInventory = async (req, res) => {
  try {

    const result = await pool.query(`
      SELECT i.inventoryid, it.name AS item, h.name AS hostel,
             i.quantity, i.unit, i.stockstatus
      FROM inventory i
      JOIN items it ON it.itemid = i.itemid
      JOIN hostels h ON h.hostelid = i.hostelid
      ORDER BY i.inventoryid DESC
    `);

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fetch failed" });
  }
};



// DELETE INVENTORY
exports.deleteInventory = async (req, res) => {
  try {

    const { id } = req.params;

    await pool.query(
      "DELETE FROM inventory WHERE inventoryid=$1",
      [id]
    );

    res.json({ message: "Record deleted" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Delete failed" });
  }
};

// Transfer inventory between hostels
exports.transferStock = async (req, res) => {

  try {

    const { item, fromHostel, toHostel, quantity } = req.body;

    // 🔍 Convert item name → itemid
    const itemResult = await pool.query(
      "SELECT itemid FROM items WHERE LOWER(name) = LOWER($1)",
      [item.trim()]
    );

    if (itemResult.rows.length === 0) {
      return res.status(400).json({ error: "Item not found" });
    }

    const itemid = itemResult.rows[0].itemid;

    // Convert quantity to number to prevent string concatenation
    const qty = parseInt(quantity, 10);

    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: "Invalid quantity" });
    }

    // Get hostel names from hostelid
    const fromHostelResult = await pool.query(
      "SELECT name FROM hostels WHERE hostelid=$1",
      [fromHostel]
    );

    const toHostelResult = await pool.query(
      "SELECT name FROM hostels WHERE hostelid=$1",
      [toHostel]
    );

    if (fromHostelResult.rows.length === 0 || toHostelResult.rows.length === 0) {
      return res.status(400).json({ error: "Hostel not found" });
    }

    const fromHostelName = fromHostelResult.rows[0].name;
    const toHostelName = toHostelResult.rows[0].name;

    const stockCheck = await pool.query(
      `SELECT quantity FROM inventory
       WHERE itemid=$1 AND hostelid=$2`,
      [itemid, fromHostel]
    );

    if (stockCheck.rows.length === 0) {
      return res.status(400).json({ error: "Item not found in source hostel" });
    }

    const currentStock = stockCheck.rows[0].quantity;

    if (currentStock < qty) {
      return res.status(400).json({ error: "Not enough stock to transfer" });
    }

    await pool.query(
      `UPDATE inventory
       SET quantity = quantity - $1
       WHERE itemid=$2 AND hostelid=$3`,
      [qty, itemid, fromHostel]
    );

    await pool.query(
      `UPDATE inventory
       SET quantity = quantity + $1
       WHERE itemid=$2 AND hostelid=$3`,
      [qty, itemid, toHostel]
    );

    await pool.query(
      `INSERT INTO inventory_transactions
       (itemid,type,quantity,from_hostel,to_hostel,created_at)
       VALUES ($1,'Transfer',$2,$3,$4,NOW())`,
      [itemid, qty, fromHostel, toHostel]
    );

    res.json({ message: "Stock transferred successfully" });

  } catch (err) {

    console.error(err);
    res.status(500).json({ error: "Transfer failed" });

  }

};

exports.getTransactions = async (req, res) => {

  try {

    const result = await pool.query(
      `SELECT * FROM inventory_transactions 
       ORDER BY created_at DESC`
    );

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }

};

// PURCHASE STOCK
exports.purchaseStock = async (req, res) => {
  try {

    const { item, hostelid, quantity, unit } = req.body;

    // Convert quantity to number to prevent string concatenation
    const qty = parseInt(quantity, 10);

    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: "Invalid quantity" });
    }

    // Get hostel name from hostelid
    const hostelResult = await pool.query(
      "SELECT name FROM hostels WHERE hostelid=$1",
      [hostelid]
    );

    if (hostelResult.rows.length === 0) {
      return res.status(400).json({ error: "Hostel not found" });
    }

    const hostelName = hostelResult.rows[0].name;

    // 🔍 1. Check if item exists
    const itemResult = await pool.query(
      "SELECT itemid FROM items WHERE LOWER(name) = LOWER($1)",
      [item.trim()]
    );

    let itemid;

    // ➕ 2. If NOT exists → create it
    if (itemResult.rows.length === 0) {

      const newItem = await pool.query(
        `INSERT INTO items (name, unit, categoryid, subcategoryid, lowstockalertlevel)
        VALUES ($1, $2, 1, 1, 10)
        RETURNING itemid`,
        [item, unit]
      );

      itemid = newItem.rows[0].itemid;

    } else {
      itemid = itemResult.rows[0].itemid;
    }

    // 🔍 3. Check inventory
    const existing = await pool.query(
      `SELECT * FROM inventory WHERE itemid=$1 AND hostelid=$2`,
      [itemid, hostelid]
    );

    if (existing.rows.length > 0) {

      await pool.query(
        `UPDATE inventory
         SET quantity = quantity + $1
         WHERE itemid=$2 AND hostelid=$3`,
        [qty, itemid, hostelid]
      );

    } else {

      await pool.query(
        `INSERT INTO inventory(itemid, hostelid, quantity, unit, stockstatus)
         VALUES ($1,$2,$3,$4,'Good')`,
        [itemid, hostelid, qty, unit]
      );

    }

    // 🧾 Transaction
    await pool.query(
      `INSERT INTO inventory_transactions
       (itemid,type,quantity,from_hostel,to_hostel,created_at)
       VALUES ($1,'Purchase',$2,$3,NULL,NOW())`,
      [itemid, qty, hostelName]
    );

    res.json({ message: "Purchase successful" });

  } catch (err) {
    console.error("PURCHASE ERROR:", err);
    res.status(500).json({ error: "Purchase failed" });
  }
};

// ISSUE STOCK
exports.issueStock = async (req, res) => {
  console.log("ISSUE BODY:", req.body);

  try {

    const { item, hostelid, quantity } = req.body;

    // Convert quantity to number to prevent string concatenation
    const qty = parseInt(quantity, 10);

    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: "Invalid quantity" });
    }

    // Get hostel name from hostelid
    const hostelResult = await pool.query(
      "SELECT name FROM hostels WHERE hostelid=$1",
      [hostelid]
    );

    if (hostelResult.rows.length === 0) {
      return res.status(400).json({ error: "Hostel not found" });
    }

    const hostelName = hostelResult.rows[0].name;

    // 🔍 Convert item name → itemid
    const itemResult = await pool.query(
      "SELECT itemid FROM items WHERE LOWER(name) = LOWER($1)",
      [item.trim()]
    );

    if (itemResult.rows.length === 0) {
      return res.status(400).json({ error: "Item not found" });
    }

    const itemid = itemResult.rows[0].itemid;

    const stockCheck = await pool.query(
      `SELECT quantity FROM inventory
       WHERE itemid=$1 AND hostelid=$2`,
      [itemid, hostelid]
    );

    if (stockCheck.rows.length === 0) {
      return res.status(400).json({ error: "Item not found in inventory" });
    }

    const currentStock = stockCheck.rows[0].quantity;

    if (currentStock < qty) {
      return res.status(400).json({ error: "Not enough stock available" });
    }

    await pool.query(
      `UPDATE inventory
       SET quantity = quantity - $1
       WHERE itemid=$2 AND hostelid=$3`,
      [qty, itemid, hostelid]
    );

    await pool.query(
      `INSERT INTO usage
       (itemid,hostelid,quantityused,unit,usagedate)
       VALUES ($1,$2,$3,'kg',NOW())`,
      [itemid, hostelid, qty]
    );

    await pool.query(
      `INSERT INTO inventory_transactions
       (itemid,type,quantity,from_hostel,to_hostel,created_at)
       VALUES ($1,'Issue',$2,$3,NULL,NOW())`,
      [itemid, qty, hostelName]
    );

    res.json({ message: "Stock issued successfully" });

  } catch (err) {

    console.error(err);
    res.status(500).json({ error: "Issue failed" });

  }

};