import invoicesService from "./invoices.service.js";

class InvoicesController {
  /**
   * Create new invoice
   * POST /invoices
   */
  async createInvoice(req, res, next) {
    try {
      const invoiceData = req.body;
      const userId = req.user.id;

      const invoice = await invoicesService.createInvoice(invoiceData, userId);

      res.status(201).json({
        success: true,
        message: "Invoice created successfully",
        data: invoice,
      });
    } catch (error) {
      if (
        error.message.includes("not found") ||
        error.message.includes("Insufficient stock")
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
      next(error);
    }
  }

  /**
   * Get all invoices
   * GET /invoices
   */
  async getAllInvoices(req, res, next) {
    try {
      const invoices = await invoicesService.getAllInvoices();

      res.status(200).json({
        success: true,
        data: invoices,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get invoice by ID
   * GET /invoices/:id
   */
  async getInvoiceById(req, res, next) {
    try {
      const { id } = req.params;

      const invoice = await invoicesService.getInvoiceById(id);

      res.status(200).json({
        success: true,
        data: invoice,
      });
    } catch (error) {
      if (error.message === "Invoice not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }
      next(error);
    }
  }
}

export default new InvoicesController();
