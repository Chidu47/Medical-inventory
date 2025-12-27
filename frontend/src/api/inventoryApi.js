import { baseApi } from "./baseApi";

/**
 * Inventory API Service
 *
 * Endpoints:
 * - getMedicines: GET /medicines
 * - createMedicine: POST /medicines
 * - getStock: GET /stock
 * - addStock: POST /stock/add
 *
 * Uses RTK Query for automatic caching and state management
 */
export const inventoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Get All Medicines Query
     *
     * Fetches all medicines in inventory
     * Cached with 'Medicine' tag
     */
    getMedicines: builder.query({
      query: () => "/medicines",
      transformResponse: (response) => response.data,
      providesTags: ["Medicine"],
    }),

    /**
     * Create Medicine Mutation
     *
     * @param {Object} medicineData - { name, manufacturer, batchNumber, expiryDate, price, tabletsPerStrip, stripsPerBox }
     * @returns {Object} Created medicine
     */
    createMedicine: builder.mutation({
      query: (medicineData) => ({
        url: "/medicines",
        method: "POST",
        body: medicineData,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ["Medicine", "Stock"],
    }),

    /**
     * Get Stock Query
     *
     * Fetches current stock information for all medicines
     * Cached with 'Stock' tag
     */
    getStock: builder.query({
      query: () => "/stock",
      transformResponse: (response) => response.data,
      providesTags: ["Stock"],
    }),

    /**
     * Add Stock Mutation
     *
     * Adds stock to a medicine (boxes, strips, tablets)
     * Automatically converts to total tablets on backend
     *
     * @param {Object} stockData - { medicineId, boxes, strips, tablets }
     * @returns {Object} Updated medicine with new stock
     */
    addStock: builder.mutation({
      query: (stockData) => ({
        url: "/stock/add",
        method: "POST",
        body: stockData,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ["Stock", "Medicine"],
    }),
  }),
});

// Export auto-generated hooks
export const {
  useGetMedicinesQuery,
  useCreateMedicineMutation,
  useGetStockQuery,
  useAddStockMutation,
} = inventoryApi;
