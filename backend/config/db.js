const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  password: "#Simran@2002",
  host: "localhost",
  port: 5432,
  database: "hms_inventory",
});

module.exports = pool;