"use client";

import { useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Code,
  Link as LinkIcon,
  Minus,
  Eye,
  FileCode,
  PenLine,
} from "lucide-react";

interface RichHtmlEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export function RichHtmlEditor({
  value,
  onChange,
  placeholder = "Write formatted content here...",
  minHeight = "260px",
}: RichHtmlEditorProps) {
  const [tab, setTab] = useState<"visual" | "html" | "preview">("visual");
  const editorRef = useRef<HTMLDivElement>(null);

  const plainText = value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;
  const readMins = Math.max(1, Math.ceil(wordCount / 200));

  function exec(command: string, arg?: string) {
    if (tab !== "visual") return;
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  function insertLink() {
    const url = window.prompt("Enter URL (e.g. /hotels/chennai or https://...)");
    if (url) exec("createLink", url);
  }

  return (
    <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
      {/* Top Tabs + Word Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab("visual")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === "visual"
                ? "bg-white text-primary-600 shadow-sm border border-slate-200"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            <PenLine className="w-3.5 h-3.5" /> Visual Editor
          </button>
          <button
            type="button"
            onClick={() => setTab("html")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === "html"
                ? "bg-white text-primary-600 shadow-sm border border-slate-200"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            <FileCode className="w-3.5 h-3.5" /> HTML Source
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === "preview"
                ? "bg-white text-primary-600 shadow-sm border border-slate-200"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Live Preview
          </button>
        </div>

        <span className="text-xs text-slate-500 font-medium">
          {wordCount} words · {readMins} min read
        </span>
      </div>

      {/* Formatting Toolbar */}
      {tab === "visual" && (
        <div className="flex flex-wrap items-center gap-1 px-3 py-2 border-b border-slate-200 bg-white">
          <select
            defaultValue="P"
            onChange={(e) => {
              exec("formatBlock", `<${e.target.value}>`);
              e.target.value = "P";
            }}
            className="border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 mr-1"
          >
            <option value="P">Headings / Paragraph</option>
            <option value="H1">H1 — Main Heading</option>
            <option value="H2">H2 — Section Heading</option>
            <option value="H3">H3 — Subheading</option>
            <option value="P">Paragraph</option>
          </select>

          <button
            type="button"
            title="Bold"
            onClick={() => exec("bold")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => exec("italic")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Underline"
            onClick={() => exec("underline")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <Underline className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Strikethrough"
            onClick={() => exec("strikeThrough")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <Strikethrough className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 mx-1" />

          <button
            type="button"
            title="Bullet List"
            onClick={() => exec("insertUnorderedList")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Numbered List"
            onClick={() => exec("insertOrderedList")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Blockquote"
            onClick={() => exec("formatBlock", "<BLOCKQUOTE>")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Code"
            onClick={() => exec("formatBlock", "<PRE>")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <Code className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 mx-1" />

          <button
            type="button"
            title="Insert Link"
            onClick={insertLink}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Horizontal Divider"
            onClick={() => exec("insertHorizontalRule")}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-700"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Editor Body */}
      {tab === "visual" && (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
          dangerouslySetInnerHTML={{ __html: value }}
          data-placeholder={placeholder}
          style={{ minHeight }}
          className="p-4 text-sm text-slate-800 focus:outline-none prose prose-slate max-w-none [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-accent-600 [&_a]:underline"
        />
      )}

      {tab === "html" && (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ minHeight }}
          className="w-full p-4 font-mono text-xs text-slate-800 bg-slate-950/5 focus:outline-none"
        />
      )}

      {tab === "preview" && (
        <div
          style={{ minHeight }}
          className="p-5 text-sm text-slate-800 prose prose-slate max-w-none [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-accent-600 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: value || "<p><em>Nothing to preview yet.</em></p>" }}
        />
      )}
    </div>
  );
}
