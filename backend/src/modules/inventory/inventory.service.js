import prisma from "../../config/database.js";
import {
  convertToTablets,
  convertFromTablets,
  formatStockDisplay,
} from "../../utils/inventory.js";

class InventoryService {
  /**
   * Create a new medicine
   * @param {Object} medicineData - Medicine data
   * @returns {Promise<Object>} Created medicine
   */
  async createMedicine(medicineData) {
    const {
      name,
      brand,
      batchNo,
      expiryDate,
      tabletsPerStrip,
      stripsPerBox,
      pricePerTablet,
    } = medicineData;

    const medicine = await prisma.medicine.create({
      data: {
        name,
        brand,
        batchNo,
        expiryDate: new Date(expiryDate),
        tabletsPerStrip,
        stripsPerBox,
        pricePerTablet,
        totalTablets: 0, // Initial stock is 0
      },
    });

    return this.formatMedicineResponse(medicine);
  }

  /**
   * Get all medicines with stock information
   * @returns {Promise<Array>} List of medicines
   */
  async getAllMedicines() {
    const medicines = await prisma.medicine.findMany({
      orderBy: {
        name: "asc",
      },
    });

    return medicines.map((medicine) => this.formatMedicineResponse(medicine));
  }

  /**
   * Add stock to a medicine
   * IMPORTANT: This converts boxes, strips, tablets → total tablets (base unit)
   * @param {string} medicineId - Medicine ID
   * @param {number} boxes - Number of boxes to add
   * @param {number} strips - Number of strips to add
   * @param {number} tablets - Number of tablets to add
   * @returns {Promise<Object>} Updated medicine
   */
  async addStock(medicineId, boxes, strips, tablets) {
    // Get medicine details
    const medicine = await prisma.medicine.findUnique({
      where: { id: medicineId },
    });

    if (!medicine) {
      throw new Error("Medicine not found");
    }

    // Convert input to tablets (base unit)
    const tabletsToAdd = convertToTablets(
      boxes,
      strips,
      tablets,
      medicine.tabletsPerStrip,
      medicine.stripsPerBox
    );

    // Update total tablets in database
    const updatedMedicine = await prisma.medicine.update({
      where: { id: medicineId },
      data: {
        totalTablets: {
          increment: tabletsToAdd,
        },
      },
    });

    return this.formatMedicineResponse(updatedMedicine);
  }

  /**
   * Get stock information for all medicines
   * @returns {Promise<Array>} Stock information
   */
  async getStock() {
    const medicines = await prisma.medicine.findMany({
      select: {
        id: true,
        name: true,
        brand: true,
        batchNo: true,
        expiryDate: true,
        tabletsPerStrip: true,
        stripsPerBox: true,
        totalTablets: true,
      },
      orderBy: {
        totalTablets: "asc", // Show low stock first
      },
    });

    return medicines.map((medicine) => ({
      id: medicine.id,
      name: medicine.name,
      brand: medicine.brand,
      batchNo: medicine.batchNo,
      expiryDate: medicine.expiryDate,
      totalTablets: medicine.totalTablets,
      stock: convertFromTablets(
        medicine.totalTablets,
        medicine.tabletsPerStrip,
        medicine.stripsPerBox
      ),
      stockDisplay: formatStockDisplay(
        medicine.totalTablets,
        medicine.tabletsPerStrip,
        medicine.stripsPerBox
      ),
      isLowStock:
        medicine.totalTablets <
        medicine.tabletsPerStrip * medicine.stripsPerBox, // Less than 1 box
    }));
  }

  /**
   * Format medicine response with stock breakdown
   * @private
   */
  formatMedicineResponse(medicine) {
    const stockBreakdown = convertFromTablets(
      medicine.totalTablets,
      medicine.tabletsPerStrip,
      medicine.stripsPerBox
    );

    return {
      id: medicine.id,
      name: medicine.name,
      brand: medicine.brand,
      batchNo: medicine.batchNo,
      expiryDate: medicine.expiryDate,
      tabletsPerStrip: medicine.tabletsPerStrip,
      stripsPerBox: medicine.stripsPerBox,
      pricePerTablet: medicine.pricePerTablet,
      totalTablets: medicine.totalTablets,
      stock: stockBreakdown,
      stockDisplay: formatStockDisplay(
        medicine.totalTablets,
        medicine.tabletsPerStrip,
        medicine.stripsPerBox
      ),
      createdAt: medicine.createdAt,
      updatedAt: medicine.updatedAt,
    };
  }
}

export default new InventoryService();
