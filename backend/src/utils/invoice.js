/**
 * Generate invoice number in format: MED-YYYY-XXXX
 * @param {number} count - Sequential count for the year
 * @returns {string} Invoice number
 */
export const generateInvoiceNumber = (count) => {
  const year = new Date().getFullYear();
  const paddedCount = String(count).padStart(4, "0");
  return `MED-${year}-${paddedCount}`;
};

/**
 * Get the next invoice number
 * @param {Object} prisma - Prisma client instance
 * @returns {Promise<string>} Next invoice number
 */
export const getNextInvoiceNumber = async (prisma) => {
  const year = new Date().getFullYear();
  const yearPrefix = `MED-${year}-`;

  // Get the latest invoice for this year
  const latestInvoice = await prisma.invoice.findFirst({
    where: {
      invoiceNumber: {
        startsWith: yearPrefix,
      },
    },
    orderBy: {
      invoiceNumber: "desc",
    },
  });

  if (!latestInvoice) {
    return generateInvoiceNumber(1);
  }

  // Extract the count from the invoice number
  const lastCount = parseInt(latestInvoice.invoiceNumber.split("-")[2]);
  return generateInvoiceNumber(lastCount + 1);
};
