import { useEffect, useRef, useState } from "react";
import mammoth from "mammoth";
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Type,
  Download,
  RotateCcw,
  Strikethrough,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface WordEditorProps {
  file: File;
  onReset: () => void;
}

type ExecCmd =
  | "bold"
  | "italic"
  | "underline"
  | "strikeThrough"
  | "insertUnorderedList"
  | "insertOrderedList"
  | "justifyLeft"
  | "justifyCenter"
  | "justifyRight";

export function WordEditor({ file, onReset }: WordEditorProps) {
  const [loading, setLoading] = useState(true);
  const [html, setHtml] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      setHtml(result.value);
      setLoading(false);
    };
    void load();
  }, [file]);

  useEffect(() => {
    if (!loading && editorRef.current && html) {
      editorRef.current.innerHTML = html;
    }
  }, [loading, html]);

  const exec = (cmd: ExecCmd, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
  };

  const downloadDocx = async () => {
    const el = editorRef.current;
    if (!el) return;

    // Parse the editor content into docx paragraphs
    const paragraphs: Paragraph[] = [];
    const childNodes = Array.from(el.childNodes);

    const processNode = (node: Node): TextRun[] => {
      const runs: TextRun[] = [];
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? "";
        if (text) runs.push(new TextRun({ text }));
      } else if (node instanceof HTMLElement) {
        const isBold =
          node.tagName === "STRONG" || node.tagName === "B" || node.style.fontWeight === "bold";
        const isItalic =
          node.tagName === "EM" || node.tagName === "I" || node.style.fontStyle === "italic";
        const isUnderline = node.tagName === "U" || node.style.textDecoration.includes("underline");
        for (const child of Array.from(node.childNodes)) {
          const childRuns = processNode(child);
          childRuns.forEach((r) => {
            if (isBold) Object.assign(r, { bold: true });
            if (isItalic) Object.assign(r, { italics: true });
            if (isUnderline) Object.assign(r, { underline: {} });
          });
          runs.push(...childRuns);
        }
      }
      return runs;
    };

    for (const node of childNodes) {
      if (node instanceof HTMLElement) {
        const tag = node.tagName.toLowerCase();
        const text = node.textContent ?? "";
        const runs = processNode(node);
        if (!text.trim() && runs.length === 0) {
          paragraphs.push(new Paragraph({}));
          continue;
        }
        let heading: (typeof HeadingLevel)[keyof typeof HeadingLevel] | undefined;
        if (tag === "h1") heading = HeadingLevel.HEADING_1;
        else if (tag === "h2") heading = HeadingLevel.HEADING_2;
        else if (tag === "h3") heading = HeadingLevel.HEADING_3;

        paragraphs.push(
          new Paragraph({
            heading,
            children: runs.length > 0 ? runs : [new TextRun({ text })],
          }),
        );
      } else if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent?.trim() ?? "";
        if (text) paragraphs.push(new Paragraph({ children: [new TextRun({ text })] }));
      }
    }

    if (paragraphs.length === 0) {
      paragraphs.push(new Paragraph({ children: [new TextRun({ text: " " })] }));
    }

    const doc = new Document({ sections: [{ children: paragraphs }] });
    const buffer = await Packer.toBlob(doc);
    const url = URL.createObjectURL(buffer);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name.replace(".docx", "_edited.docx");
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm text-muted-foreground">Loading document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-4 py-2 border-b bg-white sticky top-16 z-30">
        <Button variant="outline" size="sm" onClick={onReset}>
          Open another file
        </Button>
        <div className="h-5 w-px bg-border mx-1" />
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("bold")}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("italic")}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("underline")}
          title="Underline"
        >
          <Underline className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("strikeThrough")}
          title="Strike"
        >
          <Strikethrough className="w-4 h-4" />
        </Button>
        <div className="h-5 w-px bg-border mx-1" />
        <select
          className="h-8 border rounded px-1 text-sm"
          onChange={(e) => {
            const val = e.target.value;
            if (val === "p") document.execCommand("formatBlock", false, "p");
            else document.execCommand("formatBlock", false, val);
            editorRef.current?.focus();
          }}
          defaultValue="p"
        >
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
        </select>
        <div className="h-5 w-px bg-border mx-1" />
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("justifyLeft")}
          title="Align left"
        >
          <AlignLeft className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("justifyCenter")}
          title="Align center"
        >
          <AlignCenter className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("justifyRight")}
          title="Align right"
        >
          <AlignRight className="w-4 h-4" />
        </Button>
        <div className="h-5 w-px bg-border mx-1" />
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("insertUnorderedList")}
          title="Bullet list"
        >
          <List className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => exec("insertOrderedList")}
          title="Numbered list"
        >
          <ListOrdered className="w-4 h-4" />
        </Button>
        <div className="h-5 w-px bg-border mx-1" />
        <select
          className="h-8 border rounded px-1 text-sm w-16"
          onChange={(e) => {
            document.execCommand("fontSize", false, e.target.value);
            editorRef.current?.focus();
          }}
          defaultValue="3"
        >
          {["1", "2", "3", "4", "5", "6", "7"].map((s) => (
            <option key={s} value={s}>
              {[8, 10, 12, 14, 18, 24, 36][Number(s) - 1]}pt
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <Button size="sm" onClick={downloadDocx} className="bg-indigo-600 hover:bg-indigo-700">
          <Download className="w-4 h-4 mr-1" /> Download DOCX
        </Button>
      </div>

      {/* Editor area */}
      <div className="flex-1 overflow-auto bg-gray-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            spellCheck
            className="bg-white shadow-sm min-h-[800px] p-12 focus:outline-none text-gray-900"
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "14px",
              lineHeight: "1.8",
            }}
          />
        </div>
      </div>
    </div>
  );
}
