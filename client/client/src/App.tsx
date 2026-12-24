
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoutes";
import GuestRoute from "./components/auth/GuestRoute";

import AdminLayout from "./components/layout/AdminLayout";
import Login from "./pages/auth/Login";

import Dashboard from "./pages/Dashboard/Dashboard";
import Products from "./pages/products/Products";
import AddProduct from "./pages/products/AddProduct";
import Categories from "./pages/categories/Categories";
import CashRegister from "./pages/cash-register/CashRegister";
import Invoices from "./pages/invoices/Invoices";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Pages accessibles uniquement aux visiteurs */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Pages réservées à l'administrateur */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route
                path="/"
                element={<Navigate to="/admin/dashboard" replace />}
              />

              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/cash-register" element={<CashRegister />} />
              <Route path="/admin/products" element={<Products />} />
              <Route path="/admin/products/add" element={<AddProduct />} />
              <Route path="/admin/categories" element={<Categories />} />
              <Route path="/admin/invoices" element={<Invoices />} />
            </Route>
          </Route>

          {/* Route inconnue */}
          <Route
            path="*"
            element={<Navigate to="/admin/dashboard" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
