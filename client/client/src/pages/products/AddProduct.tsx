
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  Save,
  X,
  Images,
} from "lucide-react";
import { useProducts } from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";
import { uploadProductImages } from "../../services/imageService";
import type { ProductUnit } from "../../types/product.types";
import "./AddProduct.css";

export default function AddProduct() {
  const navigate = useNavigate();
  const { addProduct } = useProducts();
  const { categories } = useCategories();

  const [form, setForm] = useState({
    label: "",
    description: "",
    price: "",
    quantity: "",
    unit: "PIECE" as ProductUnit,
    category: "",
  });

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Générer les aperçus et libérer les URLs quand les fichiers changent
  useEffect(() => {
    const urls = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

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

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    setError("");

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

    if (selectedFiles.length + files.length > 5) {
      setError("Vous pouvez sélectionner 5 images maximum.");
      e.target.value = "";
      return;
    }

    setSelectedFiles((previous) => [...previous, ...files]);

    // Permet de sélectionner à nouveau le même fichier
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setSelectedFiles((previous) =>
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

    if (Number(form.price) < 0 || Number(form.quantity) < 0) {
      setError("Le prix et la quantité doivent être positifs.");
      return;
    }

    try {
      setSaving(true);

      // 1. Upload des images vers Supabase via le backend
      const uploadedImages =
        selectedFiles.length > 0
          ? await uploadProductImages(selectedFiles)
          : [];

      // 2. Création du produit avec les images retournées
      await addProduct({
        label: form.label.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
        unit: form.unit,
        category: form.category,
        images: uploadedImages,
      });

      navigate("/admin/products");
    } catch (err) {
      console.error("Erreur lors de l'ajout du produit :", err);
      setError(
        "Une erreur est survenue lors de l'ajout du produit. Veuillez réessayer."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="add-product-page">
      <div className="add-product-heading">
        <div>
          <button
            className="back-btn"
            type="button"
            onClick={() => navigate("/admin/products")}
          >
            <ArrowLeft size={17} />
            Retour aux produits
          </button>

          <h1>Ajouter un produit</h1>
          <p>
            Complétez les informations pour ajouter un produit au catalogue.
          </p>
        </div>
      </div>

      <form className="product-form-card" onSubmit={handleSubmit}>
        <div className="form-section-title">
          <h2>Informations du produit</h2>
          <p>Les champs marqués d'un * sont obligatoires.</p>
        </div>

        <div className="form-grid">
          <div className="form-field full-width">
            <label htmlFor="label">Nom du produit *</label>
            <input
              id="label"
              name="label"
              value={form.label}
              onChange={handleChange}
              placeholder="Ex : Mille-feuille"
              required
            />
          </div>

          <div className="form-field full-width">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Décrivez votre produit..."
              rows={4}
            />
          </div>

          <div className="form-field">
            <label htmlFor="category">Catégorie *</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="unit">Unité *</label>
            <select
              id="unit"
              name="unit"
              value={form.unit}
              onChange={handleChange}
              required
            >
              <option value="PIECE">Pièce</option>
              <option value="KG">Kilogramme</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="price">Prix (DT) *</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="Ex : 4.50"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="quantity">Quantité en stock *</label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              step="1"
              value={form.quantity}
              onChange={handleChange}
              placeholder="Ex : 25"
              required
            />
          </div>

          {/* Sélection multiple des images */}
          <div className="form-field full-width">
            <label>Images du produit</label>

            <label htmlFor="images" className="image-upload-zone">
              <ImagePlus size={28} />
              <strong>Ajouter des images</strong>
              <span>
                Cliquez pour sélectionner plusieurs images
              </span>
              <small>JPG, PNG ou WEBP — 5 Mo maximum par image</small>
            </label>

            <input
              id="images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageChange}
              hidden
            />

            {previews.length > 0 && (
              <div className="selected-images">
                <div className="selected-images-heading">
                  <span>
                    <Images size={17} />
                    Images sélectionnées
                  </span>
                  <small>{selectedFiles.length}/5</small>
                </div>

                <div className="image-preview-grid">
                  {previews.map((preview, index) => (
                    <div className="image-preview-item" key={preview}>
                      <img
                        src={preview}
                        alt={`Aperçu ${index + 1}`}
                      />

                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() => removeImage(index)}
                        aria-label={`Supprimer l'image ${index + 1}`}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate("/admin/products")}
          >
            Annuler
          </button>

          <button
            type="submit"
            className="save-product-btn"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Enregistrement..." : "Enregistrer le produit"}
          </button>
        </div>
      </form>
    </div>
  );
}
