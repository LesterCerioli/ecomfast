import { db } from "./db";
import { slugify } from "./slug";
import type {
  Category,
  CategoryWithCount,
  DashboardStats,
  Product,
  ProductFilter,
  ProductInput,
  ProductStatus,
} from "./types";

type ProductRow = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  price_cents: number;
  original_price_cents: number | null;
  affiliate_url: string;
  image_url: string | null;
  category_id: number | null;
  status: string;
  publish_at: number | null;
  featured: number;
  created_at: number;
  updated_at: number;
  category_name: string | null;
  category_slug: string | null;
};

type CategoryRow = {
  id: number;
  name: string;
  slug: string;
  emoji: string | null;
  created_at: number;
  product_count?: number;
};

const PRODUCT_SELECT = `
  SELECT
    p.*,
    c.name AS category_name,
    c.slug AS category_slug
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
`;

const VISIBLE = "p.status = 'published' AND (p.publish_at IS NULL OR p.publish_at <= ?)";

function mapProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    title: row.title,
    slug: row.slug,
    description: row.description,
    priceCents: Number(row.price_cents),
    originalPriceCents:
      row.original_price_cents === null ? null : Number(row.original_price_cents),
    affiliateUrl: row.affiliate_url,
    imageUrl: row.image_url,
    categoryId: row.category_id === null ? null : Number(row.category_id),
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    status: row.status === "published" ? "published" : "draft",
    publishAt: row.publish_at === null ? null : Number(row.publish_at),
    featured: Number(row.featured) === 1,
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
  };
}

function mapCategory(row: CategoryRow): CategoryWithCount {
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    emoji: row.emoji,
    createdAt: Number(row.created_at),
    productCount: Number(row.product_count ?? 0),
  };
}

export type PublicProductOptions = {
  q?: string;
  category?: string;
  sort?: "recent" | "discount" | "price-asc" | "price-desc";
  limit?: number;
  offset?: number;
};

const SORT_SQL: Record<NonNullable<PublicProductOptions["sort"]>, string> = {
  recent: "COALESCE(p.publish_at, p.created_at) DESC, p.created_at DESC",
  discount: `CASE
      WHEN p.original_price_cents IS NOT NULL AND p.original_price_cents > p.price_cents
      THEN (p.original_price_cents - p.price_cents) * 1.0 / p.original_price_cents
      ELSE 0 END DESC`,
  "price-asc": "p.price_cents ASC",
  "price-desc": "p.price_cents DESC",
};

export function getPublicProducts(options: PublicProductOptions = {}): Product[] {
  const { q, category, sort = "recent", limit = 24, offset = 0 } = options;
  const conditions = [VISIBLE];
  const params: (string | number | null)[] = [Date.now()];

  if (category) {
    conditions.push("c.slug = ?");
    params.push(category);
  }

  if (q?.trim()) {
    const like = `%${q.trim()}%`;
    conditions.push("(p.title LIKE ? OR p.description LIKE ?)");
    params.push(like, like);
  }

  const sql = `${PRODUCT_SELECT}
    WHERE ${conditions.join(" AND ")}
    ORDER BY ${SORT_SQL[sort]}
    LIMIT ? OFFSET ?`;

  params.push(limit, offset);
  const rows = db.prepare(sql).all(...params) as unknown as ProductRow[];
  return rows.map(mapProduct);
}

export function getFeaturedProducts(limit = 4): Product[] {
  const rows = db
    .prepare(
      `${PRODUCT_SELECT}
       WHERE ${VISIBLE} AND p.featured = 1
       ORDER BY COALESCE(p.publish_at, p.created_at) DESC
       LIMIT ?`,
    )
    .all(Date.now(), limit) as unknown as ProductRow[];
  return rows.map(mapProduct);
}

export function getLatestPublicProducts(limit = 8): Product[] {
  const rows = db
    .prepare(
      `${PRODUCT_SELECT}
       WHERE ${VISIBLE}
       ORDER BY COALESCE(p.publish_at, p.created_at) DESC
       LIMIT ?`,
    )
    .all(Date.now(), limit) as unknown as ProductRow[];
  return rows.map(mapProduct);
}

export function getPublicProductBySlug(slug: string): Product | null {
  const row = db
    .prepare(`${PRODUCT_SELECT} WHERE ${VISIBLE} AND p.slug = ? LIMIT 1`)
    .get(Date.now(), slug) as unknown as ProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function getRelatedProducts(
  product: Pick<Product, "id" | "categoryId">,
  limit = 4,
): Product[] {
  if (!product.categoryId) return [];
  const rows = db
    .prepare(
      `${PRODUCT_SELECT}
       WHERE ${VISIBLE} AND p.category_id = ? AND p.id <> ?
       ORDER BY COALESCE(p.publish_at, p.created_at) DESC
       LIMIT ?`,
    )
    .all(Date.now(), product.categoryId, product.id, limit) as unknown as ProductRow[];
  return rows.map(mapProduct);
}

export function getPublicProductsCount(category?: string): number {
  const conditions = [VISIBLE];
  const params: (string | number | null)[] = [Date.now()];
  if (category) {
    conditions.push("c.slug = ?");
    params.push(category);
  }
  const row = db
    .prepare(
      `SELECT COUNT(*) AS count FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE ${conditions.join(" AND ")}`,
    )
    .get(...params) as { count: number };
  return Number(row.count);
}

export function getCategoriesWithCounts(): CategoryWithCount[] {
  const rows = db
    .prepare(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p
         ON p.category_id = c.id
        AND p.status = 'published'
        AND (p.publish_at IS NULL OR p.publish_at <= ?)
       GROUP BY c.id
       ORDER BY c.name ASC`,
    )
    .all(Date.now()) as unknown as CategoryRow[];
  return rows.map(mapCategory);
}

function toCategory(row: CategoryRow): Category {
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    emoji: row.emoji,
    createdAt: Number(row.created_at),
  };
}

export function getAllCategories(): Category[] {
  const rows = db
    .prepare("SELECT * FROM categories ORDER BY name ASC")
    .all() as unknown as CategoryRow[];
  return rows.map(toCategory);
}

export function getCategoryBySlug(slug: string): Category | null {
  const row = db
    .prepare("SELECT * FROM categories WHERE slug = ? LIMIT 1")
    .get(slug) as unknown as CategoryRow | undefined;
  return row ? toCategory(row) : null;
}

export function getAdminProducts(
  filter: ProductFilter = "all",
  q?: string,
): Product[] {
  const conditions: string[] = [];
  const params: (string | number | null)[] = [];
  const now = Date.now();

  if (filter === "published") {
    conditions.push(VISIBLE);
    params.push(now);
  } else if (filter === "scheduled") {
    conditions.push("p.status = 'published' AND p.publish_at > ?");
    params.push(now);
  } else if (filter === "draft") {
    conditions.push("p.status = 'draft'");
  }

  if (q?.trim()) {
    const like = `%${q.trim()}%`;
    conditions.push("(p.title LIKE ? OR p.description LIKE ?)");
    params.push(like, like);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `${PRODUCT_SELECT} ${where}
       ORDER BY p.created_at DESC, p.id DESC`,
    )
    .all(...params) as unknown as ProductRow[];
  return rows.map(mapProduct);
}

export function getProductById(id: number): Product | null {
  const row = db
    .prepare(`${PRODUCT_SELECT} WHERE p.id = ? LIMIT 1`)
    .get(id) as unknown as ProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function getUpcomingProducts(limit = 5): Product[] {
  const rows = db
    .prepare(
      `${PRODUCT_SELECT}
       WHERE p.status = 'published' AND p.publish_at > ?
       ORDER BY p.publish_at ASC
       LIMIT ?`,
    )
    .all(Date.now(), limit) as unknown as ProductRow[];
  return rows.map(mapProduct);
}

export function getRecentProducts(limit = 5): Product[] {
  const rows = db
    .prepare(`${PRODUCT_SELECT} ORDER BY p.created_at DESC, p.id DESC LIMIT ?`)
    .all(limit) as unknown as ProductRow[];
  return rows.map(mapProduct);
}

export function getDashboardStats(): DashboardStats {
  const now = Date.now();
  const row = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'published' AND (publish_at IS NULL OR publish_at <= ?) THEN 1 ELSE 0 END) AS published,
         SUM(CASE WHEN status = 'published' AND publish_at > ? THEN 1 ELSE 0 END) AS scheduled,
         SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS drafts,
         AVG(CASE WHEN original_price_cents > price_cents
               THEN (original_price_cents - price_cents) * 100.0 / original_price_cents
               ELSE NULL END) AS average_discount
       FROM products`,
    )
    .get(now, now) as {
    total: number;
    published: number | null;
    scheduled: number | null;
    drafts: number | null;
    average_discount: number | null;
  };

  const categories = db
    .prepare("SELECT COUNT(*) AS count FROM categories")
    .get() as { count: number };

  return {
    total: Number(row.total),
    published: Number(row.published ?? 0),
    scheduled: Number(row.scheduled ?? 0),
    drafts: Number(row.drafts ?? 0),
    categories: Number(categories.count),
    averageDiscount: Math.round(Number(row.average_discount ?? 0)),
  };
}

function uniqueProductSlug(title: string, excludeId?: number): string {
  const base = slugify(title);
  let candidate = base;
  let counter = 2;

  for (;;) {
    const row = excludeId
      ? (db
          .prepare("SELECT id FROM products WHERE slug = ? AND id <> ? LIMIT 1")
          .get(candidate, excludeId) as { id: number } | undefined)
      : (db
          .prepare("SELECT id FROM products WHERE slug = ? LIMIT 1")
          .get(candidate) as { id: number } | undefined);

    if (!row) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export function createProduct(input: ProductInput): number {
  const now = Date.now();
  const slug = uniqueProductSlug(input.title);
  const result = db
    .prepare(
      `INSERT INTO products (
        title, slug, description, price_cents, original_price_cents,
        affiliate_url, image_url, category_id, status, publish_at,
        featured, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.title,
      slug,
      input.description,
      input.priceCents,
      input.originalPriceCents,
      input.affiliateUrl,
      input.imageUrl,
      input.categoryId,
      input.status,
      input.publishAt,
      input.featured ? 1 : 0,
      now,
      now,
    );
  return Number(result.lastInsertRowid);
}

export function updateProduct(id: number, input: ProductInput): void {
  const slug = uniqueProductSlug(input.title, id);
  db.prepare(
    `UPDATE products SET
      title = ?, slug = ?, description = ?, price_cents = ?,
      original_price_cents = ?, affiliate_url = ?, image_url = ?,
      category_id = ?, status = ?, publish_at = ?, featured = ?,
      updated_at = ?
     WHERE id = ?`,
  ).run(
    input.title,
    slug,
    input.description,
    input.priceCents,
    input.originalPriceCents,
    input.affiliateUrl,
    input.imageUrl,
    input.categoryId,
    input.status,
    input.publishAt,
    input.featured ? 1 : 0,
    Date.now(),
    id,
  );
}

export function deleteProduct(id: number): void {
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
}

function uniqueCategorySlug(name: string): string {
  const base = slugify(name);
  let candidate = base;
  let counter = 2;
  for (;;) {
    const row = db
      .prepare("SELECT id FROM categories WHERE slug = ? LIMIT 1")
      .get(candidate) as { id: number } | undefined;
    if (!row) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export function createCategory(name: string, emoji: string | null): number {
  const result = db
    .prepare(
      "INSERT INTO categories (name, slug, emoji, created_at) VALUES (?, ?, ?, ?)",
    )
    .run(name, uniqueCategorySlug(name), emoji, Date.now());
  return Number(result.lastInsertRowid);
}

export function deleteCategory(id: number): void {
  db.prepare("DELETE FROM categories WHERE id = ?").run(id);
}

export function categoryExists(id: number): boolean {
  const row = db
    .prepare("SELECT id FROM categories WHERE id = ? LIMIT 1")
    .get(id) as { id: number } | undefined;
  return Boolean(row);
}

export function productStatusLabel(status: ProductStatus): string {
  return status === "published" ? "Publicado" : "Rascunho";
}
