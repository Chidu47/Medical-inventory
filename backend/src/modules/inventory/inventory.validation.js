import { z } from "zod";

export const createMedicineSchema = z.object({
  name: z.string().min(1, "Medicine name is required"),
  brand: z.string().min(1, "Brand is required"),
  batchNo: z.string().min(1, "Batch number is required"),
  expiryDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Invalid expiry date",
  }),
  tabletsPerStrip: z
    .number()
    .int()
    .positive("Tablets per strip must be a positive integer"),
  stripsPerBox: z
    .number()
    .int()
    .positive("Strips per box must be a positive integer"),
  pricePerTablet: z.number().positive("Price per tablet must be positive"),
});

export const addStockSchema = z.object({
  medicineId: z.string().uuid("Invalid medicine ID"),
  boxes: z.number().int().min(0, "Boxes must be non-negative").default(0),
  strips: z.number().int().min(0, "Strips must be non-negative").default(0),
  tablets: z.number().int().min(0, "Tablets must be non-negative").default(0),
});
