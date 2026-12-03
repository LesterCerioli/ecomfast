import type { Metadata } from "next";

import { ProductForm } from "@/components/admin/product-form";
import { getAllCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nova oferta",
};

export default function NewProductPage() {
  const categories = getAllCategories();
  return <ProductForm categories={categories} />;
}
