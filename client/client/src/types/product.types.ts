import type { Category } from "./category.types";
export type ProductUnit = "PIECE" | "KG";

export interface ProductImage {
  _id?: string;
  url: string;
  path: string;
}

export interface Product {
  _id: string;
  label: string;
  quantity: number;
  description?: string;
  images: ProductImage[];
  price: number;
  unit: ProductUnit;
  category: Category;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProductDTO {
  label: string;
  quantity: number;
  description?: string;
  images: ProductImage[];
  price: number;
  unit: ProductUnit;
  category: string;
}

export interface ProductsResponse {
  count: number;
  products: Product[];
}
