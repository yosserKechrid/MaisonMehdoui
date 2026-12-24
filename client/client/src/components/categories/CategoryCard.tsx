
import { Pencil, Trash2, Tag } from "lucide-react";
import type { Category } from "../../types/category.types";
import "./CategoryCard.css";

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export default function CategoryCard({
  category,
  onEdit,
  onDelete,
}: CategoryCardProps) {
  return (
    <div className="category-card">
      <div className="category-card-icon">
        <Tag size={23} />
      </div>

      <div className="category-card-info">
        <h3>{category.name}</h3>
        <span>Catégorie de produits</span>
      </div>

      <div className="category-card-actions">
        <button
          className="category-action-btn edit"
          onClick={() => onEdit(category)}
          title="Modifier"
          aria-label={`Modifier ${category.name}`}
        >
          <Pencil size={17} />
        </button>

        <button
          className="category-action-btn delete"
          onClick={() => onDelete(category)}
          title="Supprimer"
          aria-label={`Supprimer ${category.name}`}
        >
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  );
}
