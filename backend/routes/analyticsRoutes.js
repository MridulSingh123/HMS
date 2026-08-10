const express = require("express");
const router = express.Router();

const analyticsController = require("../controllers/analyticsController");

router.get("/analytics/item-usage", analyticsController.itemUsage);

router.get("/analytics/hostel-usage", analyticsController.hostelUsage);

router.get("/analytics/category", analyticsController.categoryUsage);

router.get("/analytics/low-stock", analyticsController.lowStockAlerts);

router.get("/analytics/expiring", analyticsController.expiringSoon);

router.get("/analytics/top-items", analyticsController.topConsumedItems);

router.get("/analytics/stock", analyticsController.getStockChart);

router.get("/analytics/recent-purchases", analyticsController.recentPurchases);

module.exports = router;