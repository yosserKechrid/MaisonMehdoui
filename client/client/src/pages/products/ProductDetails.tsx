
import { X, Pencil, Package, Tag, Wallet, Boxes } from "lucide-react";
import type { Product } from "../../types/product.types";
import ProductGallery from "../../components/products/ProductGallery";
import "./ProductDetails.css";

interface ProductDetailsProps {
  product: Product;
  onClose: () => void;
  onEdit: () => void;
}

export default function ProductDetails({
  product,
  onClose,
  onEdit,
}: ProductDetailsProps) {
  const lowStock = product.quantity <= 5;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="product-details-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="details-header">
          <div>
            <span className="details-eyebrow">CATALOGUE PRODUITS</span>
            <h2>Détails du produit</h2>
          </div>

          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="details-body">
          <div className="details-image-container">
  <ProductGallery
    images={product.images}
    productName={product.label}
  />
</div>

          <div className="details-product-heading">
            <h3>{product.label}</h3>
            <span className={`stock-badge ${lowStock ? "stock-low" : "stock-available"}`}>
              {lowStock ? "Stock faible" : "Disponible"}
            </span>
          </div>

          <p className="details-description">
            {product.description || "Aucune description disponible."}
          </p>

          <div className="details-info-grid">
            <div className="details-info-item">
              <Tag size={18} />
              <div>
                <span>Catégorie</span>
                <strong>{product.category?.name || "Non définie"}</strong>
              </div>
            </div>

            <div className="details-info-item">
              <Wallet size={18} />
              <div>
                <span>Prix</span>
                <strong>{product.price.toFixed(2)} DT</strong>
              </div>
            </div>

            <div className="details-info-item">
              <Boxes size={18} />
              <div>
                <span>Quantité</span>
                <strong>{product.quantity} {product.unit === "PIECE" ? "pièces" : "kg"}</strong>
              </div>
            </div>

            <div className="details-info-item">
              <Package size={18} />
              <div>
                <span>Identifiant</span>
                <strong className="details-id">{product._id}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="details-footer">
          <button className="details-close-btn" onClick={onClose}>
            Fermer
          </button>

          <button className="details-edit-btn" onClick={onEdit}>
            <Pencil size={16} />
            Modifier le produit
          </button>
        </div>
      </div>
    </div>
  );
}
