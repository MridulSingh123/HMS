const pool = require("../config/db");

//Item Usage Analytics
exports.itemUsage = async (req, res) => {

    try {

        const hostelId = req.query.hostelId || null;

        const result = await pool.query(
            `
            SELECT i.name AS item,
            COALESCE(SUM(u.quantityused),0)::INT AS total
            FROM usage u
            JOIN items i ON i.itemid = u.itemid
            WHERE ($1::int IS NULL OR u.hostelid = $1)
            GROUP BY i.name
            `,
            [hostelId]
        );

        res.json(result.rows);

    } catch (err) {
        console.error(err);
    }

};

//Hostel Usage Analytics
exports.hostelUsage = async (req, res) => {

    try {

        const hostelId = req.query.hostelId || null;

        const result = await pool.query(
            `
            SELECT h.name AS hostel,
            COALESCE(SUM(u.quantityused),0)::INT AS total
            FROM usage u
            JOIN hostels h ON h.hostelid = u.hostelid
            WHERE ($1::int IS NULL OR u.hostelid = $1)
            GROUP BY h.name
            `,
            [hostelId]
        );

        res.json(result.rows);

    } catch (err) {
        console.error(err);
    }

};

//Category Usage Analytics
// 
exports.categoryUsage = async (req, res) => {

    try {

        const hostelId = req.query.hostelId || null;

        const result = await pool.query(
            `
      SELECT 
      c.name AS category,
      COALESCE(SUM(u.quantityused),0) AS total
      FROM categories c
      LEFT JOIN items i ON i.categoryid = c.categoryid
      LEFT JOIN usage u 
      ON u.itemid = i.itemid
      AND ($1::int IS NULL OR u.hostelid = $1)
      GROUP BY c.name
      ORDER BY total DESC
      `,
            [hostelId]
        );

        res.json(result.rows);

    } catch (err) {

        console.error(err);

    }

};

//low stock analytics can be added here in future
exports.lowStockAlerts = async (req, res) => {

    try {

        const hostelId = req.query.hostelId || null;

        const result = await pool.query(
            `
        SELECT 
        i.inventoryid,
        it.name AS item,
        h.name AS hostel,
        i.quantity,
        it.lowstockalertlevel,
        (it.lowstockalertlevel * 2 - i.quantity) AS recommended_purchase
        FROM inventory i
        JOIN items it ON it.itemid = i.itemid
        JOIN hostels h ON h.hostelid = i.hostelid
        WHERE i.quantity <= it.lowstockalertlevel
        AND ($1::int IS NULL OR i.hostelid = $1)
        ORDER BY i.quantity ASC
        `,
            [hostelId]
        );

        res.json(result.rows);

    } catch (err) {

        console.error(err);
        res.status(500).json({ error: "Low stock query failed" });

    }

};

//expiry analytics can be added here in future
exports.expiringSoon = async (req, res) => {

  try {

    const hostelId = req.query.hostelId;

    let query = `
      SELECT 
        i.inventoryid,
        it.name AS item,
        h.name AS hostel,
        i.quantity,
        i.expirydate
      FROM inventory i
      JOIN items it ON it.itemid = i.itemid
      JOIN hostels h ON h.hostelid = i.hostelid
      WHERE i.expirydate <= CURRENT_DATE + INTERVAL '30 days'
    `;

    let params = [];

    if (hostelId) {
      query += ` AND i.hostelid = $1`;
      params.push(hostelId);
    }

    query += ` ORDER BY i.expirydate`;

    const result = await pool.query(query, params);

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Expiring query failed" });
  }

};


//Top 5 Most Consumed Items
exports.topConsumedItems = async (req, res) => {

    try {

        const hostelId = req.query.hostelId || null;

        // convert 1 -> H1
        const hostelCode = hostelId ? `H${hostelId}` : null;

        const result = await pool.query(
            `
            SELECT 
            i.name AS item,
            COALESCE(SUM(t.quantity),0) AS total
            FROM inventory_transactions t
            JOIN items i ON i.itemid = t.itemid
            WHERE t.type='Issue'
            AND ($1::text IS NULL OR t.from_hostel=$1)
            GROUP BY i.name
            ORDER BY total DESC
            LIMIT 5
`,
            [hostelCode]
        );

        res.json(result.rows);

    } catch (err) {

        console.error(err);

    }

};

// Stock Chart Data
exports.getStockChart = async (req, res) => {

    try {

        const hostelId = req.query.hostelId || null;

        const result = await pool.query(
            `
      SELECT 
        h.name AS hostel,
        COALESCE(SUM(i.quantity),0)::INT AS stock
      FROM inventory i
      JOIN hostels h ON h.hostelid = i.hostelid
      WHERE ($1::int IS NULL OR i.hostelid = $1)
      GROUP BY h.name
      ORDER BY h.name
      `,
            [hostelId]
        );

        res.json(result.rows);

    } catch (err) {

        console.error(err);
        res.status(500).json({ error: "Stock chart failed" });

    }

};

//recent purchase
exports.recentPurchases = async (req, res) => {

    try {

        const hostelId = req.query.hostelId || null;

        const hostelCode = hostelId ? `H${hostelId}` : null;

        const result = await pool.query(
            `
      SELECT 
      i.name AS item,
      t.quantity,
      t.created_at
      FROM inventory_transactions t
      JOIN items i ON i.itemid = t.itemid
      WHERE t.type = 'Purchase'
      AND ($1::text IS NULL OR t.from_hostel = $1)
      ORDER BY t.created_at DESC
      LIMIT 5
      `,
            [hostelCode]
        );

        res.json(result.rows);

    } catch (err) {

        console.error(err);

    }

};