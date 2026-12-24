
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  UserRound,
  CreditCard,
  Banknote,
  Receipt,
  CheckCircle2,
  X,
  RefreshCw,
} from "lucide-react";

import { productService } from "../../services/productService";
import { saleService } from "../../services/saleService";

import type { Product } from "../../types/product.types";
import type {
  PaymentMethod,
  Sale,
  CreateSalePayload,
} from "../../types/sales.types";

import "./CashRegister.css";

interface CartItem {
  product: Product;
  quantity: number;
}

const formatPrice = (value: number) =>
  `${value.toFixed(3)} DT`;

const getCategoryName = (product: Product) =>
  product.category?.name || "Autres";

export default function CashRegister() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tous");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("CASH");

  const [amountReceived, setAmountReceived] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [completedSale, setCompletedSale] =
    useState<Sale | null>(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await productService.getAll();
      setProducts(response.products || []);
    } catch {
      setError("Impossible de charger les produits.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const categories = useMemo(() => {
    const names = products.map(getCategoryName);
    return ["Tous", ...Array.from(new Set(names))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.label
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "Tous" ||
        getCategoryName(product) === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  const total = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const received =
    paymentMethod === "CARD"
      ? total
      : Number(amountReceived) || 0;

  const changeDue = Math.max(0, received - total);

  const addToCart = (product: Product) => {
    if (product.quantity <= 0) return;

    setCart((current) => {
      const existing = current.find(
        (item) => item.product._id === product._id
      );

      const increment = product.unit === "KG" ? 0.5 : 1;

      if (existing) {
        return current.map((item) => {
          if (item.product._id !== product._id) return item;

          const nextQuantity = Math.min(
            product.quantity,
            item.quantity + increment
          );

          return { ...item, quantity: nextQuantity };
        });
      }

      return [
        ...current,
        {
          product,
          quantity: Math.min(increment, product.quantity),
        },
      ];
    });
  };

  const updateQuantity = (
    productId: string,
    quantity: number
  ) => {
    setCart((current) =>
      current
        .map((item) => {
          if (item.product._id !== productId) return item;

          const safeQuantity = Math.min(
            item.product.quantity,
            Math.max(0, quantity)
          );

          return { ...item, quantity: safeQuantity };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((current) =>
      current.filter(
        (item) => item.product._id !== productId
      )
    );
  };

  const clearSaleForm = () => {
    setCart([]);
    setFirstName("");
    setLastName("");
    setPhone("");
    setAmountReceived("");
    setPaymentMethod("CASH");
  };

  const handleCheckout = async () => {
    setError("");

    if (cart.length === 0) {
      setError("Ajoutez au moins un produit au panier.");
      return;
    }

    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      setError("Veuillez renseigner les informations du client.");
      return;
    }

    if (paymentMethod === "CASH" && received < total) {
      setError("Le montant reçu est insuffisant.");
      return;
    }

    const payload: CreateSalePayload = {
      customer: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
      },
      items: cart.map((item) => ({
        productId: item.product._id,
        quantity: item.quantity,
      })),
      amountReceived: received,
      paymentMethod,
    };

    try {
      setSubmitting(true);

      const sale = await saleService.create(payload);

      setCompletedSale(sale);
      clearSaleForm();

      await loadProducts();
    } catch (err) {
      const message =
        (err as {
          response?: { data?: { message?: string } };
        })?.response?.data?.message;

      setError(
        message || "Une erreur est survenue lors de la vente."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cash-register-page">
      <div className="cash-register-header">
        <div>
          
          <h1>Caisse</h1>
          <p>Gestion des ventes et encaissements</p>
        </div>

        <button
          className="cash-refresh-button"
          onClick={loadProducts}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      <div className="cash-terminal">
        <div className="cash-terminal-top">
          <div className="terminal-brand">
            <span className="terminal-light" />
            <span>MAISON MEHDOUI — POINT DE VENTE</span>
          </div>
          <span className="terminal-status">Système prêt</span>
        </div>

        <div className="cash-layout">
          {/* CATALOGUE */}
          <section className="cash-catalog">
            <div className="cash-section-heading">
              <div>
                <h2>Catalogue</h2>
                <p>Sélectionnez les produits</p>
              </div>
              <span className="cash-count">
                {filteredProducts.length} produits
              </span>
            </div>

            <div className="cash-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="cash-categories">
              {categories.map((category) => (
                <button
                  key={category}
                  className={
                    selectedCategory === category ? "selected" : ""
                  }
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="cash-products">
              {loading ? (
                <div className="cash-empty">
                  Chargement des produits...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="cash-empty">
                  Aucun produit trouvé.
                </div>
              ) : (
                filteredProducts.map((product) => (
                  <button
                    key={product._id}
                    className="cash-product-card"
                    onClick={() => addToCart(product)}
                    disabled={product.quantity <= 0}
                  >
                    <div className="cash-product-image">
                      {product.images?.[0]?.url ? (
                        <img
                          src={product.images[0].url}
                          alt={product.label}
                        />
                      ) : (
                        <ShoppingCart size={25} />
                      )}
                      {product.quantity <= 0 && (
                        <span className="out-of-stock">
                          Épuisé
                        </span>
                      )}
                    </div>

                    <div className="cash-product-info">
                      <strong>{product.label}</strong>
                      <span>
                        {formatPrice(product.price)} /{" "}
                        {product.unit === "KG" ? "kg" : "pièce"}
                      </span>
                      <small>
                        Stock : {product.quantity}{" "}
                        {product.unit === "KG" ? "kg" : "pièce(s)"}
                      </small>
                    </div>

                    <span className="cash-add-icon">
                      <Plus size={17} />
                    </span>
                  </button>
                ))
              )}
            </div>
          </section>

          {/* PANIER */}
          <section className="cash-cart">
            <div className="cash-section-heading">
              <div>
                <h2>Ticket de caisse</h2>
                <p>Votre commande en cours</p>
              </div>
              <span className="cart-icon">
                <Receipt size={20} />
              </span>
            </div>

            <div className="cash-cart-items">
              {cart.length === 0 ? (
                <div className="cash-cart-empty">
                  <ShoppingCart size={34} />
                  <strong>Panier vide</strong>
                  <span>
                    Sélectionnez des produits pour commencer.
                  </span>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    className="cash-cart-item"
                    key={item.product._id}
                  >
                    <div className="cart-item-main">
                      <strong>{item.product.label}</strong>
                      <span>
                        {formatPrice(item.product.price)} /{" "}
                        {item.product.unit === "KG" ? "kg" : "pièce"}
                      </span>
                    </div>

                    <div className="cart-item-controls">
                      <button
                        onClick={() =>
                          updateQuantity(
                            item.product._id,
                            item.quantity -
                              (item.product.unit === "KG" ? 0.5 : 1)
                          )
                        }
                        aria-label="Diminuer"
                      >
                        <Minus size={14} />
                      </button>

                      <input
                        type="number"
                        min="0"
                        max={item.product.quantity}
                        step={item.product.unit === "KG" ? "0.001" : "1"}
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(
                            item.product._id,
                            Number(e.target.value)
                          )
                        }
                      />

                      <button
                        onClick={() =>
                          updateQuantity(
                            item.product._id,
                            item.quantity +
                              (item.product.unit === "KG" ? 0.5 : 1)
                          )
                        }
                        aria-label="Augmenter"
                      >
                        <Plus size={14} />
                      </button>

                      <button
                        className="cart-remove"
                        onClick={() =>
                          removeFromCart(item.product._id)
                        }
                        aria-label="Supprimer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <strong className="cart-item-subtotal">
                      {formatPrice(
                        item.product.price * item.quantity
                      )}
                    </strong>
                  </div>
                ))
              )}
            </div>

            <div className="cash-cart-total">
              <span>Total à payer</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              className="cash-clear-button"
              onClick={() => setCart([])}
              disabled={cart.length === 0}
            >
              <Trash2 size={15} />
              Vider le panier
            </button>
          </section>

          {/* ENCAISSEMENT */}
          <section className="cash-checkout">
            <div className="cash-section-heading">
              <div>
                <h2>Encaissement</h2>
                <p>Client et paiement</p>
              </div>
              <UserRound size={21} />
            </div>

            <div className="cash-form-section">
              <label>Prénom</label>
              <input
                type="text"
                placeholder="Prénom du client"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />

              <label>Nom</label>
              <input
                type="text"
                placeholder="Nom du client"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />

              <label>Téléphone</label>
              <input
                type="tel"
                placeholder="Numéro de téléphone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="cash-payment-section">
              <label className="cash-field-label">
                Mode de paiement
              </label>

              <div className="cash-payment-methods">
                <button
                  className={
                    paymentMethod === "CASH" ? "active" : ""
                  }
                  onClick={() => setPaymentMethod("CASH")}
                >
                  <Banknote size={19} />
                  Espèces
                </button>

                <button
                  className={
                    paymentMethod === "CARD" ? "active" : ""
                  }
                  onClick={() => setPaymentMethod("CARD")}
                >
                  <CreditCard size={19} />
                  Carte
                </button>
              </div>

              <label className="cash-field-label">
                Montant reçu
              </label>

              <div className="cash-amount-input">
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  placeholder="0.000"
                  value={
                    paymentMethod === "CARD"
                      ? total.toFixed(3)
                      : amountReceived
                  }
                  disabled={paymentMethod === "CARD"}
                  onChange={(e) =>
                    setAmountReceived(e.target.value)
                  }
                />
                <span>DT</span>
              </div>

              <div className="cash-change">
                <span>Monnaie à rendre</span>
                <strong>{formatPrice(changeDue)}</strong>
              </div>
            </div>

            {error && (
              <div className="cash-error">
                {error}
              </div>
            )}

            <button
              className="cash-pay-button"
              onClick={handleCheckout}
              disabled={
                submitting ||
                cart.length === 0 ||
                (paymentMethod === "CASH" && received < total)
              }
            >
              {submitting ? (
                "Enregistrement..."
              ) : (
                <>
                  <CheckCircle2 size={19} />
                  Valider la vente
                </>
              )}
            </button>
          </section>
        </div>
      </div>

      {/* CONFIRMATION */}
      {completedSale && (
        <div className="sale-modal-overlay">
          <div className="sale-success-modal">
            <button
              className="sale-modal-close"
              onClick={() => setCompletedSale(null)}
            >
              <X size={20} />
            </button>

            <div className="sale-success-icon">
              <CheckCircle2 size={38} />
            </div>

            <h2>Vente enregistrée !</h2>
            <p>La vente a été enregistrée avec succès.</p>

            <div className="sale-receipt">
              <div>
                <span>Client</span>
                <strong>
                  {completedSale.customer.firstName}{" "}
                  {completedSale.customer.lastName}
                </strong>
              </div>

              <div>
                <span>Total</span>
                <strong>{formatPrice(completedSale.total)}</strong>
              </div>

              <div>
                <span>Montant reçu</span>
                <strong>
                  {formatPrice(completedSale.amountReceived)}
                </strong>
              </div>

              <div>
                <span>Monnaie rendue</span>
                <strong>
                  {formatPrice(completedSale.changeDue)}
                </strong>
              </div>

              <div>
                <span>Paiement</span>
                <strong>
                  {completedSale.paymentMethod === "CASH"
                    ? "Espèces"
                    : "Carte"}
                </strong>
              </div>
            </div>

            <button
              className="sale-modal-done"
              onClick={() => setCompletedSale(null)}
            >
              Nouvelle vente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
