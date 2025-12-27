import express from "express";
import invoicesController from "./invoices.controller.js";
import { authenticate } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { createInvoiceSchema } from "./invoices.validation.js";

const router = express.Router();

/**
 * POST /invoices
 * Create new invoice
 */
router.post(
  "/",
  authenticate,
  validate(createInvoiceSchema),
  invoicesController.createInvoice.bind(invoicesController)
);

/**
 * GET /invoices
 * Get all invoices
 */
router.get(
  "/",
  authenticate,
  invoicesController.getAllInvoices.bind(invoicesController)
);

/**
 * GET /invoices/:id
 * Get invoice by ID
 */
router.get(
  "/:id",
  authenticate,
  invoicesController.getInvoiceById.bind(invoicesController)
);

export default router;
