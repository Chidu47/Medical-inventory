import { z } from "zod";

export const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required"),
  role: z.enum(["ADMIN", "PHARMACIST", "STAFF"], {
    errorMap: () => ({ message: "Role must be ADMIN, PHARMACIST, or STAFF" }),
  }),
});
