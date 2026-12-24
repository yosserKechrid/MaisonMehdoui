
import { useLocation } from "react-router-dom";
import { Bell, CalendarDays, UserRound } from "lucide-react";
import "./Header.css";

export default function Header() {
  const location = useLocation();

  const pageTitles: Record<string, string> = {
    "/admin/dashboard": "Tableau de bord",
    "/admin/products": "Gestion des produits",
    "/admin/categories": "Gestion des catégories",
    "/admin/orders": "Gestion des commandes",
    "/admin/settings": "Paramètres",
  };

  const currentTitle =
    pageTitles[location.pathname] || "Administration";

  const today = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <header className="admin-header">
      <div className="header-left">
        <div>
          <h2>{currentTitle}</h2>
          <p>Bienvenue dans votre espace Maison Mehdoui</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-date">
          <CalendarDays size={17} />
          <span>{today}</span>
        </div>
{/* 
        <button className="header-icon-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot"></span>
        </button>
*/}
        <div className="header-profile">
          <div className="profile-avatar">
            <UserRound size={20} />
          </div>

          <div className="profile-info">
            <strong>Administrateur</strong>
            <span>Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}
