"use client";

import { useEffect, useState } from "react";
import { HiMinus, HiOutlineXMark, HiPlus } from "react-icons/hi2";
import type { Product } from "@/lib/products";

type AddToBagModalProps = {
  product: Product;
  onClose: () => void;
  onAdd: (size: string, quantity: number) => void;
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);

export default function AddToBagModal({
  product,
  onClose,
  onAdd,
}: AddToBagModalProps) {
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button
        aria-label="Close product options"
        className="absolute inset-0 h-full w-full bg-black/50"
        onClick={onClose}
        type="button"
      />
      <section
        aria-labelledby="add-to-bag-title"
        aria-modal="true"
        className="relative z-10 w-full max-w-md rounded-2xl bg-body p-6 shadow-2xl"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className="text-2xl font-medium text-text-dark"
              id="add-to-bag-title"
            >
              Choose your options
            </h2>
            <p className="mt-2 text-sm text-text-light">{product.name}</p>
            <p className="mt-1 text-sm font-semibold text-text-dark">
              {formatPrice(product.price)}
            </p>
          </div>
          <button
            aria-label="Close product options"
            className="rounded-full p-2 text-2xl text-text-dark hover:bg-light"
            onClick={onClose}
            type="button"
          >
            <HiOutlineXMark aria-hidden="true" />
          </button>
        </div>

        <fieldset className="mt-7">
          <legend className="mb-3 text-sm font-semibold text-text-dark">
            Select size
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => (
              <button
                aria-pressed={selectedSize === size}
                className={`min-w-12 rounded-full border px-4 py-2.5 text-sm transition ${
                  selectedSize === size
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-body text-text-dark hover:border-primary"
                }`}
                key={size}
                onClick={() => setSelectedSize(size)}
                type="button"
              >
                {size}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-7 flex items-center justify-between">
          <p className="text-sm font-semibold text-text-dark">Quantity</p>
          <div className="flex h-11 items-center justify-between rounded-full border border-border px-2">
            <button
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center rounded-full text-text-dark hover:bg-light"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              type="button"
            >
              <HiMinus aria-hidden="true" />
            </button>
            <span className="min-w-8 text-center text-sm font-semibold text-text-dark">
              {quantity}
            </span>
            <button
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center rounded-full text-text-dark hover:bg-light"
              onClick={() => setQuantity((value) => value + 1)}
              type="button"
            >
              <HiPlus aria-hidden="true" />
            </button>
          </div>
        </div>

        <button
          className="btn btn-primary mt-7 w-full rounded-full"
          disabled={!selectedSize}
          onClick={() => onAdd(selectedSize, quantity)}
          type="button"
        >
          Add to bag
        </button>
        {!selectedSize && (
          <p className="mt-3 text-center text-xs text-text-light">
            Choose a size to add this item to your bag.
          </p>
        )}
      </section>
    </div>
  );
}
