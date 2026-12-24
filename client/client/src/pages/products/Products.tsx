
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Package,
  Trash2,
  Pencil,
  Filter,
  AlertTriangle,
} from "lucide-react";

import { useProducts } from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";
import type { Product } from "../../types/product.types";

import ProductDetails from "./ProductDetails";
import ProductForm from "./ProductForm";
import ConfirmModal from "../../components/common/ConfirmModal";

import "./Products.css";

export default function Products() {
  const navigate = useNavigate();

  const {
    products,
    loading,
    error,
    updateProduct,
    removeProduct,
  } = useProducts();

  const { categories } = useCategories();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalMode, setModalMode] = useState<"details" | "edit" | null>(null);

  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.label
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" ||
        product.category?._id === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  const openDetails = (product: Product) => {
    setSelectedProduct(product);
    setModalMode("details");
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
    setModalMode(null);
  };

  const handleUpdate = async (data: Parameters<typeof updateProduct>[1]) => {
    if (!selectedProduct) return;

    await updateProduct(selectedProduct._id, data);
    closeProductModal();
  };

  const handleDelete = async () => {
    if (!productToDelete) return;

    try {
      setDeleting(true);
      await removeProduct(productToDelete._id);
      setProductToDelete(null);

      if (selectedProduct?._id === productToDelete._id) {
        closeProductModal();
      }
    } catch {
      alert("Impossible de supprimer ce produit. Veuillez réessayer.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="products-message">Chargement des produits...</div>;
  }

  if (error) {
    return <div className="products-message error-message">{error}</div>;
  }

  return (
    <div className="products-page">

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="products-filter">
          <Filter size={17} />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">Toutes les catégories</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <button
          className="add-product-btn"
          onClick={() => navigate("/admin/products/add")}
        >
          <Plus size={19} />
          Ajouter un produit
        </button>
      </div>

      <div className="products-table-card">
        <div className="products-table-heading">
          <div>
            <h2>Liste des produits</h2>
            <p>{filteredProducts.length} produit(s) affiché(s)</p>
          </div>
        </div>

        <div className="products-table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Catégorie</th>
                <th>Prix</th>
                <th>Stock</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const lowStock = product.quantity <= 5;

                return (
                  <tr key={product._id}>
                    <td>
                      <div className="product-cell">
                        <button
                          className="product-open-btn"
                          onClick={() => openDetails(product)}
                          title="Voir les détails"
                        >
                          {product.images?.length > 0 ? (
  <img
    src={product.images[0].url}
    alt={product.label}
    className="product-image"
  />
) : (
  <div className="product-image-placeholder">
    <Package />
  </div>
)}
                        </button>

                        <div className="product-cell-info">
                          <button
                            className="product-name-btn"
                            onClick={() => openDetails(product)}
                          >
                            {product.label}
                          </button>

                          <span>
                            {product.description || "Aucune description"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="category-label">
                        {product.category?.name || "Non définie"}
                      </span>
                    </td>

                    <td className="product-price">
                      {product.price.toFixed(2)} DT
                    </td>

                    <td>
                      <strong>{product.quantity}</strong>{" "}
                      <span className="unit-label">
                        {product.unit === "PIECE" ? "pièces" : "kg"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`stock-badge ${
                          lowStock ? "stock-low" : "stock-available"
                        }`}
                      >
                        {lowStock && <AlertTriangle size={13} />}
                        {lowStock ? "Stock faible" : "Disponible"}
                      </span>
                    </td>

                    <td>
                      <div className="product-actions">
                        <button
                          className="action-btn edit-btn"
                          title="Modifier"
                          onClick={() => {
                            setSelectedProduct(product);
                            setModalMode("edit");
                          }}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="action-btn delete-btn"
                          title="Supprimer"
                          onClick={() => setProductToDelete(product)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="products-empty">
                      <Package size={35} />
                      <strong>Aucun produit trouvé</strong>
                      <span>
                        Essayez de modifier votre recherche ou votre filtre.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popup détails ou modification */}
      {selectedProduct && modalMode === "details" && (
        <ProductDetails
          product={selectedProduct}
          onClose={closeProductModal}
          onEdit={() => setModalMode("edit")}
        />
      )}

      {selectedProduct && modalMode === "edit" && (
        <ProductForm
          key={selectedProduct._id}
          product={selectedProduct}
          categories={categories}
          onSubmit={handleUpdate}
          onCancel={closeProductModal}
        />
      )}

      {/* Confirmation de suppression */}
      {productToDelete && (
        <ConfirmModal
          title="Supprimer ce produit ?"
          message={`Êtes-vous sûr de vouloir supprimer "${productToDelete.label}" ? Cette action est irréversible.`}
          onConfirm={handleDelete}
          onCancel={() => setProductToDelete(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
