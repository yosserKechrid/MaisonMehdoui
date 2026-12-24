
import { useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import type { ProductImage } from "../../types/product.types";
import "./ProductGallery.css";

interface ProductGalleryProps {
  images?: ProductImage[];
  productName: string;
}

export default function ProductGallery({
  images = [],
  productName,
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="gallery-empty">
        <ImageIcon size={42} />
        <span>Aucune image disponible</span>
      </div>
    );
  }

  const goToPrevious = () => {
    setActiveIndex((current) =>
      current === 0 ? images.length - 1 : current - 1
    );
  };

  const goToNext = () => {
    setActiveIndex((current) =>
      current === images.length - 1 ? 0 : current + 1
    );
  };

  return (
    <div className="product-gallery">
      <div className="gallery-main">
        <img
          src={images[activeIndex].url}
          alt={`${productName} - image ${activeIndex + 1}`}
        />

        {images.length > 1 && (
          <>
            <button
              className="gallery-arrow gallery-prev"
              onClick={goToPrevious}
              aria-label="Image précédente"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              className="gallery-arrow gallery-next"
              onClick={goToNext}
              aria-label="Image suivante"
            >
              <ChevronRight size={22} />
            </button>

            <span className="gallery-counter">
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="gallery-thumbnails">
          {images.map((image, index) => (
            <button
              key={image._id || image.path || index}
              className={`gallery-thumbnail ${
                activeIndex === index ? "active" : ""
              }`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Afficher l'image ${index + 1}`}
            >
              <img src={image.url} alt={`${productName} ${index + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
