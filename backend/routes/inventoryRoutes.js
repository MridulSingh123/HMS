const express = require("express");
const router = express.Router();

const inventoryController = require("../controllers/inventoryController");

// ✅ CLEAN & CONSISTENT ROUTES

router.get("/inventory", inventoryController.getInventory);
router.delete("/inventory/:id", inventoryController.deleteInventory);

router.post("/inventory/purchase", inventoryController.purchaseStock);
router.post("/inventory/issue", inventoryController.issueStock);
router.post("/inventory/transfer", inventoryController.transferStock);

router.get("/inventory/transactions", inventoryController.getTransactions);

module.exports = router;