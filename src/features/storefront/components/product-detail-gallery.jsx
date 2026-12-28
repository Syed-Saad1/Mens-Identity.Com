"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

export default function ProductDetailGallery({ product, variant }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const images = [...new Set([variant?.image, ...(product.images ?? [])].filter(Boolean))];
  const mainImage = images.includes(selectedImage) ? selectedImage : images[0];

  return (
    <div className="relative aspect-[534/574] min-w-0 overflow-hidden rounded-sm bg-surface-container-low">
      {mainImage ? (
        <Image
          src={mainImage}
          alt={product.name}
          width={600}
          height={700}
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="h-full w-full object-contain p-[8%]"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-on-surface-variant">
          <ImageOff size={40} aria-hidden="true" />
          <span className="sr-only">Image unavailable</span>
        </div>
      )}
      {images.length > 1 && (
        <div aria-label="Product images" className="absolute inset-x-0 bottom-2 flex flex-wrap justify-center">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`View product image ${index + 1}`}
              aria-pressed={mainImage === image}
              onClick={() => setSelectedImage(image)}
              className="inline-flex size-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span className={`size-2 rounded-full ${mainImage === image ? "bg-primary" : "bg-text-subtle"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
