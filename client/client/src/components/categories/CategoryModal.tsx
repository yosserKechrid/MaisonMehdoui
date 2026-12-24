
import { useEffect, useState } from "react";
import { X, Tag } from "lucide-react";
import type { Category } from "../../types/category.types";
import "./CategoryModal.css";

interface CategoryModalProps {
  category: Category | null;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
}

export default function CategoryModal({
  category,
  onClose,
  onSubmit,
}: CategoryModalProps) {
  const [name, setName] = useState(category?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(category);

  useEffect(() => {
    setName(category?.name ?? "");
    setError("");
  }, [category]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Veuillez saisir un nom de catégorie.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await onSubmit(trimmedName);
      onClose();
    } catch (err: any) {
      const message = err.response?.data?.message;
      setError(message || "Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="category-modal-overlay" onClick={onClose}>
      <div
        className="category-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="category-modal-header">
          <div className="category-modal-title">
            <div className="category-modal-icon">
              <Tag size={20} />
            </div>

            <div>
              <h2>
                {isEditing ? "Modifier la catégorie" : "Nouvelle catégorie"}
              </h2>
              <p>
                {isEditing
                  ? "Modifiez le nom de votre catégorie."
                  : "Ajoutez une catégorie à votre catalogue."}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="category-modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="category-modal-body">
            <label htmlFor="category-name">
              Nom de la catégorie
            </label>

            <input
              id="category-name"
              type="text"
              placeholder="Ex : Sucrés"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              autoFocus
              maxLength={50}
              disabled={saving}
            />

            {error && (
              <p className="category-modal-error">{error}</p>
            )}
          </div>

          <div className="category-modal-footer">
            <button
              type="button"
              className="category-modal-cancel"
              onClick={onClose}
              disabled={saving}
            >
              Annuler
            </button>

            <button
              type="submit"
              className="category-modal-submit"
              disabled={saving || !name.trim()}
            >
              {saving
                ? "Enregistrement..."
                : isEditing
                  ? "Enregistrer"
                  : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
