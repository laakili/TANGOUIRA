import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/pages/ProductDetail";
import ReviewsSection from "@/components/ui/ReviewsSection";
import { getProduct, getProducts } from "@/lib/server/repo";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).id);
  return p ? { title: p.name, description: p.description.slice(0, 160) } : { title: "Produit introuvable" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!getProduct(id)) notFound();
  return (
    <>
      <ProductDetail id={id} products={getProducts()} />
      <ReviewsSection targetType="product" targetId={id} title="Avis clients vérifiés" />
    </>
  );
}
