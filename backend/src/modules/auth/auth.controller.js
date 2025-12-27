import authService from "./auth.service.js";

class AuthController {
  /**
   * Login endpoint
   * POST /auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const result = await authService.login(email, password);

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      if (
        error.message === "Invalid credentials" ||
        error.message === "User account is inactive"
      ) {
        return res.status(401).json({
          success: false,
          message: error.message,
        });
      }
      next(error);
    }
  }
}

export default new AuthController();
