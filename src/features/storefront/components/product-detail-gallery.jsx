"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

import { getVariantDiscount } from "../utils/storefront.utils";
import Image from "next/image";

export default function ProductDetailGallery({ product, variant }) {
  const [selectedImage, setSelectedImage] = useState(null);

  const images = [
    ...new Set([variant?.image, ...(product.images ?? [])].filter(Boolean)),
  ];

  const mainImage = images.includes(selectedImage) ? selectedImage : images[0];

  const discount = Math.min(99, getVariantDiscount(variant));

  return (
    <div className="flex min-w-0 flex-col gap-sm lg:col-span-6 lg:gap-md">
      <div className="relative aspect-square overflow-hidden rounded-md border border-outline-variant bg-surface lg:rounded-lg">
        {mainImage ? (
          <Image
            height={500}
            width={500}
            src={mainImage}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-on-surface-variant">
            <ImageOff size={48} />
          </div>
        )}

        {discount > 0 && (
          <span className="absolute left-sm top-sm rounded-sm bg-accent-container px-sm py-xs font-label text-label-sm text-on-accent-container lg:left-md lg:top-md lg:text-label-md">
            -{discount}% OFF
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-sm lg:gap-md">
        {images.map((image, index) => (
          <button
            key={image}
            type="button"
            aria-label={`View product image ${index + 1}`}
            aria-pressed={mainImage === image}
            onClick={() => setSelectedImage(image)}
            className={`aspect-square overflow-hidden rounded bg-surface lg:rounded-md ${
              mainImage === image
                ? "border-2 border-primary"
                : "border border-outline-variant hover:border-primary"
            }`}
          >
            <Image
              height={100}
              width={100}
              src={image}
              alt={`${product.name} ${index + 1}`}
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
