import api from "./api";
import type {
  CategoriesResponse,
  CategoryResponse,
  CategoryActionResponse,
} from "../types/category.types";

export const categoryService = {
  getAll: async (): Promise<CategoriesResponse> => {
    const { data } = await api.get<CategoriesResponse>("/categories");
    return data;
  },

  create: async (name: string): Promise<CategoryResponse> => {
    const { data } = await api.post<CategoryResponse>("/categories", { name });
    return data;
  },

  update: async (id: string, name: string): Promise<CategoryResponse> => {
    const { data } = await api.put<CategoryResponse>(`/categories/${id}`, {
      name,
    });
    return data;
  },

  delete: async (id: string): Promise<CategoryActionResponse> => {
    const { data } = await api.delete<CategoryActionResponse>(
      `/categories/${id}`
    );
    return data;
  },
};