import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading2, Heading3, List, ListOrdered, Quote,
  AlignLeft, AlignCenter, AlignRight, Link2, ImagePlus,
  Undo2, Redo2, Loader2, Minus
} from "lucide-react";
import { toast } from "sonner";
import { uploadArticleImage } from "../../../lib/services/articleService";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  dark?: boolean;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  dark = false,
  placeholder = "Bắt đầu viết câu chuyện làng nghề như trên Word...",
}: RichTextEditorProps) {
  const [uploadingImg, setUploadingImg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          HTMLAttributes: {
            class: "text-emerald-700 underline font-semibold",
          },
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-xl max-w-full h-auto my-4 mx-auto block shadow-sm",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: `tiptap-editor-content min-h-[500px] px-6 sm:px-8 py-6 outline-none text-base leading-[1.8] ${
          dark ? "text-gray-100" : "text-gray-900"
        }`,
      },
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of Array.from(items)) {
          if (item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) {
              event.preventDefault();
              handleUploadAndInsert(file);
              return true;
            }
          }
        }
        return false;
      },
      handleDrop: (_view, event) => {
        const files = event.dataTransfer?.files;
        if (files && files.length > 0 && files[0].type.startsWith("image/")) {
          event.preventDefault();
          handleUploadAndInsert(files[0]);
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  // Sync external value changes (e.g., when switching between edit/new article)
  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  async function handleUploadAndInsert(file: File) {
    if (!editor) return;
    setUploadingImg(true);
    try {
      const url = await uploadArticleImage(file);
      if (url) {
        editor.chain().focus().setImage({ src: url, alt: file.name }).run();
        toast.success("Đã chèn ảnh vào bài viết!");
      } else {
        toast.error("Tải ảnh lên thất bại!");
      }
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    for (const file of files) {
      await handleUploadAndInsert(file);
    }
  }

  function handleSetLink() {
    if (!editor) return;
    const prevUrl = editor.getAttributes("link").href || "";
    const url = window.prompt("Nhập đường dẫn liên kết (URL):", prevUrl);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  if (!editor) return null;

  const btnClass = (active: boolean) =>
    `p-1.5 rounded-lg transition-colors cursor-pointer ${
      active
        ? "bg-emerald-600 text-white"
        : dark
          ? "text-gray-300 hover:bg-gray-700 hover:text-white"
          : "text-gray-700 hover:bg-gray-200/80 hover:text-gray-900"
    }`;

  const dividerClass = `w-px h-5 mx-1 ${dark ? "bg-gray-700" : "bg-gray-200"}`;

  return (
    <div
      className={`rounded-xl border ${
        dark ? "border-gray-700 bg-gray-800/60" : "border-gray-200 bg-white"
      }`}
    >
      {/* Inline scoped editor typography styles */}
      <style>{`
        .tiptap-editor-content p { margin-bottom: 1rem; }
        .tiptap-editor-content h2 { font-size: 1.6rem; font-weight: 700; margin: 1.6rem 0 0.7rem; line-height: 1.3; }
        .tiptap-editor-content h3 { font-size: 1.3rem; font-weight: 700; margin: 1.35rem 0 0.6rem; line-height: 1.35; }
        .tiptap-editor-content ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1rem; }
        .tiptap-editor-content ol { list-style-type: decimal; padding-left: 1.5rem; margin-bottom: 1rem; }
        .tiptap-editor-content li { margin-bottom: 0.4rem; }
        .tiptap-editor-content blockquote {
          border-left: 3px solid #2C5E2E;
          padding: 0.85rem 1.25rem;
          margin: 1.25rem 0;
          border-radius: 0.5rem;
          background: rgba(44, 94, 46, 0.06);
          font-style: italic;
          font-size: 1.05rem;
        }
        .tiptap-editor-content hr { border-color: #E2D7C5; margin: 1.5rem 0; }
        .tiptap-editor-content p.is-editor-empty:first-child::before {
          color: #9ca3af;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }
      `}</style>

      {/* Word-like Sticky Toolbar */}
      <div
        className={`sticky top-0 z-10 px-3 py-2.5 border-b rounded-t-xl flex flex-wrap items-center gap-0.5 ${
          dark ? "border-gray-700 bg-gray-900/95 backdrop-blur-sm" : "border-gray-200 bg-gray-50/95 backdrop-blur-sm"
        }`}
      >
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btnClass(editor.isActive("heading", { level: 2 }))}
          title="Tiêu đề lớn (H2)"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btnClass(editor.isActive("heading", { level: 3 }))}
          title="Tiêu đề mục (H3)"
        >
          <Heading3 className="w-4 h-4" />
        </button>

        <div className={dividerClass} />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btnClass(editor.isActive("bold"))}
          title="In đậm (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btnClass(editor.isActive("italic"))}
          title="In nghiêng (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={btnClass(editor.isActive("underline"))}
          title="Gạch chân (Ctrl+U)"
        >
          <UnderlineIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={btnClass(editor.isActive("strike"))}
          title="Gạch ngang"
        >
          <Strikethrough className="w-4 h-4" />
        </button>

        <div className={dividerClass} />

        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          className={btnClass(editor.isActive({ textAlign: "left" }))}
          title="Căn trái"
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          className={btnClass(editor.isActive({ textAlign: "center" }))}
          title="Căn giữa"
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          className={btnClass(editor.isActive({ textAlign: "right" }))}
          title="Căn phải"
        >
          <AlignRight className="w-4 h-4" />
        </button>

        <div className={dividerClass} />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btnClass(editor.isActive("bulletList"))}
          title="Danh sách dấu chấm"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor.isActive("orderedList"))}
          title="Danh sách đánh số"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btnClass(editor.isActive("blockquote"))}
          title="Trích dẫn lời nghệ nhân"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className={btnClass(false)}
          title="Đường kẻ phân cách"
        >
          <Minus className="w-4 h-4" />
        </button>

        <div className={dividerClass} />

        <button
          type="button"
          onClick={handleSetLink}
          className={btnClass(editor.isActive("link"))}
          title="Chèn / sửa liên kết"
        >
          <Link2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadingImg}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer ml-1 disabled:opacity-60"
          title="Tải ảnh lên và chèn trực tiếp vào bài viết (hỗ trợ dán/kéo thả ảnh)"
        >
          {uploadingImg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
          <span>{uploadingImg ? "Đang tải..." : "Chèn ảnh"}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          onClick={(e) => {
            (e.target as HTMLInputElement).value = "";
          }}
        />

        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            className={`${btnClass(false)} disabled:opacity-35`}
            title="Hoàn tác (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            className={`${btnClass(false)} disabled:opacity-35`}
            title="Làm lại (Ctrl+Y)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* WYSIWYG Canvas */}
      <EditorContent editor={editor} />

      <div
        className={`px-3.5 py-1.5 border-t text-[11px] flex items-center justify-between ${
          dark ? "border-gray-700 bg-gray-900/50 text-gray-400" : "border-gray-100 bg-gray-50 text-gray-500"
        }`}
      >
        <span>Mẹo: Bạn có thể kéo-thả hoặc Ctrl+V để dán ảnh trực tiếp vào khung soạn thảo.</span>
      </div>
    </div>
  );
}
