import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

// Import routes
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import inventoryRoutes from "./modules/inventory/inventory.routes.js";
import invoicesRoutes from "./modules/invoices/invoices.routes.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: config.cors.origin,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Medical Management System API is running",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api", inventoryRoutes); // /api/medicines, /api/stock
app.use("/api/invoices", invoicesRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
