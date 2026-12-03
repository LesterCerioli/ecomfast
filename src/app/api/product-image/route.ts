import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PRIVATE_HOST_PATTERN =
  /^(localhost|0\.0\.0\.0|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i;

const META_PATTERNS: RegExp[] = [
  /<meta[^>]+property=["']og:image:secure_url["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image:secure_url["']/i,
  /<meta[^>]+property=["']og:image(?::url)?["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::url)?["']/i,
  /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i,
  /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i,
];

const TITLE_PATTERNS: RegExp[] = [
  /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i,
  /<title[^>]*>([^<]+)<\/title>/i,
];

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function absolutize(value: string, baseUrl: string): string | null {
  try {
    return new URL(decodeEntities(value), baseUrl).toString();
  } catch {
    return null;
  }
}

function findFirst(html: string, patterns: RegExp[], baseUrl: string): string | null {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      const resolved = absolutize(match[1], baseUrl);
      if (resolved) return resolved;
    }
  }
  return null;
}

function findJsonLdImage(html: string, baseUrl: string): string | null {
  const scriptPattern =
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

  for (const match of html.matchAll(scriptPattern)) {
    try {
      const data = JSON.parse(match[1]) as unknown;
      const queue: unknown[] = [data];

      while (queue.length > 0) {
        const node = queue.shift();
        if (!node || typeof node !== "object") continue;
        if (Array.isArray(node)) {
          queue.push(...node);
          continue;
        }

        const record = node as Record<string, unknown>;
        const image = record.image;

        if (typeof image === "string") {
          const resolved = absolutize(image, baseUrl);
          if (resolved) return resolved;
        } else if (Array.isArray(image) && typeof image[0] === "string") {
          const resolved = absolutize(image[0], baseUrl);
          if (resolved) return resolved;
        } else if (image && typeof image === "object") {
          queue.push(image);
        }

        if (record["@graph"]) queue.push(record["@graph"]);
      }
    } catch {
      continue;
    }
  }

  return null;
}

function findFirstImg(html: string, baseUrl: string): string | null {
  const imgPattern =
    /<img[^>]+(?:data-src|data-lazy-src|src)=["']([^"']+\.(?:jpe?g|png|webp|avif)(?:\?[^"']*)?)["']/i;
  const match = html.match(imgPattern);
  if (!match?.[1]) return null;
  return absolutize(match[1], baseUrl);
}

function extractTitle(html: string): string | null {
  let raw: string | null = null;
  for (const pattern of TITLE_PATTERNS) {
    const match = html.match(pattern);
    if (match?.[1]) {
      raw = decodeEntities(match[1]);
      break;
    }
  }
  if (!raw) return null;
  const cleaned = raw
    .replace(/\s*[|\-–]\s*TikTok.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > 2 ? cleaned.slice(0, 140) : null;
}

function parseTargetUrl(raw: string): URL | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (PRIVATE_HOST_PATTERN.test(url.hostname)) return null;
    if (!url.hostname.includes(".")) return null;
    return url;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let payload: { url?: string };

  try {
    payload = (await request.json()) as { url?: string };
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 },
    );
  }

  const target = parseTargetUrl((payload.url ?? "").trim());
  if (!target) {
    return NextResponse.json(
      { error: "Informe uma URL pública válida (http ou https)." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(target.toString(), {
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "accept-language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error: `A página respondeu com status ${response.status}. Verifique se o link está acessível publicamente.`,
        },
        { status: 422 },
      );
    }

    const contentType = response.headers.get("content-type") ?? "";

    if (contentType.startsWith("image/")) {
      return NextResponse.json({
        imageUrl: target.toString(),
        title: null,
        source: "direct-image",
      });
    }

    if (!contentType.includes("html") && !contentType.includes("text")) {
      return NextResponse.json(
        { error: "O link não aponta para uma página ou imagem compatível." },
        { status: 422 },
      );
    }

    const html = await response.text();

    const imageUrl =
      findFirst(html, META_PATTERNS, target.toString()) ??
      findJsonLdImage(html, target.toString()) ??
      findFirstImg(html, target.toString());

    if (!imageUrl) {
      return NextResponse.json(
        {
          error:
            "Não encontramos uma imagem nesta página. Você pode colar a URL da imagem manualmente.",
        },
        { status: 422 },
      );
    }

    return NextResponse.json({
      imageUrl,
      title: extractTitle(html),
      source: "metadata",
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      {
        error: timedOut
          ? "A página demorou demais para responder. Tente novamente."
          : "Não foi possível acessar a URL informada.",
      },
      { status: 422 },
    );
  }
}
