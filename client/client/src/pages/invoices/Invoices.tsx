
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  Printer,
  Eye,
  X,
  RefreshCw,
  Receipt,
} from "lucide-react";

import { saleService } from "../../services/saleService";
import type { Sale } from "../../types/sales.types";

import "./Invoices.css";

const formatPrice = (value: number) =>
  `${Number(value || 0).toFixed(3)} DT`;

const formatDate = (value: string) =>
  new Date(value).toLocaleString("fr-TN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

type DatePeriod =
  | "all"
  | "today"
  | "yesterday"
  | "thisWeek"
  | "lastWeek"
  | "thisMonth"
  | "lastMonth";

const getDateRange = (period: DatePeriod) => {
  const now = new Date();

  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const endOfToday = new Date(today);
  endOfToday.setHours(23, 59, 59, 999);

  // La semaine commence le lundi
  const startOfWeek = new Date(today);
  const day = (today.getDay() + 6) % 7;
  startOfWeek.setDate(today.getDate() - day);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);
  endOfWeek.setMilliseconds(-1);

  const startOfLastWeek = new Date(startOfWeek);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

  const endOfLastWeek = new Date(startOfWeek);
  endOfLastWeek.setMilliseconds(-1);

  const startOfMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  );

  const startOfNextMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    1
  );

  const startOfLastMonth = new Date(
    now.getFullYear(),
    now.getMonth() - 1,
    1
  );

  const endOfLastMonth = new Date(startOfMonth);
  endOfLastMonth.setMilliseconds(-1);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const endOfYesterday = new Date(today);
  endOfYesterday.setMilliseconds(-1);

  switch (period) {
    case "today":
      return { start: today, end: endOfToday };

    case "yesterday":
      return {
        start: yesterday,
        end: endOfYesterday,
      };

    case "thisWeek":
      return { start: startOfWeek, end: endOfToday };

    case "lastWeek":
      return {
        start: startOfLastWeek,
        end: endOfLastWeek,
      };

    case "thisMonth":
      return { start: startOfMonth, end: endOfToday };

    case "lastMonth":
      return {
        start: startOfLastMonth,
        end: endOfLastMonth,
      };

    default:
      return { start: null, end: null };
  }
};

const invoiceReference = (sale: Sale) =>
  `MM-${sale._id.slice(-8).toUpperCase()}`;

export default function Invoices() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [dateFilter, setDateFilter] =
    useState<DatePeriod>("all");

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSale, setSelectedSale] =
    useState<Sale | null>(null);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await saleService.getAll();

      setSales(
        [...result].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )
      );
    } catch {
      setError(
        "Impossible de charger les tickets de caisse."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  // Filtrage par période et recherche
  const filteredSales = useMemo(() => {
    const term = search.toLowerCase().trim();
    const { start, end } = getDateRange(dateFilter);

    return sales.filter((sale) => {
      const reference = invoiceReference(sale).toLowerCase();

      const customer =
        `${sale.customer.firstName} ${sale.customer.lastName}`
          .toLowerCase();

      const phone = sale.customer.phone || "";
      const saleDate = new Date(sale.createdAt);

      if (Number.isNaN(saleDate.getTime())) {
        return false;
      }

      const matchesSearch =
        !term ||
        reference.includes(term) ||
        customer.includes(term) ||
        phone.includes(term);

      const matchesStart =
        !start || saleDate >= start;

      const matchesEnd =
        !end || saleDate <= end;

      return (
        matchesSearch &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [sales, search, dateFilter]);

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + sale.total,
    0
  );

  const filteredRevenue = filteredSales.reduce(
    (sum, sale) => sum + sale.total,
    0
  );

  const printInvoice = () => {
    window.print();
  };

  return (
    <div className="invoices-page">

      {/* HEADER */}
      <div className="invoices-header">
        <div>
          

          <h1>Ticket de Caisse</h1>

          <p>
            Consultez et imprimez les tickets de vos ventes.
          </p>
        </div>

        <button
          className="invoices-refresh"
          onClick={loadInvoices}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      {/* STATISTIQUES */}
      <div className="invoice-stats">

        <div className="invoice-stat-card">
          <div className="invoice-stat-icon">
            <Receipt size={20} />
          </div>

          <div>
            <span>Nombre de tickets de caisse</span>
            <strong>{sales.length}</strong>
          </div>
        </div>

        <div className="invoice-stat-card">
          <div className="invoice-stat-icon">
            <FileText size={20} />
          </div>

          <div>
            <span>Montant total des ventes</span>
            <strong>{formatPrice(totalRevenue)}</strong>
          </div>
        </div>

      </div>

      {/* HISTORIQUE */}
      <div className="invoices-content">

        <div className="invoices-toolbar">
          <div>
            <h2>Historique des factures</h2>
            <p>
              Retrouvez toutes les ventes enregistrées.
            </p>
          </div>

          {/* FILTRES */}
          <div className="invoices-filters">

            <div className="invoice-date-filter">
              <label htmlFor="dateFilter">
                Période
              </label>

              <select
                id="dateFilter"
                value={dateFilter}
                onChange={(e) =>
                  setDateFilter(e.target.value as DatePeriod)
                }
              >
                <option value="all">
                  Toutes les dates
                </option>

                <option value="today">
                  Aujourd'hui
                </option>

                <option value="yesterday">
                  Hier
                </option>

                <option value="thisWeek">
                  Cette semaine
                </option>

                <option value="lastWeek">
                  La semaine dernière
                </option>

                <option value="thisMonth">
                  Ce mois
                </option>

                <option value="lastMonth">
                  Le mois dernier
                </option>
              </select>
            </div>

            <div className="invoices-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Référence, client, téléphone..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />
            </div>

            <button
              className="invoice-reset-filters"
              onClick={() => {
                setDateFilter("all");
                setSearch("");
              }}
            >
              Réinitialiser
            </button>

          </div>
        </div>

        {/* ERREUR */}
        {error && (
          <div className="invoices-error">
            {error}
            <button onClick={loadInvoices}>
              Réessayer
            </button>
          </div>
        )}

        {/* TABLEAU */}
        {loading ? (
          <div className="invoices-empty">
            Chargement des tickets de caisse...
          </div>
        ) : filteredSales.length === 0 ? (
          <div className="invoices-empty">
            <FileText size={35} />

            <strong>
              Aucun ticket de caisse trouvé
            </strong>

            <span>
              Aucune vente ne correspond à votre recherche.
            </span>
          </div>
        ) : (
          <div className="invoices-table-wrapper">
            <table className="invoices-table">

              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Date</th>
                  <th>Client</th>
                  <th>Montant</th>
                  <th>Paiement</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSales.map((sale) => (
                  <tr key={sale._id}>

                    <td>
                      <strong className="invoice-reference">
                        {invoiceReference(sale)}
                      </strong>
                    </td>

                    <td>
                      {formatDate(sale.createdAt)}
                    </td>

                    <td>
                      <div className="invoice-customer">
                        <strong>
                          {sale.customer.firstName}{" "}
                          {sale.customer.lastName}
                        </strong>

                        <span>
                          {sale.customer.phone}
                        </span>
                      </div>
                    </td>

                    <td>
                      <strong className="invoice-amount">
                        {formatPrice(sale.total)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`payment-badge ${
                          sale.paymentMethod === "CASH"
                            ? "payment-cash"
                            : "payment-card"
                        }`}
                      >
                        {sale.paymentMethod === "CASH"
                          ? "Espèces"
                          : "Carte"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="invoice-view-button"
                        onClick={() =>
                          setSelectedSale(sale)
                        }
                      >
                        <Eye size={16} />
                        Voir
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {/* FOOTER */}
        <div className="invoices-footer">
          <span>
            {filteredSales.length} ticket(s) affiché(s)
          </span>

          <strong>
            Total filtré : {formatPrice(filteredRevenue)}
          </strong>
        </div>

      </div>

      {/* APERÇU DU TICKET */}
      {selectedSale && (
        <div
          className="invoice-modal-overlay"
          onClick={() => setSelectedSale(null)}
        >
          <div
            className="invoice-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="invoice-modal-toolbar">
              <div>
                <h2>Aperçu du ticket de caisse</h2>

                <p>
                  {invoiceReference(selectedSale)}
                </p>
              </div>

              <div className="invoice-modal-actions">

                <button
                  className="invoice-print-button"
                  onClick={printInvoice}
                >
                  <Printer size={17} />
                  Imprimer
                </button>

                <button
                  className="invoice-close-button"
                  onClick={() => setSelectedSale(null)}
                  aria-label="Fermer"
                >
                  <X size={20} />
                </button>

              </div>
            </div>

            <div className="invoice-preview-scroll">

              <article className="invoice-paper invoice-print-area">

                {/* EN-TÊTE */}
                <div className="invoice-paper-header">

                  <div className="invoice-brand">
                    <span>MAISON</span>
                    <strong>MEHDOUI</strong>
                    <small>
                      Maison de gastronomie fine
                    </small>
                  </div>

                  <div className="invoice-paper-title">
                    <h1>Ticket de Caisse</h1>

                    <strong>
                      {invoiceReference(selectedSale)}
                    </strong>

                    <span>
                      {formatDate(selectedSale.createdAt)}
                    </span>
                  </div>

                </div>

                <div className="invoice-gold-line" />

                {/* CLIENT */}
                <div className="invoice-parties">

                  <div>
                    <span className="invoice-label">
                      ÉMIS PAR
                    </span>

                    <strong>Maison Mehdoui</strong>

                    <span>
                      Gastronomie fine — Tunisie
                    </span>
                  </div>

                  <div>
                    <span className="invoice-label">
                      FACTURÉ À
                    </span>

                    <strong>
                      {selectedSale.customer.firstName}{" "}
                      {selectedSale.customer.lastName}
                    </strong>

                    <span>
                      {selectedSale.customer.phone}
                    </span>
                  </div>

                </div>

                {/* PRODUITS */}
                <table className="invoice-items-table">

                  <thead>
                    <tr>
                      <th>Désignation</th>
                      <th>Quantité</th>
                      <th>Prix unitaire</th>
                      <th>Total</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedSale.items.map((item, index) => (
                      <tr key={`${item.product}-${index}`}>
                        <td>{item.label}</td>

                        <td>
                          {item.quantity}{" "}
                          {item.unit === "KG"
                            ? "kg"
                            : "pièce(s)"}
                        </td>

                        <td>
                          {formatPrice(item.unitPrice)}
                        </td>

                        <td>
                          {formatPrice(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>

                {/* TOTAUX */}
                <div className="invoice-summary">

                  <div>
                    <span>Total à payer</span>

                    <strong>
                      {formatPrice(selectedSale.total)}
                    </strong>
                  </div>

                  <div>
                    <span>Montant reçu</span>

                    <strong>
                      {formatPrice(selectedSale.amountReceived)}
                    </strong>
                  </div>

                  <div>
                    <span>Monnaie rendue</span>

                    <strong>
                      {formatPrice(selectedSale.changeDue)}
                    </strong>
                  </div>

                  <div className="invoice-grand-total">
                    <span>NET À PAYER</span>

                    <strong>
                      {formatPrice(selectedSale.total)}
                    </strong>
                  </div>

                </div>

                {/* PAIEMENT */}
                <div className="invoice-payment-info">
                  <span>Mode de paiement</span>

                  <strong>
                    {selectedSale.paymentMethod === "CASH"
                      ? "Espèces"
                      : "Carte bancaire"}
                  </strong>
                </div>

                {/* FOOTER */}
                <div className="invoice-paper-footer">
                  <strong>
                    Merci pour votre confiance !
                  </strong>

                  <span>
                    MAISON MEHDOUI — Le raffinement tunisien,
                    dans chaque bouchée.
                  </span>
                </div>

              </article>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
