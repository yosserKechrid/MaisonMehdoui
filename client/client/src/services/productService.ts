
import api from "./api";
import type {
  Product,
  CreateProductDTO,
  ProductsResponse
} from "../types/product.types";

export const productService = {
  getAll: async (): Promise<ProductsResponse> => {
    const { data } = await api.get<ProductsResponse>("/products");
    return data;
  },

  getById: async (id: string): Promise<Product> => {
    const { data } = await api.get<Product>(`/products/${id}`);
    return data;
  },

  create: async (product: CreateProductDTO): Promise<Product> => {
    const { data } = await api.post<{ product: Product }>(
      "/products",
      product
    );
    return data.product;
  },

  update: async (
    id: string,
    product: Partial<CreateProductDTO>
  ): Promise<Product> => {
    const { data } = await api.put<{ product: Product }>(
      `/products/${id}`,
      product
    );
    return data.product;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
  }
};
