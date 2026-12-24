
import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Mail,
  ShieldCheck,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import logo from "../../assets/logo-complet.png";
import "./Login.css";

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from || "/admin/dashboard";

  if (loading) {
    return (
      <main className="login-page">
        <div className="login-loading">
          <LoaderCircle className="login-spinner" size={32} />
          <p>Vérification de votre session...</p>
        </div>
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      setPassword("");
      navigate(
        typeof from === "string" && from.startsWith("/admin/")
          ? from
          : "/admin/dashboard",
        { replace: true }
      );
    } catch {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
  <img
    src={logo}
    alt="Maison Mehdoui"
    className="login-logo"
  />
</div>

        <div className="login-divider" />

        <div className="login-heading">
          <h2>Bienvenue</h2>
          <p>Connectez-vous pour accéder à votre dashboard.</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="email">Adresse email</label>

          <div className="login-input-wrapper">
            <Mail size={18} />

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@maisonmehdoui.tn"
              autoComplete="username"
              required
              disabled={submitting}
              autoFocus
            />
          </div>

          <label htmlFor="password">Mot de passe</label>

          <div className="login-input-wrapper">
            <LockKeyhole size={18} />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              required
              disabled={submitting}
            />

            <button
              type="button"
              className="login-password-toggle"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={
                showPassword
                  ? "Masquer le mot de passe"
                  : "Afficher le mot de passe"
              }
              disabled={submitting}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={submitting || !email.trim() || !password}
          >
            {submitting ? (
              <>
                <LoaderCircle size={18} className="login-spinner" />
                Connexion...
              </>
            ) : (
              "Se connecter"
            )}
          </button>
        </form>

        <div className="login-security">
          <ShieldCheck size={18} />
          <span>Accès sécurisé réservé à l'administration</span>
        </div>
      </section>

      <p className="login-copyright">
        © 2026 Maison Mehdoui · Tous droits réservés
      </p>
    </main>
  );
}
