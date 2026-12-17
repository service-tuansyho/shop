"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HiArrowLeft, HiCheck, HiMinus, HiPlus } from "react-icons/hi2";
import { Product } from "@/lib/products";
import { useCart } from "@/partials/CartProvider";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);

export default function ProductDetails({ product }: { product: Product }) {
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToBag } = useCart();

  const addProduct = () => {
    for (let index = 0; index < quantity; index += 1) {
      addToBag(product);
    }
    setAdded(true);
  };

  return (
    <section className="container py-8 md:py-14">
      <Link
        href="/#shop"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-text-light hover:text-primary"
      >
        <HiArrowLeft aria-hidden="true" />
        Back to shop
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-light lg:aspect-[5/6]">
          {product.badge && (
            <span className="absolute top-5 left-5 z-10 rounded-full bg-body px-4 py-1.5 text-xs font-semibold tracking-wide text-text-dark uppercase">
              {product.badge}
            </span>
          )}
          <Image
            src={product.image}
            alt={product.alt}
            fill
            priority
            unoptimized
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col justify-center lg:py-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-text-light uppercase">
            {product.category}
          </p>
          <h1 className="mt-3 text-4xl leading-tight font-medium tracking-tight text-text-dark md:text-5xl">
            {product.name}
          </h1>
          <p className="mt-4 text-xl font-semibold text-text-dark">
            {formatPrice(product.price)}
          </p>
          <p className="mt-6 text-base leading-7 text-text">
            {product.description}
          </p>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-text-dark">Color</p>
              <p className="text-sm text-text-light">{product.color}</p>
            </div>
            <div
              aria-label={`Color: ${product.color}`}
              className="h-10 w-10 rounded-full border-4 border-body bg-primary shadow-[0_0_0_1px_var(--color-border)]"
            />
          </div>

          <fieldset className="mt-8">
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

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 items-center justify-between rounded-full border border-border px-2 sm:w-36">
              <button
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-full text-text-dark hover:bg-light"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                type="button"
              >
                <HiMinus aria-hidden="true" />
              </button>
              <span className="text-sm font-semibold text-text-dark">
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
            <button
              className="btn btn-primary h-12 flex-1 rounded-full"
              disabled={!selectedSize}
              onClick={addProduct}
              type="button"
            >
              {added ? (
                <span className="inline-flex items-center gap-2">
                  <HiCheck aria-hidden="true" />
                  Added to bag
                </span>
              ) : (
                "Add to bag"
              )}
            </button>
          </div>
          {!selectedSize && (
            <p className="mt-3 text-xs text-text-light">
              Choose a size to add this item to your bag.
            </p>
          )}

          <div className="mt-8 border-t border-border pt-6">
            <h2 className="text-sm font-semibold text-text-dark">Details</h2>
            <ul className="mt-3 grid gap-2 text-sm text-text-light">
              {product.details.map((detail) => (
                <li key={detail} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  {detail}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
