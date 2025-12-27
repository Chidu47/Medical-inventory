import { z } from "zod";

export const createInvoiceSchema = z.object({
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  items: z
    .array(
      z.object({
        medicineId: z.string().uuid("Invalid medicine ID"),
        boxes: z.number().int().min(0, "Boxes must be non-negative").default(0),
        strips: z
          .number()
          .int()
          .min(0, "Strips must be non-negative")
          .default(0),
        tablets: z
          .number()
          .int()
          .min(0, "Tablets must be non-negative")
          .default(0),
      })
    )
    .min(1, "At least one item is required"),
});
