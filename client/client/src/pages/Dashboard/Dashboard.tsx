
import {
  Package,
  Tags,
  Boxes,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { useProducts } from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";
import "./Dashboard.css";

export default function Dashboard() {
  const {
    products,
    loading: productsLoading,
    error: productsError,
  } = useProducts();

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useCategories();

  const loading = productsLoading || categoriesLoading;
  const error = productsError || categoriesError;

  const totalProducts = products.length;
  const totalCategories = categories.length;

  const totalStock = products.reduce(
    (total, product) => total + product.quantity,
    0
  );

  const lowStockProducts = products.filter(
    (product) => product.quantity <= 5
  );

  const stats = [
    {
      title: "Total produits",
      value: totalProducts,
      description: "Produits enregistrés",
      icon: Package,
      color: "gold",
    },
    {
      title: "Catégories",
      value: totalCategories,
      description: "Catégories disponibles",
      icon: Tags,
      color: "brown",
    },
    {
      title: "Stock total",
      value: totalStock,
      description: "Unités en stock",
      icon: Boxes,
      color: "green",
    },
    {
      title: "Stock faible",
      value: lowStockProducts.length,
      description: "Produits à réapprovisionner",
      icon: AlertTriangle,
      color: "red",
    },
  ];

  if (loading) {
    return (
      <div className="dashboard-state">
        <div className="dashboard-spinner" />
        <p>Chargement du tableau de bord...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-state dashboard-error">
        <AlertTriangle size={30} />
        <h3>Impossible de charger le dashboard</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* Page heading */}
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            MAISON MEHDOUI
          </span>
          <h1>Tableau de bord</h1>
          <p>
            Bienvenue dans votre espace d'administration.
            Voici un aperçu de votre activité.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-card-top">
                <span className="stat-title">{stat.title}</span>

                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2>{stat.value.toLocaleString("fr-FR")}</h2>
              <p>{stat.description}</p>
            </div>
          );
        })}
      </div>

      {/* Recently added products */}
      <div className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Produits récemment ajoutés</h2>
            <p>
              Les derniers produits enregistrés dans votre catalogue.
            </p>
          </div>

          <div className="section-heading-icon">
            <Package size={19} />
          </div>
        </div>

        {products.length === 0 ? (
          <div className="dashboard-empty">
            <Package size={28} />
            <p>Aucun produit enregistré pour le moment.</p>
          </div>
        ) : (
          <div className="dashboard-product-list">
            {products.slice(0, 5).map((product) => (
              <div className="dashboard-product" key={product._id}>
                <div className="product-info">
                  {product.images?.[0]?.url ? (
                    <img
                      src={product.images[0].url}
                      alt={product.label}
                    />
                  ) : (
                    <div className="product-placeholder">
                      <Package size={22} />
                    </div>
                  )}

                  <div className="product-details">
                    <strong>{product.label}</strong>
                    <p>
                      {product.category?.name || "Sans catégorie"}
                    </p>
                  </div>
                </div>

                <div className="product-stock">
                  <strong>
                    {product.quantity} {product.unit}
                  </strong>
                  <span>En stock</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Low stock alerts */}
      <div className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Alertes de stock</h2>
            <p>
              Produits dont la quantité est inférieure ou égale à 5.
            </p>
          </div>

          <div className="section-heading-icon warning">
            <AlertTriangle size={19} />
          </div>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="dashboard-empty success">
            <RefreshCw size={26} />
            <p>Aucune alerte de stock. Tout est en ordre !</p>
          </div>
        ) : (
          <div className="low-stock-list">
            {lowStockProducts.map((product) => (
              <div className="low-stock-item" key={product._id}>
                <div className="low-stock-info">
                  <span className="low-stock-dot" />
                  <strong>{product.label}</strong>
                </div>

                <span className="low-stock-quantity">
                  {product.quantity} {product.unit}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
