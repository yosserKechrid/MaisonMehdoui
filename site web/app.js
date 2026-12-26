
/* ============================================================
   Maison Mehdoui · Script partagé par toutes les pages
   1) Configuration API
   2) Header / Footer
   3) Produits dynamiques
   ============================================================ */

/* ---------- 1) Configuration API ---------- */

const CONFIG = {
API_BASE: "https://maisonmehdoui.onrender.com/api",
  ENDPOINT: "/products",
  PARAMS: {
    category: "category",
    limit: "limit",
  },
};

/* ---------- 2) Header / Navigation / Footer ---------- */

const NAV = [
  ["index.html", "Accueil"],
  ["sucre.html", "Sucré"],
  ["sale.html", "Salé"],
  ["tiramisu.html", "Tiramisu"],
  ["charcuterie.html", "Charcuterie"],
  ["index.html#contact", "Contact"],
];

const here = location.pathname.split("/").pop() || "index.html";

const links = NAV.map(([href, label]) =>
  `<a href="${href}"${href === here ? ' aria-current="page"' : ""}>${label}</a>`
).join("");

const $ = (selector) => document.querySelector(selector);

if ($("#site-header")) {
  $("#site-header").innerHTML = `
    <div class="wrap bar">
      <a href="index.html" class="brand">
        <img src="logo.png" alt="Maison Mehdoui">
        <span class="brand-name">MAISON MEHDOUI</span>
      </a>

      <nav aria-label="Navigation principale">
        ${links}
      </nav>
    </div>
  `;
}

if ($("#site-tabs")) {
  $("#site-tabs").innerHTML = links;
}

if ($("#contact")) {
  $("#contact").innerHTML = `
    <div class="wrap">
      <div class="fg">
        <div>
          <div class="fb">MAISON MEHDOUI</div>
          <p>Maison de gastronomie fine, Tunisie</p>

          
<div class="soc">

  <!-- Instagram -->
  <a
    href="https://www.instagram.com/maisonmehdoui/"
    aria-label="Instagram Maison Mehdoui"
    target="_blank"
    rel="noopener noreferrer"
  >
    <svg viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r=".6"/>
    </svg>
  </a>

  <!-- Facebook -->
  <a
    href="https://www.facebook.com/profile.php?id=61597433732133"
    aria-label="Facebook Maison Mehdoui"
    target="_blank"
    rel="noopener noreferrer"
  >
    <svg viewBox="0 0 24 24">
      <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>
    </svg>
  </a>

  <!-- TikTok -->
  <a
    href="https://www.tiktok.com/@maisonmehdoui"
    aria-label="TikTok Maison Mehdoui"
    target="_blank"
    rel="noopener noreferrer"
  >
    <svg viewBox="0 0 24 24">
      <path d="M14 3v11a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2 4.2 5 4.5"/>
    </svg>
  </a>

</div>

        </div>

        <div>
          <h4>Nous Contacter</h4>
          <p>+216 51 51 30 90</p>
        </div>

        <div>
          <h4>Horaires</h4>
          <p>Lundi à samedi : 8 h à 20 h</p>
          <p>Dimanche : 9 h à 13 h</p>
        </div>
      </div>

      <div class="copy">
        © 2026 Maison Mehdoui. Tous droits réservés.
      </div>
    </div>
  `;
}

/* Bandeau slogan */

if ($("#mq")) {
  $("#mq").innerHTML =
    "<span>Le raffinement tunisien, dans chaque bouchée</span>".repeat(8);
}

/* ---------- 3) Produits depuis l'API ---------- */

/* Échapper les données provenant de l'API */

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));

/* Normalisation des produits */

const normalize = (product) => {
  // Récupération des images Supabase
  const images = Array.isArray(product.images)
    ? product.images
        .map((image) => {
          if (typeof image === "string") return image;
          return image?.url || "";
        })
        .filter(Boolean)
    : [
        product.image ||
        product.imageUrl ||
        product.photo ||
        "",
      ].filter(Boolean);

  // Nom du produit
  const name =
    product.label ??
    product.libelle ??
    product.name ??
    product.nom ??
    "";

  // Quantité disponible
  const quantity = Number(product.quantity ?? product.stock ?? 0);

  // Unité
  const unit = product.unit === "KG" ? "KG" : "PIECE";

  return {
    name,
    description: product.description ?? "",
    price: product.price ?? product.prix ?? null,
    images,
    quantity,
    unit,
    available: quantity > 0,
  };
};

/* Formatage du prix */

const money = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Prix sur demande";
  }

  const price = Number(value);

  if (Number.isNaN(price)) {
    return String(value);
  }

  return price.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  }) + " DT";
};

/* Libellé de l'unité */

const unitLabel = (unit) => {
  return unit === "KG" ? "kg" : "pièce";
};

/* Récupération des produits */

async function fetchProducts(category, limit) {
  const url = new URL(
    CONFIG.API_BASE + CONFIG.ENDPOINT,
    location.href
  );

  if (category) {
    url.searchParams.set(CONFIG.PARAMS.category, category);
  }

  if (limit) {
    url.searchParams.set(CONFIG.PARAMS.limit, limit);
  }

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }

  const data = await response.json();

  const list = Array.isArray(data)
    ? data
    : data.products ?? data.data ?? data.items ?? [];

  return (limit ? list.slice(0, limit) : list).map(normalize);
}

/* ---------- 4) Création des cartes ---------- */

const PALETTE = [
  ["#C9D3A0", "#E8C9C9"],
  ["#D9B98A", "#8B5E34"],
  ["#F2E2B8", "#D9B35E"],
  ["#F7E9A8", "#EBD9B4"],
  ["#E9B9C3", "#D8C28F"],
];

const card = (product, index) => {
  const colors = PALETTE[index % PALETTE.length];

  const imagesHTML = product.images.length
  ? product.images.map((image, imageIndex) => `
      <img
        class="product-slide ${imageIndex === 0 ? "active" : ""}"
        src="${esc(image)}"
        alt="${esc(product.name)}"
        loading="lazy"
      >
    `).join("")
  : `
  <div class="product-placeholder">
    <div class="placeholder-circle">
      <img
        src="logo.png"
        alt="Maison Mehdoui"
        class="placeholder-logo"
      >
    </div>
  </div>
`;
  const availability = product.available
    ? `<span class="product-availability available">Disponible</span>`
    : `<span class="product-availability unavailable">Indisponible</span>`;

  return `
    <article class="card">

      <div class="pic product-gallery">
        ${imagesHTML}
      </div>

      <div class="product-card-content">

        <h3 class="product-name">
          ${esc(product.name)}
        </h3>

        ${product.description
          ? `<p class="product-description">${esc(product.description)}</p>`
          : ""
        }

        <div class="product-card-bottom">

          <div class="product-price">
            <strong>${esc(money(product.price))}</strong>
            <span>/ ${unitLabel(product.unit)}</span>
          </div>

          ${availability}

        </div>

      </div>
    </article>
  `;
};

/* ---------- 5) Diaporama au survol ---------- */

function initializeProductSlideshow(container) {
  container.querySelectorAll(".product-gallery").forEach((gallery) => {
    const slides = gallery.querySelectorAll(".product-slide");

    // Pas de diaporama s'il n'y a qu'une seule image
    if (slides.length <= 1) return;

    let currentIndex = 0;
    let interval = null;

    const showNextImage = () => {
      slides[currentIndex].classList.remove("active");

      currentIndex = (currentIndex + 1) % slides.length;

      slides[currentIndex].classList.add("active");
    };

    gallery.addEventListener("mouseenter", () => {
      if (interval) return;

      interval = setInterval(showNextImage, 2000);
    });

    gallery.addEventListener("mouseleave", () => {
      clearInterval(interval);
      interval = null;

      // Retour à la première image
      slides[currentIndex].classList.remove("active");
      currentIndex = 0;
      slides[currentIndex].classList.add("active");
    });
  });
}

/* ---------- 6) Chargement des produits ---------- */

async function loadProducts(element) {
  const limit = Number(element.dataset.limit) || 0;

  element.setAttribute("aria-busy", "true");

  element.innerHTML = Array(limit || 8)
    .fill(`
      <div class="card sk">
        <div class="pic"></div>
        <h3>&nbsp;</h3>
      </div>
    `)
    .join("");

  try {
    const products = await fetchProducts(
      element.dataset.category,
      limit
    );

    if (!products.length) {
      element.innerHTML = `
        <p class="state">
          Aucun produit disponible pour le moment.
        </p>
      `;
      return;
    }

    element.innerHTML = products
      .map((product, index) => card(product, index))
      .join("");

    initializeProductSlideshow(element);

  } catch (error) {
    console.error("Chargement des produits impossible :", error);

    element.innerHTML = `
      <div class="state">
        <p>Impossible de charger les produits pour le moment.</p>
        <button class="btn fill" type="button">
          Réessayer
        </button>
      </div>
    `;

    element.querySelector("button").onclick = () => loadProducts(element);

  } finally {
    element.removeAttribute("aria-busy");
  }
}

/* Initialisation de toutes les listes */

document.querySelectorAll("[data-category]").forEach(loadProducts);


// HERO SLIDESHOW
document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  const slides = document.querySelectorAll(".hero-slide");

  if (!hero || slides.length <= 1) return;

  let currentSlide = 0;
  let interval = null;

  function showNextSlide() {
    slides[currentSlide].classList.remove("active");

    currentSlide = (currentSlide + 1) % slides.length;

    slides[currentSlide].classList.add("active");
  }

  function startSlideshow() {
    if (interval) return;

    interval = setInterval(showNextSlide, 2000);
  }

  function stopSlideshow() {
    clearInterval(interval);
    interval = null;
  }

  hero.addEventListener("mouseenter", stopSlideshow);
  hero.addEventListener("mouseleave", startSlideshow);

  // Pause également lorsque l'onglet est masqué
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopSlideshow();
    } else if (!hero.matches(":hover")) {
      startSlideshow();
    }
  });

  startSlideshow();
});