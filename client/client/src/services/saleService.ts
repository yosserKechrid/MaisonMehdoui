
import api from "./api";
import type { CreateSalePayload, Sale } from "../types/sales.types";

export const saleService = {
  create: async (payload: CreateSalePayload): Promise<Sale> => {
    const { data } = await api.post<
      Sale | { sale: Sale; message?: string }
    >("/sales", payload);

    return "sale" in data ? data.sale : data;
  },

  getAll: async (): Promise<Sale[]> => {
    const { data } = await api.get<
      Sale[] | { sales: Sale[] }
    >("/sales");

    return Array.isArray(data) ? data : data.sales;
  },

  getById: async (id: string): Promise<Sale> => {
    const { data } = await api.get<Sale | { sale: Sale }>(
      `/sales/${id}`
    );

    return "sale" in data ? data.sale : data;
  },
};
