import express from "express";
import authController from "./auth.controller.js";
import { validate } from "../../middlewares/validate.js";
import { loginSchema } from "./auth.validation.js";

const router = express.Router();

/**
 * POST /auth/login
 * Login with email and password
 */
router.post(
  "/login",
  validate(loginSchema),
  authController.login.bind(authController)
);

export default router;
