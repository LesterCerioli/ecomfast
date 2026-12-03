/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ImageIcon,
  Link2,
  Loader2,
  Save,
  Sparkles,
  Wand2,
} from "lucide-react";

import {
  saveProductAction,
  type ProductFormState,
} from "@/app/admin/actions";
import { toDateTimeLocalValue } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

const initialState: ProductFormState = {};

const fieldClass =
  "w-full rounded-xl border border-line bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-muted-2 transition-colors focus:border-line-strong focus:outline-none";
const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-danger">{message}</p>;
}

export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const [state, formAction, pending] = useActionState(
    saveProductAction,
    initialState,
  );

  const [title, setTitle] = useState(product?.title ?? "");
  const [affiliateUrl, setAffiliateUrl] = useState(product?.affiliateUrl ?? "");
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [fetchingImage, setFetchingImage] = useState(false);
  const [imageFeedback, setImageFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  async function handleFetchImage() {
    setImageFeedback(null);

    if (!affiliateUrl.trim()) {
      setImageFeedback({
        type: "error",
        message: "Cole a URL do produto antes de buscar a imagem.",
      });
      return;
    }

    setFetchingImage(true);
    try {
      const response = await fetch("/api/product-image", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: affiliateUrl.trim() }),
      });

      const data = (await response.json()) as {
        imageUrl?: string;
        title?: string | null;
        error?: string;
      };

      if (!response.ok || !data.imageUrl) {
        throw new Error(data.error ?? "Não foi possível buscar a imagem.");
      }

      setImageUrl(data.imageUrl);
      if (!title.trim() && data.title) {
        setTitle(data.title);
      }
      setImageFeedback({
        type: "success",
        message: "Imagem encontrada e preenchida automaticamente.",
      });
    } catch (error) {
      setImageFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível buscar a imagem.",
      });
    } finally {
      setFetchingImage(false);
    }
  }

  return (
    <form action={formAction} className="space-y-6">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/produtos"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para produtos
          </Link>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
            {product ? "Editar oferta" : "Nova oferta"}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {product
              ? "Atualize os dados do anúncio, o agendamento e a categoria."
              : "Cadastre o anúncio do TikTok Shop, busque a imagem e defina quando publicar."}
          </p>
        </div>
      </div>

      {state.error ? (
        <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {state.error}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-5 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-semibold text-white">
                Detalhes do anúncio
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="title" className={labelClass}>
                  Título do produto
                </label>
                <input
                  id="title"
                  name="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  maxLength={140}
                  placeholder="Ex.: Fone Bluetooth com cancelamento de ruído"
                  className={fieldClass}
                />
                <FieldError message={state.fieldErrors?.title} />
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Descrição
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  maxLength={1200}
                  defaultValue={product?.description ?? ""}
                  placeholder="Descreva os principais benefícios, materiais e diferenciais do produto."
                  className={`${fieldClass} resize-y`}
                />
                <p className="mt-1.5 text-xs text-muted-2">
                  Texto exibido na página pública da oferta.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-5 flex items-center gap-2">
              <Link2 className="h-4 w-4 text-aqua" />
              <h2 className="text-sm font-semibold text-white">
                Link e imagem
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="affiliateUrl" className={labelClass}>
                  URL do produto no TikTok Shop
                </label>
                <input
                  id="affiliateUrl"
                  name="affiliateUrl"
                  value={affiliateUrl}
                  onChange={(event) => setAffiliateUrl(event.target.value)}
                  required
                  inputMode="url"
                  placeholder="https://shop.tiktok.com/view/product/..."
                  className={fieldClass}
                />
                <FieldError message={state.fieldErrors?.affiliateUrl} />
                <button
                  type="button"
                  onClick={handleFetchImage}
                  disabled={fetchingImage}
                  className="mt-2.5 inline-flex h-9 items-center gap-2 rounded-lg border border-aqua/30 bg-aqua/10 px-3 text-xs font-semibold text-aqua transition-colors hover:bg-aqua/15 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {fetchingImage ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="h-3.5 w-3.5" />
                  )}
                  {fetchingImage ? "Buscando imagem..." : "Buscar imagem da URL"}
                </button>
                <p className="mt-2 text-xs text-muted-2">
                  Tentamos ler a imagem de capa (Open Graph) diretamente da
                  página do produto.
                </p>
              </div>

              {imageFeedback ? (
                <div
                  className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                    imageFeedback.type === "success"
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-danger/30 bg-danger/10 text-danger"
                  }`}
                >
                  {imageFeedback.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  {imageFeedback.message}
                </div>
              ) : null}

              <div>
                <label htmlFor="imageUrl" className={labelClass}>
                  URL da imagem
                </label>
                <input
                  id="imageUrl"
                  name="imageUrl"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  inputMode="url"
                  placeholder="https://..."
                  className={fieldClass}
                />
                <FieldError message={state.fieldErrors?.imageUrl} />
              </div>

              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-dashed border-line bg-[#f3f3f5]">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Prévia da imagem do produto"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#a3a3ad]">
                    <ImageIcon className="h-7 w-7" />
                    <span className="text-xs font-medium">
                      A prévia da imagem aparece aqui
                    </span>
                  </span>
                )}
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="mb-5 text-sm font-semibold text-white">Preços</h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="price" className={labelClass}>
                  Preço promocional
                </label>
                <div className="flex items-center rounded-xl border border-line bg-white/5 px-3.5 focus-within:border-line-strong">
                  <span className="text-sm text-muted-2">R$</span>
                  <input
                    id="price"
                    name="price"
                    type="text"
                    inputMode="decimal"
                    required
                    defaultValue={
                      product ? (product.priceCents / 100).toFixed(2) : ""
                    }
                    placeholder="0,00"
                    className="w-full bg-transparent px-2 py-2.5 text-sm text-white placeholder:text-muted-2 focus:outline-none"
                  />
                </div>
                <FieldError message={state.fieldErrors?.price} />
              </div>

              <div>
                <label htmlFor="originalPrice" className={labelClass}>
                  Preço original
                </label>
                <div className="flex items-center rounded-xl border border-line bg-white/5 px-3.5 focus-within:border-line-strong">
                  <span className="text-sm text-muted-2">R$</span>
                  <input
                    id="originalPrice"
                    name="originalPrice"
                    type="text"
                    inputMode="decimal"
                    defaultValue={
                      product?.originalPriceCents
                        ? (product.originalPriceCents / 100).toFixed(2)
                        : ""
                    }
                    placeholder="0,00"
                    className="w-full bg-transparent px-2 py-2.5 text-sm text-white placeholder:text-muted-2 focus:outline-none"
                  />
                </div>
                <FieldError message={state.fieldErrors?.originalPrice} />
                <p className="mt-1.5 text-xs text-muted-2">
                  Opcional. Usado para calcular o selo de desconto.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="mb-5 text-sm font-semibold text-white">
              Publicação
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="categoryId" className={labelClass}>
                  Categoria
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  defaultValue={product?.categoryId ?? ""}
                  className={`${fieldClass} [&>option]:bg-surface`}
                >
                  <option value="">Sem categoria</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.emoji ? `${category.emoji} ` : ""}
                      {category.name}
                    </option>
                  ))}
                </select>
                <FieldError message={state.fieldErrors?.categoryId} />
              </div>

              <div>
                <label htmlFor="status" className={labelClass}>
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  defaultValue={product?.status ?? "published"}
                  className={`${fieldClass} [&>option]:bg-surface`}
                >
                  <option value="published">Publicado</option>
                  <option value="draft">Rascunho (não visível)</option>
                </select>
              </div>

              <div>
                <label htmlFor="publishAt" className={labelClass}>
                  Data de publicação
                </label>
                <input
                  id="publishAt"
                  name="publishAt"
                  type="datetime-local"
                  defaultValue={toDateTimeLocalValue(product?.publishAt ?? null)}
                  suppressHydrationWarning
                  className={`${fieldClass} [color-scheme:dark]`}
                />
                <FieldError message={state.fieldErrors?.publishAt} />
                <p className="mt-1.5 text-xs text-muted-2">
                  Deixe em branco para publicar imediatamente. Datas futuras
                  agendam a oferta automaticamente.
                </p>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white/5 p-3.5 transition-colors hover:border-line-strong">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={product?.featured ?? false}
                  className="mt-0.5 h-4 w-4 accent-[#fe2c55]"
                />
                <span>
                  <span className="block text-sm font-medium text-white">
                    Destacar oferta
                  </span>
                  <span className="block text-xs text-muted">
                    Aparece na seção “Ofertas em alta” da loja.
                  </span>
                </span>
              </label>
            </div>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
        <Link
          href="/admin/produtos"
          className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-medium text-white transition-colors hover:bg-white/5"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {pending ? "Salvando..." : "Salvar anúncio"}
        </button>
      </div>
    </form>
  );
}
