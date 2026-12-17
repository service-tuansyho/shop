import { notFound } from "next/navigation";
import SeoMeta from "@/partials/SeoMeta";
import { getProduct, products } from "@/lib/products";
import ProductDetails from "./ProductDetails";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <>
      <SeoMeta
        title={product.name}
        description={product.description}
        image={product.image}
      />
      <ProductDetails product={product} />
    </>
  );
}
