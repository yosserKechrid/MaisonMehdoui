
import { useState } from "react";
import { Plus, Tags, RefreshCw } from "lucide-react";
import { useCategories } from "../../hooks/useCategories";
import type { Category } from "../../types/category.types";
import CategoryCard from "../../components/categories/CategoryCard";
import CategoryModal from "../../components/categories/CategoryModal";
import ConfirmModal from "../../components/common/ConfirmModal";
import "./Categories.css";

export default function Categories() {
  const {
    categories,
    loading,
    error,
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCategories();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleAdd = () => {
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleSubmit = async (name: string) => {
    if (selectedCategory) {
      await updateCategory(selectedCategory._id, name);
    } else {
      await addCategory(name);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  const handleDeleteClick = (category: Category) => {
    setCategoryToDelete(category);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteCategory(categoryToDelete._id);
      setCategoryToDelete(null);
    } catch (err: any) {
      console.error(err);
      setDeleteError(
        err.response?.data?.message ||
        "Impossible de supprimer cette catégorie."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="categories-page">
      <div className="categories-section">

        {/* Section header */}
        <div className="categories-section-header">
          <div>
            <h2>Vos catégories</h2>
            <p>
              {categories.length} catégorie
              {categories.length !== 1 ? "s" : ""} enregistrée
              {categories.length !== 1 ? "s" : ""}
            </p>
          </div>

          <button
            className="categories-refresh-btn"
            onClick={fetchCategories}
            disabled={loading}
            title="Actualiser"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Categories content */}
        {loading ? (
          <div className="categories-loading">
            <div className="categories-spinner" />
            <p>Chargement des catégories...</p>
          </div>
        ) : error ? (
          <div className="categories-message error">
            <p>{error}</p>
            <button onClick={fetchCategories}>Réessayer</button>
          </div>
        ) : categories.length === 0 ? (
          <div className="categories-empty">
            <div className="categories-empty-icon">
              <Tags size={30} />
            </div>
            <h3>Aucune catégorie pour le moment</h3>
            <p>Commencez par ajouter votre première catégorie.</p>
          </div>
        ) : (
          <div className="categories-grid">
            {categories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
              />
            ))}
          </div>
        )}

        {/* Add button below the grid */}
        {!loading && !error && (
          <button className="categories-add-btn" onClick={handleAdd}>
            <Plus size={19} />
            Nouvelle catégorie
          </button>
        )}
      </div>

      {/* Add / Edit modal */}
      {isModalOpen && (
        <CategoryModal
          category={selectedCategory}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
        />
      )}

      {/* Delete confirmation */}
      {categoryToDelete && (
        <ConfirmModal
          title="Supprimer la catégorie"
          message={`Voulez-vous vraiment supprimer la catégorie "${categoryToDelete.name}" ?`}
          onCancel={() => {
            if (!deleting) {
              setCategoryToDelete(null);
              setDeleteError("");
            }
          }}
          onConfirm={handleConfirmDelete}
        />
      )}

      {/* Delete error notification */}
      {deleteError && (
        <div className="categories-delete-error">
          {deleteError}
          <button onClick={() => setDeleteError("")}>×</button>
        </div>
      )}
    </div>
  );
}
