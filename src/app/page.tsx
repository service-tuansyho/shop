"use client";

import Image from "next/image";
import SeoMeta from "@/partials/SeoMeta";
import { useCart } from "@/partials/CartProvider";
import { useState } from "react";
import { HiArrowRight, HiCheck, HiPlus } from "react-icons/hi2";

type Category = "All" | "Tops" | "Bottoms" | "Layers";

const products = [
  {
    id: "everyday-tee",
    name: "Everyday cotton tee",
    category: "Tops",
    price: 38,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
    alt: "White cotton t-shirt on a model",
    color: "Chalk",
    badge: "Bestseller",
  },
  {
    id: "relaxed-shirt",
    name: "Relaxed linen shirt",
    category: "Tops",
    price: 74,
    image:
      "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=85",
    alt: "Relaxed neutral linen shirt",
    color: "Oat",
    badge: "",
  },
  {
    id: "straight-jean",
    name: "Straight-leg jean",
    category: "Bottoms",
    price: 96,
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=85",
    alt: "Classic blue denim jeans",
    color: "Vintage blue",
    badge: "New",
  },
  {
    id: "soft-knit",
    name: "Soft-knit cardigan",
    category: "Layers",
    price: 112,
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85",
    alt: "Soft neutral knitwear",
    color: "Moss",
    badge: "",
  },
];

const categories: Category[] = ["All", "Tops", "Bottoms", "Layers"];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const { addToBag } = useCart();
  const visibleProducts =
    activeCategory === "All"
      ? products
      : products.filter((product) => product.category === activeCategory);

  const addProduct = (product: (typeof products)[number]) => {
    addToBag(product);
    setAddedProductId(product.id);
  };

  return (
    <>
      <SeoMeta
        title="Everyday pieces, made to stay."
        description="Meet FORME: thoughtful everyday clothing made with considered fabrics, easy fits, and less fuss."
      />
      <div className="overflow-hidden">
        <section className="container py-8 md:py-12">
          <div className="grid overflow-hidden rounded-3xl bg-light md:min-h-[590px] md:grid-cols-2">
            <div className="flex flex-col items-start justify-center px-7 py-12 md:px-12 lg:px-20">
              <span className="mb-6 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                <span className="h-px w-8 bg-primary" />
                The everyday collection
              </span>
              <h1 className="max-w-xl text-5xl leading-[1.05] font-medium tracking-tight text-text-dark md:text-6xl lg:text-7xl">
                Good clothes.
                <br />
                <span className="font-secondary font-normal italic">
                  Better days.
                </span>
              </h1>
              <p className="mt-6 max-w-md text-base leading-7 text-text md:text-lg">
                Thoughtful pieces for wherever the day takes you. Easy to wear,
                made to last, and always unmistakably you.
              </p>
              <a
                className="btn btn-primary mt-8 inline-flex items-center gap-3 rounded-full px-7 py-3"
                href="#shop"
              >
                Shop the collection <HiArrowRight aria-hidden="true" />
              </a>
              <p className="mt-6 text-sm text-text-light">
                Free shipping on orders over $100
              </p>
            </div>
            <div className="relative min-h-[360px] md:min-h-full">
              <Image
                src="https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=1400&q=90"
                alt="Friends wearing relaxed, timeless everyday outfits"
                fill
                priority
                unoptimized
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute right-5 bottom-5 rounded-2xl bg-body/90 px-5 py-4 shadow-lg backdrop-blur-sm md:right-8 md:bottom-8">
                <p className="text-xs tracking-wider text-text-light uppercase">
                  Made for real life
                </p>
                <p className="mt-1 font-secondary text-xl text-text-dark">
                  Wear it your way.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Our values"
          className="container grid grid-cols-2 gap-6 border-y border-border py-7 text-center md:grid-cols-4 md:py-9"
        >
          {[
            "Easy, considered fits",
            "Better-feeling fabrics",
            "Made for repeat wear",
            "Free shipping over $100",
          ].map((value) => (
            <p
              className="text-xs font-medium tracking-wide text-text-dark md:text-sm"
              key={value}
            >
              {value}
            </p>
          ))}
        </section>

        <section className="container py-16 md:py-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-text-light uppercase">
                Less, but better
              </p>
              <h2 className="text-3xl font-medium text-text-dark md:text-4xl">
                Pieces to live in
              </h2>
            </div>
            <a
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              href="#shop"
            >
              Explore the collection <HiArrowRight aria-hidden="true" />
            </a>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                name: "The soft essentials",
                detail: "Comfort, on repeat",
                image:
                  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85",
                alt: "Friends browsing a thoughtfully curated clothing collection",
              },
              {
                name: "The easy layers",
                detail: "A little extra warmth",
                image:
                  "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1000&q=85",
                alt: "A timeless neutral outfit with easy layering",
              },
              {
                name: "The everyday denim",
                detail: "Your new old favorites",
                image:
                  "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=85",
                alt: "Everyday denim styled for a relaxed look",
              },
            ].map((category, index) => (
              <a
                className="group relative min-h-[340px] overflow-hidden rounded-2xl bg-light md:min-h-[430px]"
                href="#shop"
                key={category.name}
              >
                <Image
                  src={category.image}
                  alt={category.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/5 to-transparent" />
                <div className="absolute right-5 bottom-5 left-5 text-white md:right-7 md:bottom-7 md:left-7">
                  <p className="text-xs tracking-wider uppercase">
                    {category.detail}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <h3 className="text-2xl font-medium text-white">
                      {category.name}
                    </h3>
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur"
                    >
                      <HiArrowRight />
                    </span>
                  </div>
                </div>
                {index === 0 && (
                  <span className="absolute top-5 left-5 rounded-full bg-body px-3 py-1 text-[10px] font-semibold tracking-wider text-text-dark uppercase">
                    Made to mix
                  </span>
                )}
              </a>
            ))}
          </div>
        </section>

        <section id="shop" className="scroll-mt-24 bg-light py-16 md:py-24">
          <div className="container">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-text-light uppercase">
                  Your next favorites
                </p>
                <h2
                  className="text-3xl font-medium text-text-dark md:text-4xl"
                  id="new-arrivals"
                >
                  New & noteworthy
                </h2>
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

            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
              {visibleProducts.map((product) => (
                <article key={product.id}>
                  <div className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-body">
                    <Image
                      src={product.image}
                      alt={product.alt}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {product.badge && (
                      <span className="absolute top-3 left-3 rounded-full bg-body px-3 py-1 text-[10px] font-semibold tracking-wide text-text-dark uppercase">
                        {product.badge}
                      </span>
                    )}
                    <button
                      aria-label={`Add ${product.name} to bag`}
                      className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full bg-body text-text-dark shadow-md transition hover:bg-primary hover:text-white"
                      onClick={() => addProduct(product)}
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
                      <h3 className="text-sm font-semibold text-text-dark md:text-base">
                        {product.name}
                      </h3>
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
          </div>
        </section>

        <section
          className="container grid gap-8 py-16 md:grid-cols-2 md:items-center md:gap-16 md:py-24"
          id="story"
        >
          <div className="relative min-h-[380px] overflow-hidden rounded-2xl bg-light md:min-h-[520px]">
            <Image
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
              alt="A considered selection of timeless wardrobe pieces"
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="max-w-lg py-3">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-text-light uppercase">
              A little more intentional
            </p>
            <h2 className="text-4xl leading-tight font-medium text-text-dark md:text-5xl">
              Fewer things.
              <br />
              <span className="font-secondary font-normal italic">
                More feeling.
              </span>
            </h2>
            <p className="mt-6 text-base leading-7 text-text">
              We believe getting dressed should feel simple. So we focus on the
              details that matter: comfortable fabrics, thoughtful fits, and
              pieces that work hard in your wardrobe.
            </p>
            <a
              className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-primary hover:underline"
              href="#shop"
            >
              Find your everyday favorites <HiArrowRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="container pb-16 md:pb-24">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary px-7 py-10 text-white md:flex-row md:items-center md:px-12 md:py-14">
            <div>
              <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">
                A good place to start
              </p>
              <h2 className="max-w-2xl text-3xl leading-tight font-medium text-white md:text-4xl">
                Find the pieces you&apos;ll reach for again and again.
              </h2>
            </div>
            <a
              className="inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary transition hover:bg-light"
              href="#shop"
            >
              Shop all <HiArrowRight aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
