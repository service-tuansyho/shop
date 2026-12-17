export type Product = {
  id: string;
  name: string;
  category: "Tops" | "Bottoms" | "Layers";
  price: number;
  image: string;
  alt: string;
  color: string;
  badge: string;
  description: string;
  sizes: string[];
  details: string[];
};

export const products: Product[] = [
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
    description:
      "A soft, breathable everyday tee with a relaxed shape and substantial feel. Designed to hold its form from the first wear onward.",
    sizes: ["XS", "S", "M", "L", "XL"],
    details: [
      "100% combed cotton",
      "Relaxed unisex fit",
      "Prewashed for softness",
      "Machine wash cold",
    ],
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
    description:
      "An easy linen shirt made for warm days and loose, effortless layering. The breezy fabric softens beautifully with every wash.",
    sizes: ["XS", "S", "M", "L", "XL"],
    details: [
      "European flax linen blend",
      "Relaxed silhouette",
      "Natural corozo buttons",
      "Machine wash cold",
    ],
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
    description:
      "Our straight-leg jean sits comfortably at the waist and falls clean from hip to hem. Vintage blue denim gives it a lived-in character.",
    sizes: ["24", "26", "28", "30", "32", "34"],
    details: [
      "Mid-weight cotton denim",
      "Straight leg",
      "Mid-rise waist",
      "Wash separately",
    ],
  },
  {
    id: "soft-knit",
    name: "Soft-knit cardigan",
    category: "Layers",
    price: 112,
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=85",
    alt: "Soft neutral knitwear",
    color: "Moss",
    badge: "",
    description:
      "A cozy knit cardigan with an easy, slightly oversized fit. Soft enough for layering indoors and warm enough for cool mornings.",
    sizes: ["XS", "S", "M", "L", "XL"],
    details: [
      "Soft wool blend",
      "Relaxed fit",
      "Ribbed cuffs and hem",
      "Hand wash cold",
    ],
  },
];

export const getProduct = (id: string) =>
  products.find((product) => product.id === id);
