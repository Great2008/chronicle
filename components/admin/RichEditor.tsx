"use client";
import { useEditor, EditorContent, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";

export default function RichEditor({ value, onChange }: {
  value: JSONContent | null;
  onChange: (json: JSONContent, text: string) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false } }),
      Image,
    ],
    content: value ?? "",
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: "article-body min-h-[320px] p-4 focus:outline-none" } },
    onUpdate: ({ editor }) => onChange(editor.getJSON(), editor.getText()),
  });

  if (!editor) return <div className="min-h-[360px] border border-forest/25 bg-white" />;

  const btn = (active: boolean) =>
    `px-2.5 py-1 text-sm border ${active ? "bg-forest text-ivory border-forest" : "border-forest/20 bg-white"}`;

  function addLink() {
    if (!editor) return;
    if (editor.isActive("link")) { editor.chain().focus().unsetLink().run(); return; }
    const href = window.prompt("Link address (https://…)");
    if (href && /^(https?:|mailto:|\/)/i.test(href)) editor.chain().focus().setLink({ href }).run();
  }

  function addImage() {
    if (!editor) return;
    const src = window.prompt("Image link (https://…)");
    if (!src || !/^https?:/i.test(src)) return;
    const caption = window.prompt("Caption (optional)") ?? "";
    editor.chain().focus().setImage({ src, alt: caption, title: caption }).run();
  }

  return (
    <div className="border border-forest/25 bg-white">
      <div className="sticky top-0 z-10 flex flex-wrap gap-1.5 border-b border-forest/15 bg-ivory p-2">
        <button type="button" className={btn(editor.isActive("heading", { level: 2 }))}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>Heading</button>
        <button type="button" className={btn(editor.isActive("heading", { level: 3 }))}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>Subheading</button>
        <button type="button" className={btn(editor.isActive("bold"))}
          onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></button>
        <button type="button" className={btn(editor.isActive("italic"))}
          onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></button>
        <button type="button" className={btn(editor.isActive("blockquote"))}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}>Quote</button>
        <button type="button" className={btn(editor.isActive("bulletList"))}
          onClick={() => editor.chain().focus().toggleBulletList().run()}>• List</button>
        <button type="button" className={btn(editor.isActive("orderedList"))}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}>1. List</button>
        <button type="button" className={btn(editor.isActive("link"))} onClick={addLink}>Link</button>
        <button type="button" className={btn(false)} onClick={addImage}>Image</button>
        <button type="button" className={btn(false)} onClick={() => editor.chain().focus().undo().run()}>Undo</button>
        <button type="button" className={btn(false)} onClick={() => editor.chain().focus().redo().run()}>Redo</button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
