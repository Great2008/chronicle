import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import EditionPdf, { type ImageMap, type PdfImage } from "@/lib/edition-pdf";
import { getEdition } from "@/lib/edition-data";
import type { DocNode } from "@/components/ArticleBody";

export const runtime = "nodejs";
export const maxDuration = 60;

const SITE = "https://chronicle.ccgworld.org";

// Only JPG and PNG can go into a PDF; anything else is skipped
async function loadImage(url: string): Promise<PdfImage | null> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) return null;
    const type = r.headers.get("content-type") ?? "";
    const format = type.includes("png") ? "png" : type.includes("jpeg") || type.includes("jpg") ? "jpg" : null;
    if (!format) return null;
    return { data: Buffer.from(await r.arrayBuffer()), format };
  } catch {
    return null;
  }
}

function collectImages(node: DocNode | null | undefined, out: Set<string>) {
  if (!node) return;
  if (node.type === "image" && typeof node.attrs?.src === "string") out.add(node.attrs.src);
  node.content?.forEach((c) => collectImages(c, out));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getEdition(slug);
  if (!data) return new Response("Edition not found", { status: 404 });

  const crestUrl = `${SITE}/crest.png`;
  const urls = new Set<string>([crestUrl]);
  if (data.edition.cover_url) urls.add(data.edition.cover_url);
  for (const it of data.items) {
    if (it.article?.featured_image_url) urls.add(it.article.featured_image_url);
    collectImages(it.article?.body, urls);
  }
  const imgs: ImageMap = {};
  await Promise.all([...urls].map(async (u) => { const i = await loadImage(u); if (i) imgs[u] = i; }));

  // Pass 1 finds which page each article starts on; pass 2 prints those numbers in the contents
  const pages: Record<string, number> = {};
  const base = { edition: data.edition, items: data.items, imgs, crestUrl };
  const doc = (p: Record<string, number>, record: (id: string, n: number) => void) =>
    createElement(EditionPdf, { ...base, pages: p, record }) as unknown as ReactElement<DocumentProps>;

  await renderToBuffer(doc({}, (id, n) => { if (!(id in pages)) pages[id] = n; }));
  const pdf = await renderToBuffer(doc(pages, () => {}));

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="the-chronicle-${slug}.pdf"`,
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
