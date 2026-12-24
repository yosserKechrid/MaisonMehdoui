
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Calculator,
  FileText,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import logo from "../../assets/logo.png";
import "./Sidebar.css";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}

export default function Sidebar({
  collapsed,
  setCollapsed,
}: SidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Produits",
      path: "/admin/products",
      icon: Package,
    },
    {
      title: "Catégories",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      title: "Caisse",
      path: "/admin/cash-register",
      icon: Calculator,
    },
    {
      title: "Ticket de Caisse",
      path: "/admin/invoices",
      icon: FileText,
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <img src={logo} alt="Maison Mehdoui" />
        </div>

        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Réduire le menu"
        >
          {collapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}
        </button>
      </div>

      <div className="sidebar-menu">
        <span className="menu-label">MENU PRINCIPAL</span>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
                title={collapsed ? item.title : ""}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-link logout-link"
          onClick={handleLogout}
          title={collapsed ? "Déconnexion" : ""}
        >
          <LogOut size={19} strokeWidth={1.8} />
          <span>Déconnexion</span>
        </button>

        <div className="sidebar-footer">
          <span>© 2026 Maison Mehdoui</span>
        </div>
      </div>
    </aside>
  );
}
