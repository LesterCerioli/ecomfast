"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  clearSessionCookie,
  isAuthenticated,
  isValidPassword,
  setSessionCookie,
} from "@/lib/auth";
import {
  categoryExists,
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/queries";
import type { ProductInput, ProductStatus } from "@/lib/types";

export type ProductFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

export type LoginState = {
  error?: string;
};

export type CategoryFormState = {
  error?: string;
  ok?: boolean;
  nonce?: number;
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function parseCurrency(raw: string): number | null {
  if (!raw) return null;
  let normalized = raw.replace(/[^\d.,-]/g, "");
  if (normalized.includes(",")) {
    normalized = normalized.replace(/\./g, "").replace(",", ".");
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

function parseDateTime(raw: string): number | null {
  if (!raw) return null;
  const value = new Date(raw).getTime();
  return Number.isNaN(value) ? null : value;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function revalidateEverything() {
  revalidatePath("/", "layout");
}

export async function saveProductAction(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  if (!(await isAuthenticated())) redirect("/login");

  const idRaw = text(formData, "id");
  const id = idRaw ? Number(idRaw) : null;
  const title = text(formData, "title");
  const description = text(formData, "description");
  const priceRaw = text(formData, "price");
  const originalPriceRaw = text(formData, "originalPrice");
  const affiliateUrl = text(formData, "affiliateUrl");
  const imageUrl = text(formData, "imageUrl");
  const categoryIdRaw = text(formData, "categoryId");
  const publishAtRaw = text(formData, "publishAt");
  const status: ProductStatus =
    text(formData, "status") === "published" ? "published" : "draft";
  const featured = formData.get("featured") === "on";

  const fieldErrors: Record<string, string> = {};

  if (title.length < 3) {
    fieldErrors.title = "Informe um título com pelo menos 3 caracteres.";
  }

  const priceCents = parseCurrency(priceRaw);
  if (priceCents === null || priceCents <= 0) {
    fieldErrors.price = "Informe um preço válido maior que zero.";
  }

  let originalPriceCents: number | null = null;
  if (originalPriceRaw) {
    originalPriceCents = parseCurrency(originalPriceRaw);
    if (originalPriceCents === null) {
      fieldErrors.originalPrice = "Preço original inválido.";
    } else if (priceCents !== null && originalPriceCents <= priceCents) {
      fieldErrors.originalPrice =
        "O preço original deve ser maior que o preço promocional.";
    }
  }

  if (!affiliateUrl || !isHttpUrl(affiliateUrl)) {
    fieldErrors.affiliateUrl =
      "Informe uma URL válida (começando com http:// ou https://).";
  }

  if (imageUrl && !isHttpUrl(imageUrl)) {
    fieldErrors.imageUrl = "A URL da imagem precisa ser válida.";
  }

  let categoryId: number | null = null;
  if (categoryIdRaw) {
    categoryId = Number(categoryIdRaw);
    if (!Number.isInteger(categoryId) || !categoryExists(categoryId)) {
      fieldErrors.categoryId = "Selecione uma categoria válida.";
    }
  }

  let publishAt = parseDateTime(publishAtRaw);
  if (publishAtRaw && publishAt === null) {
    fieldErrors.publishAt = "Data de publicação inválida.";
  }
  if (status === "draft") {
    publishAt = null;
  }

  if (Object.keys(fieldErrors).length > 0 || priceCents === null) {
    return {
      error: "Revise os campos destacados antes de salvar.",
      fieldErrors,
    };
  }

  const input: ProductInput = {
    title,
    description: description || null,
    priceCents,
    originalPriceCents,
    affiliateUrl,
    imageUrl: imageUrl || null,
    categoryId,
    status,
    publishAt,
    featured,
  };

  if (id) {
    if (!Number.isInteger(id) || !getProductById(id)) {
      return { error: "Produto não encontrado." };
    }
    updateProduct(id, input);
  } else {
    createProduct(input);
  }

  revalidateEverything();
  redirect("/admin/produtos?salvo=1");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  if (!(await isAuthenticated())) redirect("/login");

  const id = Number(text(formData, "id"));
  if (Number.isInteger(id) && id > 0) {
    deleteProduct(id);
    revalidateEverything();
  }
  redirect("/admin/produtos?removido=1");
}

export async function createCategoryAction(
  _previous: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  if (!(await isAuthenticated())) redirect("/login");

  const name = text(formData, "name");
  const emoji = text(formData, "emoji");

  if (name.length < 2) {
    return { error: "O nome da categoria precisa ter pelo menos 2 caracteres." };
  }

  createCategory(name, emoji ? emoji.slice(0, 8) : null);
  revalidateEverything();

  return { ok: true, nonce: Date.now() };
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  if (!(await isAuthenticated())) redirect("/login");

  const id = Number(text(formData, "id"));
  if (Number.isInteger(id) && id > 0) {
    deleteCategory(id);
    revalidateEverything();
  }
  redirect("/admin/categorias");
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const password = text(formData, "password");
  const next = text(formData, "next");

  if (!isValidPassword(password)) {
    return { error: "Senha incorreta. Tente novamente." };
  }

  await setSessionCookie();
  redirect(next.startsWith("/") ? next : "/admin");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
