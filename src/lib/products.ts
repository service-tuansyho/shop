import productData from "@/content/products.json";

export type Product = Omit<(typeof productData)[number], "sku" | "stock">;

export const products: Product[] = productData;

export const getProduct = (id: string) =>
  products.find((product) => product.id === id);

export const getProductStock = (id: string) =>
  productData.find((product) => product.id === id)?.stock ?? 0;
