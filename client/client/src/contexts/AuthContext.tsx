
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import api from "../services/api";
import { setAccessToken, subscribeToToken } from "../services/authToken";

export interface AuthUser {
  id: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

interface AuthResponse {
  accessToken: string;
  user?: {
    id?: string;
    _id?: string;
    email: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Partagée entre les montages du contexte, notamment en React StrictMode.
let sessionCheckPromise: Promise<AuthUser | null> | null = null;

function normalizeUser(data: any): AuthUser {
  const user = data?.user ?? data;

  const id = user?.id ?? user?._id;

  if (!id || !user?.email) {
    throw new Error("Réponse utilisateur invalide.");
  }

  return {
    id: String(id),
    email: String(user.email),
  };
}

async function restoreSession(): Promise<AuthUser | null> {
  try {
    const refreshResponse = await api.post<AuthResponse>("/auth/refresh");

    if (!refreshResponse.data.accessToken) {
      throw new Error("Token d'accès absent.");
    }

    setAccessToken(refreshResponse.data.accessToken);

    const userResponse = await api.get("/auth/me");

    return normalizeUser(userResponse.data);
  } catch {
    setAccessToken(null);
    return null;
  }
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    if (!sessionCheckPromise) {
      sessionCheckPromise = restoreSession();
    }

    sessionCheckPromise
      .then((restoredUser) => {
        if (active) {
          setUser(restoredUser);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setLoading(false);
        }
      });

    const unsubscribe = subscribeToToken((token) => {
      if (!token && active) {
        setUser(null);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });

    const { accessToken, user: responseUser } = response.data;

    if (!accessToken || !responseUser) {
      throw new Error("Réponse de connexion invalide.");
    }

    const authenticatedUser = normalizeUser(responseUser);

    setAccessToken(accessToken);
    setUser(authenticatedUser);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit être utilisé dans AuthProvider.");
  }

  return context;
}
