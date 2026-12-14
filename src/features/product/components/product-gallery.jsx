"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import Image from "next/image";

export default function ProductGallery({ images = [], productName }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectedImage = images[selectedIndex] ?? images[0];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        Product Images
      </h2>

      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-slate-50">
        {selectedImage ? (
          <Image
            height={500}
            width={500}
            src={selectedImage}
            alt={productName}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="text-center text-slate-400">
            <ImageOff className="mx-auto mb-2" size={40} />
            <p className="text-sm">No product images</p>
          </div>
        )}
      </div>

      {images.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`View product image ${index + 1}`}
              aria-pressed={selectedImage === image}
              className={`overflow-hidden rounded-lg border-2 ${
                selectedImage === image
                  ? "border-slate-900"
                  : "border-slate-200"
              }`}
            >
              <Image
                height={100}
                width={100}
                src={image}
                alt={`${productName} ${index + 1}`}
                className="h-16 w-16 object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
