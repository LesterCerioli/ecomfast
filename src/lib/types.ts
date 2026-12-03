export type ProductStatus = "draft" | "published";
export type ProductDisplayStatus = "draft" | "scheduled" | "published";

export type Category = {
  id: number;
  name: string;
  slug: string;
  emoji: string | null;
  createdAt: number;
};

export type CategoryWithCount = Category & {
  productCount: number;
};

export type Product = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  priceCents: number;
  originalPriceCents: number | null;
  affiliateUrl: string;
  imageUrl: string | null;
  categoryId: number | null;
  categoryName: string | null;
  categorySlug: string | null;
  status: ProductStatus;
  publishAt: number | null;
  featured: boolean;
  createdAt: number;
  updatedAt: number;
};

export type ProductInput = {
  title: string;
  description: string | null;
  priceCents: number;
  originalPriceCents: number | null;
  affiliateUrl: string;
  imageUrl: string | null;
  categoryId: number | null;
  status: ProductStatus;
  publishAt: number | null;
  featured: boolean;
};

export type ProductFilter = "all" | ProductDisplayStatus;

export type DashboardStats = {
  total: number;
  published: number;
  scheduled: number;
  drafts: number;
  categories: number;
  averageDiscount: number;
};

export function getDisplayStatus(
  product: Pick<Product, "status" | "publishAt">,
  now = Date.now(),
): ProductDisplayStatus {
  if (product.status === "draft") return "draft";
  if (product.publishAt && product.publishAt > now) return "scheduled";
  return "published";
}
