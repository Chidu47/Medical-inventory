import usersService from "./users.service.js";

class UsersController {
  /**
   * Create new user
   * POST /users
   * ADMIN only
   */
  async createUser(req, res, next) {
    try {
      const userData = req.body;

      const user = await usersService.createUser(userData);

      res.status(201).json({
        success: true,
        message: "User created successfully",
        data: user,
      });
    } catch (error) {
      if (error.message === "User with this email already exists") {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }
      next(error);
    }
  }

  /**
   * Get current user profile
   * GET /users/me
   */
  async getCurrentUser(req, res, next) {
    try {
      const user = await usersService.getCurrentUser(req.user.id);

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new UsersController();
