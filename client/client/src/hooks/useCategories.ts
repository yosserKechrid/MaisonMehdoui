import { useCallback, useEffect, useState } from "react";
import { categoryService } from "../services/categoryService";
import type { Category } from "../types/category.types";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await categoryService.getAll();
      setCategories(data.categories);
    } catch (err) {
      console.error(err);
      setError("Impossible de récupérer les catégories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const addCategory = async (name: string) => {
    setError(null);
    const data = await categoryService.create(name);

    setCategories((prev) =>
      [...prev, data.category].sort((a, b) =>
        a.name.localeCompare(b.name)
      )
    );

    return data.category;
  };

  const updateCategory = async (id: string, name: string) => {
    setError(null);
    const data = await categoryService.update(id, name);

    setCategories((prev) =>
      prev
        .map((category) =>
          category._id === id ? data.category : category
        )
        .sort((a, b) => a.name.localeCompare(b.name))
    );

    return data.category;
  };

  const deleteCategory = async (id: string) => {
    setError(null);
    await categoryService.delete(id);

    setCategories((prev) =>
      prev.filter((category) => category._id !== id)
    );
  };

  return {
    categories,
    loading,
    error,
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,
  };
}