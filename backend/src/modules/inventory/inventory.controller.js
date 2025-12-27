import inventoryService from "./inventory.service.js";

class InventoryController {
  /**
   * Create new medicine
   * POST /medicines
   */
  async createMedicine(req, res, next) {
    try {
      const medicineData = req.body;

      const medicine = await inventoryService.createMedicine(medicineData);

      res.status(201).json({
        success: true,
        message: "Medicine created successfully",
        data: medicine,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all medicines
   * GET /medicines
   */
  async getAllMedicines(req, res, next) {
    try {
      const medicines = await inventoryService.getAllMedicines();

      res.status(200).json({
        success: true,
        data: medicines,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add stock to medicine
   * POST /stock/add
   */
  async addStock(req, res, next) {
    try {
      const { medicineId, boxes, strips, tablets } = req.body;

      const medicine = await inventoryService.addStock(
        medicineId,
        boxes,
        strips,
        tablets
      );

      res.status(200).json({
        success: true,
        message: "Stock added successfully",
        data: medicine,
      });
    } catch (error) {
      if (error.message === "Medicine not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }
      next(error);
    }
  }

  /**
   * Get stock information
   * GET /stock
   */
  async getStock(req, res, next) {
    try {
      const stock = await inventoryService.getStock();

      res.status(200).json({
        success: true,
        data: stock,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new InventoryController();
