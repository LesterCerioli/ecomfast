import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const DB_PATH =
  process.env.DATABASE_PATH ??
  path.join(process.cwd(), "data", "ecomfast.db");

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      emoji TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      price_cents INTEGER NOT NULL DEFAULT 0,
      original_price_cents INTEGER,
      affiliate_url TEXT NOT NULL,
      image_url TEXT,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      publish_at INTEGER,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_visibility
      ON products(status, publish_at);
    CREATE INDEX IF NOT EXISTS idx_products_category
      ON products(category_id);
  `);
}

type SeedCategory = {
  name: string;
  slug: string;
  emoji: string;
};

type SeedProduct = {
  title: string;
  slug: string;
  description: string;
  priceCents: number;
  originalPriceCents: number;
  affiliateUrl: string;
  imageUrl: string;
  categorySlug: string;
  status: "draft" | "published";
  featured: boolean;
  publishOffsetDays: number | null;
};

const SEED_CATEGORIES: SeedCategory[] = [
  { name: "Eletrônicos", slug: "eletronicos", emoji: "🎧" },
  { name: "Moda", slug: "moda", emoji: "👟" },
  { name: "Beleza", slug: "beleza", emoji: "✨" },
  { name: "Casa & Cozinha", slug: "casa-cozinha", emoji: "🏠" },
  { name: "Fitness", slug: "fitness", emoji: "💪" },
  { name: "Acessórios", slug: "acessorios", emoji: "👜" },
];

const SEED_PRODUCTS: SeedProduct[] = [
  {
    title: "Fone Bluetooth com Cancelamento de Ruído",
    slug: "fone-bluetooth-cancelamento-ruido",
    description:
      "Som imersivo, até 30h de bateria e cancelamento ativo de ruído. O fone mais vendido da semana no TikTok Shop.",
    priceCents: 12990,
    originalPriceCents: 24990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000001",
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    categorySlug: "eletronicos",
    status: "published",
    featured: true,
    publishOffsetDays: -6,
  },
  {
    title: "Tênis Chunky Urban Street",
    slug: "tenis-chunky-urban-street",
    description:
      "O tênis que viralizou nos looks de streetwear. Solado alto, couro sintético premium e conforto o dia inteiro.",
    priceCents: 18990,
    originalPriceCents: 29990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000002",
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    categorySlug: "moda",
    status: "published",
    featured: true,
    publishOffsetDays: -4,
  },
  {
    title: "Smartwatch Fit Pro Series 9",
    slug: "smartwatch-fit-pro-series-9",
    description:
      "Monitore treinos, sono e oxigenação com tela AMOLED. Resistente à água e com mais de 100 modos esportivos.",
    priceCents: 15990,
    originalPriceCents: 32990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000003",
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    categorySlug: "eletronicos",
    status: "published",
    featured: true,
    publishOffsetDays: -3,
  },
  {
    title: "Sérum Facial Vitamina C 30ml",
    slug: "serum-facial-vitamina-c-30ml",
    description:
      "Uniformiza o tom, ilumina e reduz manchas. Fórmula vegana com ácido hialurônico para hidratação profunda.",
    priceCents: 4990,
    originalPriceCents: 8990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000004",
    imageUrl:
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=900&q=80",
    categorySlug: "beleza",
    status: "published",
    featured: true,
    publishOffsetDays: -2,
  },
  {
    title: "Bolsa Tote Couro Eco",
    slug: "bolsa-tote-couro-eco",
    description:
      "Espaçosa, leve e com acabamento premium. Cabe notebook, necessaire e tudo que você precisa no dia a dia.",
    priceCents: 11990,
    originalPriceCents: 19990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000005",
    imageUrl:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
    categorySlug: "acessorios",
    status: "published",
    featured: false,
    publishOffsetDays: -1,
  },
  {
    title: "Óculos de Sol Retrô UV400",
    slug: "oculos-de-sol-retro-uv400",
    description:
      "Proteção UV400 com lentes polarizadas e armação leve. O acessório queridinho dos creators.",
    priceCents: 3990,
    originalPriceCents: 7990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000006",
    imageUrl:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80",
    categorySlug: "acessorios",
    status: "published",
    featured: false,
    publishOffsetDays: 0,
  },
  {
    title: "Câmera de Bolso 4K para Vlog",
    slug: "camera-de-bolso-4k-vlog",
    description:
      "Grave em 4K com estabilização eletrônica e microfone embutido. Compacta, perfeita para criar conteúdo.",
    priceCents: 27990,
    originalPriceCents: 44990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000007",
    imageUrl:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    categorySlug: "eletronicos",
    status: "published",
    featured: true,
    publishOffsetDays: 2,
  },
  {
    title: "Luminária de Mesa Aurora RGB",
    slug: "luminaria-de-mesa-aurora-rgb",
    description:
      "Ilumine seu setup com 16 milhões de cores e controle por app. Design minimalista com carregamento USB-C.",
    priceCents: 8990,
    originalPriceCents: 14990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000008",
    imageUrl:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    categorySlug: "casa-cozinha",
    status: "published",
    featured: false,
    publishOffsetDays: -5,
  },
  {
    title: "Kit Halteres Ajustáveis 20kg",
    slug: "kit-halteres-ajustaveis-20kg",
    description:
      "Treine em casa com pesos ajustáveis de 2 a 10kg por haltere. Revestimento antiderrapante e travas de segurança.",
    priceCents: 22990,
    originalPriceCents: 39990,
    affiliateUrl: "https://shop.tiktok.com/view/product/1729400000000000009",
    imageUrl:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80",
    categorySlug: "fitness",
    status: "draft",
    featured: false,
    publishOffsetDays: null,
  },
];

function seed(db: DatabaseSync) {
  const insertCategory = db.prepare(
    "INSERT INTO categories (name, slug, emoji, created_at) VALUES (?, ?, ?, ?)",
  );
  const insertProduct = db.prepare(`
    INSERT INTO products (
      title, slug, description, price_cents, original_price_cents,
      affiliate_url, image_url, category_id, status, publish_at,
      featured, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN IMMEDIATE");
  try {
    const categoryCount = db
      .prepare("SELECT COUNT(*) AS count FROM categories")
      .get() as { count: number };

    if (Number(categoryCount.count) > 0) {
      db.exec("COMMIT");
      return;
    }

    const now = Date.now();
    const categoryIds = new Map<string, number>();
    for (const category of SEED_CATEGORIES) {
      const result = insertCategory.run(
        category.name,
        category.slug,
        category.emoji,
        now,
      );
      categoryIds.set(category.slug, Number(result.lastInsertRowid));
    }

    for (const product of SEED_PRODUCTS) {
      const publishAt =
        product.publishOffsetDays === null
          ? null
          : now + product.publishOffsetDays * 24 * 60 * 60 * 1000;

      insertProduct.run(
        product.title,
        product.slug,
        product.description,
        product.priceCents,
        product.originalPriceCents,
        product.affiliateUrl,
        product.imageUrl,
        categoryIds.get(product.categorySlug) ?? null,
        product.status,
        publishAt,
        product.featured ? 1 : 0,
        now,
        now,
      );
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function createDatabase(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const database = new DatabaseSync(DB_PATH);
  database.exec("PRAGMA busy_timeout = 8000;");
  database.exec("PRAGMA foreign_keys = ON;");
  try {
    database.exec("PRAGMA journal_mode = WAL;");
  } catch {
    // Another process may hold the write lock while switching journal mode.
  }
  migrate(database);
  seed(database);
  return database;
}

const globalForDb = globalThis as unknown as {
  __ecomfastDb?: DatabaseSync;
};

let instance: DatabaseSync | null = null;

function getDatabase(): DatabaseSync {
  if (!instance) {
    instance = globalForDb.__ecomfastDb ?? createDatabase();
    globalForDb.__ecomfastDb = instance;
  }
  return instance;
}

export const db: DatabaseSync = new Proxy({} as DatabaseSync, {
  get(_target, property) {
    const database = getDatabase();
    const value = Reflect.get(database, property);
    return typeof value === "function" ? value.bind(database) : value;
  },
});
