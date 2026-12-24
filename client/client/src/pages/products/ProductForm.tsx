
import { useEffect, useState } from "react";
import {
  Save,
  X,
  ImagePlus,
  Images,
} from "lucide-react";
import type {
  Product,
  ProductUnit,
  ProductImage,
  CreateProductDTO,
} from "../../types/product.types";
import type { Category } from "../../types/category.types";
import { uploadProductImages } from "../../services/imageService";
import "./ProductForm.css";

interface ProductFormProps {
  product?: Product;
  categories: Category[];
  onSubmit: (data: CreateProductDTO) => Promise<void>;
  onCancel: () => void;
}

export default function ProductForm({
  product,
  categories,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const [form, setForm] = useState({
    label: product?.label || "",
    description: product?.description || "",
    price: product?.price.toString() || "",
    quantity: product?.quantity.toString() || "",
    unit: (product?.unit || "PIECE") as ProductUnit,
    category: product?.category?._id || "",
  });

  // Images déjà enregistrées sur Supabase
  const [existingImages, setExistingImages] = useState<ProductImage[]>(
    product?.images || []
  );

  // Nouveaux fichiers sélectionnés
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const [previews, setPreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Création des aperçus des nouvelles images
  useEffect(() => {
    const urls = newFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newFiles]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Sélection multiple des nouvelles images
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (files.some((file) => !validTypes.includes(file.type))) {
      setError("Seuls les formats JPG, PNG et WEBP sont acceptés.");
      e.target.value = "";
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Chaque image doit avoir une taille maximale de 5 Mo.");
      e.target.value = "";
      return;
    }

    if (existingImages.length + newFiles.length + files.length > 5) {
      setError("Vous pouvez ajouter 5 images maximum par produit.");
      e.target.value = "";
      return;
    }

    setError("");
    setNewFiles((previous) => [...previous, ...files]);

    // Autoriser la sélection répétée du même fichier
    e.target.value = "";
  };

  // Supprimer une image déjà enregistrée
  const removeExistingImage = (index: number) => {
    setExistingImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Supprimer une nouvelle image sélectionnée
  const removeNewImage = (index: number) => {
    setNewFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };
const handleSubmit = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();
  setError("");

  if (!form.category) {
    setError("Veuillez sélectionner une catégorie.");
    return;
  }

  try {
    setSaving(true);

    console.log("1. Début de l'upload...");
    console.log("Nouvelles images :", newFiles);

    const uploadedImages =
      newFiles.length > 0
        ? await uploadProductImages(newFiles)
        : [];

    console.log("2. Images uploadées :", uploadedImages);

    const finalImages = [
      ...existingImages,
      ...uploadedImages,
    ];

    console.log("3. Images finales :", finalImages);

    const productData = {
      label: form.label.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity),
      unit: form.unit,
      category: form.category,
      images: finalImages,
    };

    console.log("4. Données envoyées :", productData);

    await onSubmit(productData);

    console.log("5. Produit mis à jour avec succès !");
  } catch (err: any) {
    console.error("ERREUR :", err);
    console.error("Réponse API :", err.response?.data);
    console.error("Status :", err.response?.status);

    setError(
      err.response?.data?.message ||
      err.message ||
      "Une erreur est survenue."
    );
  } finally {
    setSaving(false);
  }
};
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="product-form-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="product-form-header">
          <div>
            <span className="details-eyebrow">
              CATALOGUE PRODUITS
            </span>
            <h2>
              {product ? "Modifier le produit" : "Ajouter un produit"}
            </h2>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            disabled={saving}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="product-form-content">
            <div className="form-grid">
              <div className="form-field full-width">
                <label htmlFor="product-label">
                  Nom du produit *
                </label>
                <input
                  id="product-label"
                  name="label"
                  value={form.label}
                  onChange={handleChange}
                  placeholder="Ex : Mille-feuille"
                  required
                />
              </div>

              <div className="form-field full-width">
                <label htmlFor="product-description">
                  Description
                </label>
                <textarea
                  id="product-description"
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Description du produit..."
                />
              </div>

              <div className="form-field">
                <label htmlFor="product-category">
                  Catégorie *
                </label>
                <select
                  id="product-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Sélectionner</option>
                  {categories.map((category) => (
                    <option
                      key={category._id}
                      value={category._id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="product-unit">Unité *</label>
                <select
                  id="product-unit"
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                >
                  <option value="PIECE">Pièce</option>
                  <option value="KG">Kilogramme</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="product-price">
                  Prix (DT) *
                </label>
                <input
                  id="product-price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="product-quantity">
                  Quantité *
                </label>
                <input
                  id="product-quantity"
                  name="quantity"
                  type="number"
                  min="0"
                  step="1"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Gestion des images */}
              <div className="form-field full-width">
                <label>Images du produit</label>

                <label
                  htmlFor="product-images"
                  className="image-upload-zone"
                >
                  <ImagePlus size={28} />
                  <strong>Ajouter des images</strong>
                  <span>
                    Cliquez pour sélectionner plusieurs images
                  </span>
                  <small>
                    JPG, PNG ou WEBP — 5 Mo maximum par image
                  </small>
                </label>

                <input
                  id="product-images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  hidden
                  onChange={handleImageChange}
                />

                {/* Images existantes */}
                {existingImages.length > 0 && (
                  <div className="selected-images">
                    <div className="selected-images-heading">
                      <span>
                        <Images size={17} />
                        Images actuelles
                      </span>
                      <small>
                        {existingImages.length} image(s)
                      </small>
                    </div>

                    <div className="image-preview-grid">
                      {existingImages.map((image, index) => (
                        <div
                          className="image-preview-item"
                          key={image._id || image.path}
                        >
                          <img
                            src={image.url}
                            alt={`${form.label} ${index + 1}`}
                          />

                          <button
                            type="button"
                            className="remove-image-btn"
                            onClick={() =>
                              removeExistingImage(index)
                            }
                            disabled={saving}
                            aria-label="Supprimer cette image"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Nouvelles images */}
                {newFiles.length > 0 && (
                  <div className="selected-images">
                    <div className="selected-images-heading">
                      <span>
                        <Images size={17} />
                        Nouvelles images
                      </span>
                      <small>
                        {newFiles.length} image(s)
                      </small>
                    </div>

                    <div className="image-preview-grid">
                      {previews.map((preview, index) => (
                        <div
                          className="image-preview-item"
                          key={`${preview}-${index}`}
                        >
                          <img
                            src={preview}
                            alt={`Nouvelle image ${index + 1}`}
                          />

                          <button
                            type="button"
                            className="remove-image-btn"
                            onClick={() =>
                              removeNewImage(index)
                            }
                            disabled={saving}
                            aria-label="Retirer cette image"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <span className="field-hint">
                  {existingImages.length + newFiles.length}/5 images sélectionnées
                </span>
              </div>
            </div>

            {error && <p className="form-error">{error}</p>}
          </div>

          <div className="product-form-footer">
            <button
              type="button"
              className="details-close-btn"
              onClick={onCancel}
              disabled={saving}
            >
              Annuler
            </button>

            <button
              type="submit"
              className="details-edit-btn"
              disabled={saving}
            >
              <Save size={16} />
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
