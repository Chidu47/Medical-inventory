import express from "express";
import inventoryController from "./inventory.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import {
  createMedicineSchema,
  addStockSchema,
} from "./inventory.validation.js";

const router = express.Router();

/**
 * POST /medicines
 * Create new medicine
 */
router.post(
  "/medicines",
  authenticate,
  authorize("ADMIN", "PHARMACIST"),
  validate(createMedicineSchema),
  inventoryController.createMedicine.bind(inventoryController)
);

/**
 * GET /medicines
 * Get all medicines
 */
router.get(
  "/medicines",
  authenticate,
  inventoryController.getAllMedicines.bind(inventoryController)
);

/**
 * POST /stock/add
 * Add stock to medicine
 */
router.post(
  "/stock/add",
  authenticate,
  authorize("ADMIN", "PHARMACIST"),
  validate(addStockSchema),
  inventoryController.addStock.bind(inventoryController)
);

/**
 * GET /stock
 * Get stock information
 */
router.get(
  "/stock",
  authenticate,
  inventoryController.getStock.bind(inventoryController)
);

export default router;
