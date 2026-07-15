import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { ExcelEditor } from "@/components/ExcelEditor";
import { trackPageView } from "@/lib/api";

export const Route = createFileRoute("/excel-editor")({
  head: () => ({ meta: [{ title: "Excel Editor – DocuEdit" }] }),
  component: ExcelEditorPage,
});

function getOrCreateSessionId(): string {
  let sid = sessionStorage.getItem("docuedit_sid");
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem("docuedit_sid", sid);
  }
  return sid;
}

function ExcelEditorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void trackPageView({
      path: "/excel-editor",
      referrer: document.referrer,
      sessionId: getOrCreateSessionId(),
    });
  }, []);

  const handleFile = (f: File) => {
    if (
      f.name.match(/\.(xlsx?|csv)$/i) ||
      f.type.includes("spreadsheet") ||
      f.type.includes("excel") ||
      f.type.includes("csv")
    ) {
      setFile(f);
    } else {
      alert("Please select a .xlsx, .xls, or .csv file.");
    }
  };

  if (file) {
    return (
      <div className="flex flex-col" style={{ minHeight: "calc(100vh - 4rem)" }}>
        <ExcelEditor file={file} onReset={() => setFile(null)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-10">
        <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
          <FileSpreadsheet className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Excel Editor</h1>
        <p className="mt-2 text-muted-foreground">
          Open your spreadsheet, click any cell to edit, and download when done.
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
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files[0];
          if (f) handleFile(f);
        }}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
        <p className="text-lg font-semibold text-gray-700">Drop your spreadsheet here</p>
        <p className="mt-1 text-sm text-muted-foreground">or click to browse files</p>
        <p className="mt-3 text-xs text-muted-foreground">Supports .xlsx, .xls, and .csv files</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      <div className="mt-10 grid sm:grid-cols-3 gap-4 text-sm">
        {[
          {
            title: "Editable Grid",
            desc: "Click any cell to edit. Double-click to enter edit mode.",
          },
          {
            title: "Keyboard Navigation",
            desc: "Arrow keys, Tab, and Enter to move between cells.",
          },
          {
            title: "Multiple Sheets",
            desc: "All sheets preserved. Switch between them with tabs.",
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
