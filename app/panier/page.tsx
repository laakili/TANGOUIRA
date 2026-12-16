import type { Metadata } from "next";
import Checkout from "@/components/pages/Checkout";
import { getSettings } from "@/lib/server/repo";

export const metadata: Metadata = { title: "Mon panier", robots: { index: false } };

export default function Page() {
  return <Checkout freeShipping={getSettings().freeShippingThreshold} />;
}
