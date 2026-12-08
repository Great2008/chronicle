import { Fragment, type ReactNode } from "react";

type Mark = { type: string; attrs?: Record<string, unknown> };
export type DocNode = { type: string; text?: string; marks?: Mark[]; attrs?: Record<string, unknown>; content?: DocNode[] };

const SAFE_URL = /^(https?:|mailto:|\/)/i;

function renderText(n: DocNode, key: number) {
  let el: ReactNode = n.text;
  for (const m of n.marks ?? []) {
    if (m.type === "bold") el = <strong>{el}</strong>;
    else if (m.type === "italic") el = <em>{el}</em>;
    else if (m.type === "link") {
      const href = String(m.attrs?.href ?? "");
      if (SAFE_URL.test(href)) el = <a href={href} rel="noopener noreferrer">{el}</a>;
    }
  }
  return <Fragment key={key}>{el}</Fragment>;
}

function render(nodes?: DocNode[]): ReactNode {
  return nodes?.map((n, i) => renderNode(n, i));
}

function renderNode(n: DocNode, i: number): ReactNode {
  switch (n.type) {
    case "text": return renderText(n, i);
    case "paragraph": return <p key={i}>{render(n.content)}</p>;
    case "heading": return n.attrs?.level === 3
      ? <h3 key={i}>{render(n.content)}</h3>
      : <h2 key={i}>{render(n.content)}</h2>;
    case "bulletList": return <ul key={i}>{render(n.content)}</ul>;
    case "orderedList": return <ol key={i}>{render(n.content)}</ol>;
    case "listItem": return <li key={i}>{render(n.content)}</li>;
    case "blockquote": return <blockquote key={i}>{render(n.content)}</blockquote>;
    case "hardBreak": return <br key={i} />;
    case "horizontalRule": return <hr key={i} className="border-forest/20" />;
    case "image": {
      const src = String(n.attrs?.src ?? "");
      if (!SAFE_URL.test(src)) return null;
      const caption = n.attrs?.title ? String(n.attrs.title) : "";
      return (
        <figure key={i}>
          <img src={src} alt={String(n.attrs?.alt ?? "")} loading="lazy" className="w-full" />
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      );
    }
    default: return <Fragment key={i}>{render(n.content)}</Fragment>;
  }
}

export default function ArticleBody({ doc }: { doc: DocNode | null }) {
  return <div className="article-body">{render(doc?.content)}</div>;
}
