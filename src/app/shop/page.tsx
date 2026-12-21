"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HiCheck, HiPlus } from "react-icons/hi2";
import { products } from "@/lib/products";
import { useCart } from "@/partials/CartProvider";
import SeoMeta from "@/partials/SeoMeta";
import AddToBagModal from "@/components/AddToBagModal";

type Category = "All" | "Tops" | "Bottoms" | "Layers";

const categories: Category[] = ["All", "Tops", "Bottoms", "Layers"];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);

export default function ShopPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [productToAdd, setProductToAdd] = useState<
    (typeof products)[number] | null
  >(null);
  const { addToBag } = useCart();
  const visibleProducts =
    activeCategory === "All"
      ? products
      : products.filter((product) => product.category === activeCategory);

  return (
    <>
      <SeoMeta
        title="Shop the collection"
        description="Explore thoughtful everyday clothing made with considered fabrics, easy fits, and less fuss."
      />
      <section className="container py-12 md:py-20">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-text-light uppercase">
              Everyday, considered
            </p>
            <h1 className="text-4xl font-medium text-text-dark md:text-5xl">
              Shop the collection
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-text">
              Easy-to-wear pieces, made to feel good and stay in your wardrobe.
            </p>
          </div>
          <div
            aria-label="Filter products by category"
            className="flex flex-wrap gap-2"
            role="group"
          >
            {categories.map((category) => (
              <button
                aria-pressed={activeCategory === category}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  activeCategory === category
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-body text-text-dark hover:border-primary"
                }`}
                key={category}
                onClick={() => setActiveCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
          {visibleProducts.map((product) => (
            <article key={product.id}>
              <div className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-light">
                <Link
                  aria-label={`View ${product.name}`}
                  className="absolute inset-0"
                  href={`/products/${product.id}`}
                >
                  <Image
                    src={product.image}
                    alt={product.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                {product.badge && (
                  <span className="absolute top-3 left-3 rounded-full bg-body px-3 py-1 text-[10px] font-semibold tracking-wide text-text-dark uppercase">
                    {product.badge}
                  </span>
                )}
                <button
                  aria-label={`Add ${product.name} to bag`}
                  className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full bg-body text-text-dark shadow-md transition hover:bg-primary hover:text-white"
                  onClick={() => setProductToAdd(product)}
                  type="button"
                >
                  {addedProductId === product.id ? (
                    <HiCheck aria-hidden="true" />
                  ) : (
                    <HiPlus aria-hidden="true" />
                  )}
                </button>
              </div>
              <div className="flex items-start justify-between gap-2 pt-4">
                <div>
                  <h2 className="text-sm font-semibold text-text-dark md:text-base">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-sm text-text-light">
                    {product.color}
                  </p>
                </div>
                <p className="text-sm font-semibold text-text-dark">
                  {formatPrice(product.price)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
      {productToAdd && (
        <AddToBagModal
          key={productToAdd.id}
          product={productToAdd}
          onClose={() => setProductToAdd(null)}
          onAdd={(size, quantity) => {
            addToBag({ ...productToAdd, size }, quantity);
            setAddedProductId(productToAdd.id);
            setProductToAdd(null);
          }}
        />
      )}
    </>
  );
}
