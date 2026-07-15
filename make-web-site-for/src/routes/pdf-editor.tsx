import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { FileType2, Upload } from "lucide-react";
import { PdfEditor } from "@/components/PdfEditor";
import { trackPageView } from "@/lib/api";

export const Route = createFileRoute("/pdf-editor")({
  head: () => ({ meta: [{ title: "PDF Editor – DocuEdit" }] }),
  component: PdfEditorPage,
});

function getOrCreateSessionId(): string {
  let sid = sessionStorage.getItem("docuedit_sid");
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem("docuedit_sid", sid);
  }
  return sid;
}

function PdfEditorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void trackPageView({
      path: "/pdf-editor",
      referrer: document.referrer,
      sessionId: getOrCreateSessionId(),
    });
  }, []);

  const handleFile = (f: File) => {
    if (f.type === "application/pdf" || f.name.endsWith(".pdf")) {
      setFile(f);
    } else {
      alert("Please select a PDF file.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  if (file) {
    return (
      <div className="flex flex-col" style={{ minHeight: "calc(100vh - 4rem)" }}>
        <PdfEditor file={file} onReset={() => setFile(null)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-10">
        <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
          <FileType2 className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">PDF Editor</h1>
        <p className="mt-2 text-muted-foreground">
          Click on text inside your PDF to edit it directly. Move elements around. Download
          instantly.
        </p>
      </div>

      <div
        className={`border-2 border-dashed rounded-2xl p-16 text-center transition-colors cursor-pointer ${
          dragOver
            ? "border-indigo-500 bg-indigo-50"
            : "border-gray-300 hover:border-indigo-400 hover:bg-gray-50"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
        <p className="text-lg font-semibold text-gray-700">Drop your PDF here</p>
        <p className="mt-1 text-sm text-muted-foreground">or click to browse files</p>
        <p className="mt-3 text-xs text-muted-foreground">
          Supports PDF files. Your file stays in your browser.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      <div className="mt-10 grid sm:grid-cols-3 gap-4 text-sm">
        {[
          {
            title: "Inline Text Editing",
            desc: "Click any text and type to replace it — right on the page.",
          },
          {
            title: "Move Elements",
            desc: "Switch to Move mode and drag any text block to reposition it.",
          },
          {
            title: "Download PDF",
            desc: "Save all changes and download the updated PDF to your device.",
          },
        ].map(({ title, desc }) => (
          <div key={title} className="rounded-xl border p-4 bg-white">
            <p className="font-semibold text-gray-700">{title}</p>
            <p className="mt-1 text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
