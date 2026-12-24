
import { useCallback, useEffect, useState } from "react";
import { productService } from "../services/productService";
import type {
  Product,
  CreateProductDTO
} from "../types/product.types";

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await productService.getAll();
      setProducts(data.products);
    } catch (err) {
      setError("Impossible de récupérer les produits.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const addProduct = async (product: CreateProductDTO) => {
    const newProduct = await productService.create(product);

    setProducts((prev) => [newProduct, ...prev]);

    return newProduct;
  };

  const updateProduct = async (
    id: string,
    data: Partial<CreateProductDTO>
  ) => {
    const updated = await productService.update(id, data);

    setProducts((prev) =>
      prev.map((p) => p._id === id ? updated : p)
    );

    return updated;
  };

  const removeProduct = async (id: string) => {
    await productService.delete(id);

    setProducts((prev) =>
      prev.filter((p) => p._id !== id)
    );
  };

  return {
    products,
    loading,
    error,
    fetchProducts,
    addProduct,
    updateProduct,
    removeProduct
  };
}
