import { baseApi } from "./baseApi";

/**
 * Invoice API Service
 *
 * Endpoints:
 * - getInvoices: GET /invoices
 * - getInvoiceById: GET /invoices/:id
 * - createInvoice: POST /invoices
 *
 * Uses RTK Query for automatic caching and state management
 */
export const invoiceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Get All Invoices Query
     *
     * Fetches all invoices
     * Cached with 'Invoice' tag
     */
    getInvoices: builder.query({
      query: () => "/invoices",
      transformResponse: (response) => response.data,
      providesTags: ["Invoice"],
    }),

    /**
     * Get Invoice By ID Query
     *
     * @param {string} id - Invoice ID
     * @returns {Object} Invoice details with items
     */
    getInvoiceById: builder.query({
      query: (id) => `/invoices/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (result, error, id) => [{ type: "Invoice", id }],
    }),

    /**
     * Create Invoice Mutation
     *
     * Creates a new invoice and deducts stock
     *
     * @param {Object} invoiceData - { customerName, customerPhone, items: [{ medicineId, quantity }] }
     * @returns {Object} Created invoice with calculated totals
     */
    createInvoice: builder.mutation({
      query: (invoiceData) => ({
        url: "/invoices",
        method: "POST",
        body: invoiceData,
      }),
      transformResponse: (response) => response.data,
      // Invalidate both Invoice and Stock tags since creating invoice affects stock
      invalidatesTags: ["Invoice", "Stock", "Medicine"],
    }),
  }),
});

// Export auto-generated hooks
export const {
  useGetInvoicesQuery,
  useGetInvoiceByIdQuery,
  useCreateInvoiceMutation,
} = invoiceApi;
