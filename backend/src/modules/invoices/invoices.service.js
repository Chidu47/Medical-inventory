import prisma from "../../config/database.js";
import { convertToTablets } from "../../utils/inventory.js";
import { getNextInvoiceNumber } from "../../utils/invoice.js";

class InvoicesService {
  /**
   * Create a new invoice
   * IMPORTANT: This runs in a database transaction to ensure:
   * 1. Stock validation
   * 2. Stock deduction
   * 3. Invoice creation
   * All succeed or all fail together
   *
   * @param {Object} invoiceData - Invoice data
   * @param {string} userId - User ID creating the invoice
   * @returns {Promise<Object>} Created invoice
   */
  async createInvoice(invoiceData, userId) {
    const { customerName, customerPhone, items } = invoiceData;

    // Use Prisma transaction for atomicity
    const invoice = await prisma.$transaction(async (tx) => {
      // 1. Validate stock availability for all items
      const medicineIds = items.map((item) => item.medicineId);
      const medicines = await tx.medicine.findMany({
        where: {
          id: { in: medicineIds },
        },
      });

      if (medicines.length !== medicineIds.length) {
        throw new Error("One or more medicines not found");
      }

      // Create a map for quick lookup
      const medicineMap = new Map(medicines.map((m) => [m.id, m]));

      // Validate stock and calculate totals
      let totalAmount = 0;
      const invoiceItems = [];

      for (const item of items) {
        const medicine = medicineMap.get(item.medicineId);

        // Convert requested quantity to tablets
        const quantityInTablets = convertToTablets(
          item.boxes || 0,
          item.strips || 0,
          item.tablets || 0,
          medicine.tabletsPerStrip,
          medicine.stripsPerBox
        );

        if (quantityInTablets === 0) {
          throw new Error(`Invalid quantity for medicine: ${medicine.name}`);
        }

        // Check if sufficient stock is available
        if (medicine.totalTablets < quantityInTablets) {
          throw new Error(
            `Insufficient stock for medicine: ${medicine.name}. Available: ${medicine.totalTablets} tablets, Requested: ${quantityInTablets} tablets`
          );
        }

        // Calculate price for this item
        const itemTotal = Number(medicine.pricePerTablet) * quantityInTablets;
        totalAmount += itemTotal;

        invoiceItems.push({
          medicineId: medicine.id,
          quantity: quantityInTablets,
          pricePerUnit: medicine.pricePerTablet,
          totalPrice: itemTotal,
        });
      }

      // 2. Generate invoice number
      const invoiceNumber = await getNextInvoiceNumber(tx);

      // 3. Create invoice
      const newInvoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          customerName,
          customerPhone,
          totalAmount,
          createdById: userId,
          items: {
            create: invoiceItems,
          },
        },
        include: {
          items: {
            include: {
              medicine: {
                select: {
                  name: true,
                  brand: true,
                  tabletsPerStrip: true,
                  stripsPerBox: true,
                },
              },
            },
          },
          createdBy: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      });

      // 4. Deduct stock for each item
      for (const item of invoiceItems) {
        await tx.medicine.update({
          where: { id: item.medicineId },
          data: {
            totalTablets: {
              decrement: item.quantity,
            },
          },
        });
      }

      return newInvoice;
    });

    return this.formatInvoiceResponse(invoice);
  }

  /**
   * Get all invoices
   * @returns {Promise<Array>} List of invoices
   */
  async getAllInvoices() {
    const invoices = await prisma.invoice.findMany({
      include: {
        items: {
          include: {
            medicine: {
              select: {
                name: true,
                brand: true,
                tabletsPerStrip: true,
                stripsPerBox: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return invoices.map((invoice) => this.formatInvoiceResponse(invoice));
  }

  /**
   * Get invoice by ID
   * @param {string} invoiceId - Invoice ID
   * @returns {Promise<Object>} Invoice details
   */
  async getInvoiceById(invoiceId) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        items: {
          include: {
            medicine: {
              select: {
                name: true,
                brand: true,
                batchNo: true,
                tabletsPerStrip: true,
                stripsPerBox: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!invoice) {
      throw new Error("Invoice not found");
    }

    return this.formatInvoiceResponse(invoice);
  }

  /**
   * Format invoice response with item breakdown
   * @private
   */
  formatInvoiceResponse(invoice) {
    return {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      customerName: invoice.customerName,
      customerPhone: invoice.customerPhone,
      totalAmount: invoice.totalAmount,
      items: invoice.items.map((item) => ({
        id: item.id,
        medicine: {
          id: item.medicineId,
          name: item.medicine.name,
          brand: item.medicine.brand,
          batchNo: item.medicine.batchNo,
        },
        quantityInTablets: item.quantity,
        pricePerTablet: item.pricePerUnit,
        totalPrice: item.totalPrice,
      })),
      createdBy: invoice.createdBy,
      createdAt: invoice.createdAt,
    };
  }
}

export default new InvoicesService();
