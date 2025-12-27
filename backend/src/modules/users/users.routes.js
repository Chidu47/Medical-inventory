import express from "express";
import usersController from "./users.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { createUserSchema } from "./users.validation.js";

const router = express.Router();

/**
 * POST /users
 * Create new user (ADMIN only)
 */
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createUserSchema),
  usersController.createUser.bind(usersController)
);

/**
 * GET /users/me
 * Get current user profile
 */
router.get(
  "/me",
  authenticate,
  usersController.getCurrentUser.bind(usersController)
);

export default router;
