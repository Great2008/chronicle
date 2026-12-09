import type { ReactNode } from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import type { DocNode } from "@/components/ArticleBody";
import { editionDate, type Edition, type EditionItem } from "@/lib/edition-data";

export type PdfImage = { data: Buffer; format: "jpg" | "png" };
export type ImageMap = Record<string, PdfImage>;

const C = { forest: "#1e3a2b", gold: "#a8823a", ivory: "#faf7ee", ink: "#262829", muted: "#6b6f70" };

const s = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 52, paddingHorizontal: 40, fontFamily: "Times-Roman",
    fontSize: 10.5, lineHeight: 1.5, color: C.ink, backgroundColor: "#ffffff" },
  footer: { position: "absolute", bottom: 24, left: 40, right: 40, flexDirection: "row",
    justifyContent: "space-between", fontFamily: "Helvetica", fontSize: 7, color: C.muted,
    borderTopWidth: 0.5, borderTopColor: C.gold, paddingTop: 5 },
  cover: { backgroundColor: C.forest, color: C.ivory, padding: 0 },
  kicker: { fontFamily: "Helvetica-Bold", fontSize: 8, color: C.gold, marginBottom: 6 },
  title: { fontFamily: "Times-Bold", fontSize: 24, lineHeight: 1.15, color: C.forest },
  summary: { fontFamily: "Times-Italic", fontSize: 12, lineHeight: 1.4, marginTop: 8, color: C.ink },
  byline: { fontFamily: "Helvetica", fontSize: 8, color: C.muted, marginTop: 10, paddingBottom: 10,
    borderBottomWidth: 0.5, borderBottomColor: C.gold, marginBottom: 14 },
  p: { marginBottom: 8, textAlign: "justify" },
  h2: { fontFamily: "Times-Bold", fontSize: 14, color: C.forest, marginTop: 8, marginBottom: 6 },
  h3: { fontFamily: "Times-Bold", fontSize: 12, color: C.forest, marginTop: 6, marginBottom: 4 },
  quote: { borderLeftWidth: 2, borderLeftColor: C.gold, paddingLeft: 10, marginVertical: 6 },
  quoteText: { fontFamily: "Times-Italic", color: C.forest },
  li: { flexDirection: "row", marginBottom: 4 },
  bullet: { width: 14 },
  img: { marginVertical: 8 },
  caption: { fontFamily: "Helvetica", fontSize: 7.5, color: C.muted, marginTop: 3 },
  hr: { borderBottomWidth: 0.5, borderBottomColor: C.gold, marginVertical: 10 },
  sectionHead: { fontFamily: "Helvetica-Bold", fontSize: 8, color: C.gold, marginTop: 12, marginBottom: 4 },
  tocRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
});

type Marks = DocNode["marks"];
function fontFor(marks: Marks, base: "Times" = "Times"): string {
  const b = marks?.some((m) => m.type === "bold");
  const i = marks?.some((m) => m.type === "italic");
  return b && i ? `${base}-BoldItalic` : b ? `${base}-Bold` : i ? `${base}-Italic` : `${base}-Roman`;
}

function inline(nodes?: DocNode[]): ReactNode[] {
  return (nodes ?? []).map((n, i) =>
    n.type === "hardBreak" ? "\n" :
    n.type === "text" ? <Text key={i} style={{ fontFamily: fontFor(n.marks) }}>{n.text}</Text> :
    <Text key={i}>{inline(n.content)}</Text>);
}

function block(n: DocNode, i: number, imgs: ImageMap, inQuote = false): ReactNode {
  switch (n.type) {
    case "paragraph":
      return <Text key={i} style={inQuote ? [s.p, s.quoteText] : s.p}>{inline(n.content)}</Text>;
    case "heading":
      return <Text key={i} style={n.attrs?.level === 3 ? s.h3 : s.h2} minPresenceAhead={40}>{inline(n.content)}</Text>;
    case "blockquote":
      return <View key={i} style={s.quote}>{(n.content ?? []).map((c, j) => block(c, j, imgs, true))}</View>;
    case "bulletList":
    case "orderedList":
      return (
        <View key={i} style={{ marginBottom: 6 }}>
          {(n.content ?? []).map((li, j) => (
            <View key={j} style={s.li}>
              <Text style={s.bullet}>{n.type === "orderedList" ? `${j + 1}.` : "•"}</Text>
              <View style={{ flex: 1 }}>{(li.content ?? []).map((c, k) => block(c, k, imgs))}</View>
            </View>
          ))}
        </View>
      );
    case "image": {
      const img = imgs[String(n.attrs?.src ?? "")];
      if (!img) return null;
      return (
        <View key={i} style={s.img} wrap={false}>
          <Image src={img} />
          {n.attrs?.title ? <Text style={s.caption}>{String(n.attrs.title)}</Text> : null}
        </View>
      );
    }
    case "horizontalRule":
      return <View key={i} style={s.hr} />;
    default:
      return n.content ? <View key={i}>{n.content.map((c, j) => block(c, j, imgs))}</View> : null;
  }
}

function Footer({ label }: { label: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>The Chronicle, {label}</Text>
      <Text render={({ pageNumber }) => `${pageNumber}`} />
    </View>
  );
}

export default function EditionPdf({ edition, items, imgs, crestUrl, pages, record }: {
  edition: Edition; items: EditionItem[]; imgs: ImageMap; crestUrl: string;
  pages: Record<string, number>; record: (id: string, page: number) => void;
}) {
  const label = editionDate(edition) || edition.title;
  const cover = edition.cover_url ? imgs[edition.cover_url] : undefined;
  const crest = imgs[crestUrl];
  let lastSection: string | null = null;

  return (
    <Document title={`The Chronicle, ${edition.title}`} author="Christian Church of God Mission" creator="The Chronicle">
      {/* Cover: a supplied cover image is used as the whole front page, uncropped */}
      {cover ? (
        <Page size="A5" style={s.cover}>
          <Image src={cover} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </Page>
      ) : (
        <Page size="A5" style={s.cover}>
          <View style={{ padding: 32, flexGrow: 1, justifyContent: "center", alignItems: "center" }}>
            {crest ? <Image src={crest} style={{ width: 64, height: 64, marginBottom: 14 }} /> : null}
            <Text style={{ fontFamily: "Times-Bold", fontSize: 38, color: C.ivory }}>The Chronicle</Text>
            <View style={{ width: 60, borderBottomWidth: 1, borderBottomColor: C.gold, marginVertical: 10 }} />
            <Text style={{ fontFamily: "Times-Italic", fontSize: 13, color: C.ivory }}>{edition.title}</Text>
            <Text style={{ fontFamily: "Helvetica", fontSize: 8, color: "#dcc896", marginTop: 6 }}>
              Volume {edition.volume}, Issue {edition.issue}{label ? `, ${label}` : ""}
            </Text>
            <Text style={{ fontFamily: "Helvetica", fontSize: 7, color: "#c9d1cb", marginTop: 18 }}>
              Christian Church of God Mission (CCG WORLD)
            </Text>
          </View>
        </Page>
      )}

      {/* Contents and introduction */}
      <Page size="A5" style={s.page}>
        <Text style={s.title}>Contents</Text>
        <View style={{ marginTop: 10 }}>
          {items.map((it) => {
            const a = it.article!;
            const section = it.section || a.department?.name || null;
            const head = section && section !== lastSection ? section : null;
            lastSection = section;
            return (
              <View key={a.id}>
                {head ? <Text style={s.sectionHead}>{head}</Text> : null}
                <View style={s.tocRow}>
                  <Text style={{ flex: 1, paddingRight: 10 }}>{a.title}</Text>
                  <Text style={{ fontFamily: "Helvetica", fontSize: 8 }}>{pages[a.id] ?? ""}</Text>
                </View>
              </View>
            );
          })}
        </View>
        {edition.intro ? (
          <View style={{ marginTop: 18 }}>
            <Text style={s.kicker}>From the editor</Text>
            {edition.intro.split(/\n\s*\n/).map((para, i) => <Text key={i} style={s.p}>{para.trim()}</Text>)}
          </View>
        ) : null}
        <Footer label={label} />
      </Page>

      {/* Articles, each starting on a new page */}
      {items.map((it) => {
        const a = it.article!;
        const hero = a.featured_image_url ? imgs[a.featured_image_url] : undefined;
        return (
          <Page key={a.id} size="A5" style={s.page}>
            <Text render={({ pageNumber }) => { record(a.id, pageNumber); return ""; }} style={{ fontSize: 1 }} />
            <Text style={s.kicker}>{it.section || a.department?.name || ""}</Text>
            <Text style={s.title}>{a.title}</Text>
            {a.summary ? <Text style={s.summary}>{a.summary}</Text> : null}
            <Text style={s.byline}>{a.author ? `${a.author.name}${a.author.designation ? `, ${a.author.designation}` : ""}` : "The Chronicle"}</Text>
            {hero ? (
              <View style={s.img} wrap={false}>
                <Image src={hero} />
                {a.image_caption || a.image_credit ? (
                  <Text style={s.caption}>{[a.image_caption, a.image_credit ? `Photo: ${a.image_credit}` : ""].filter(Boolean).join(" ")}</Text>
                ) : null}
              </View>
            ) : null}
            {(a.body?.content ?? []).map((n, i) => block(n, i, imgs))}
            <Footer label={label} />
          </Page>
        );
      })}
    </Document>
  );
}
