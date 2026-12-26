
import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import connectDB from "./config/database";

import productRoutes from "./routes/ProductRoutes";
import categoryRoutes from "./routes/CategoryRoutes";
import uploadRoutes from "./routes/UploadRoutes";
import saleRoutes from "./routes/SaleRoutes";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/AuthRoutes";

const app = express();

// Si le serveur est derrière un reverse proxy en production,
// configure cette valeur selon ton hébergeur.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Origines autorisées
const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  [
    "http://localhost:5173",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
  ].join(",")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Sécurité des en-têtes HTTP
app.use(helmet());
app.use(cookieParser());
// CORS avec cookies
app.use(
  cors({
    origin: (origin, callback) => {
  console.log("========== CORS DEBUG ==========");
  console.log("Origin reçue :", JSON.stringify(origin));
  console.log("Origines autorisées :", JSON.stringify(allowedOrigins));
  console.log(
    "Correspondance :",
    allowedOrigins.includes(origin || "")
  );
  console.log("================================");

  if (!origin || allowedOrigins.includes(origin)) {
    return callback(null, true);
  }

  return callback(new Error("Origin non autorisée par CORS"));
},
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
  })
);

// Limite la taille des requêtes JSON
app.use(express.json({ limit: "100kb" }));
app.use("/api/auth", authRoutes);

// Routes API
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/sales", saleRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Patisserie API is running!" });
});

// Gestion centralisée des erreurs
app.use(
  (
    error: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(error.message);

    if (error.message === "Origin non autorisée par CORS") {
      return res.status(403).json({
        message: "Origine non autorisée",
      });
    }

    return res.status(500).json({
      message: "Une erreur interne est survenue.",
    });
  }
);

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();
