import { useCallback, useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  Download,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  MousePointer2,
  Move,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).href;

interface TextBlock {
  id: string;
  originalText: string;
  text: string;
  pdfX: number;
  pdfY: number;
  cssX: number;
  cssY: number;
  cssWidth: number;
  cssHeight: number;
  fontSize: number;
  pageIndex: number;
  modified: boolean;
  deltaX: number;
  deltaY: number;
}

interface PageData {
  pageIndex: number;
  cssWidth: number;
  cssHeight: number;
  scale: number;
  textBlocks: TextBlock[];
}

interface PdfEditorProps {
  file: File;
  onReset: () => void;
}

export function PdfEditor({ file, onReset }: PdfEditorProps) {
  const [pages, setPages] = useState<PageData[]>([]);
  const [textBlocks, setTextBlocks] = useState<TextBlock[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tool, setTool] = useState<"select" | "move">("select");
  const [scale, setScale] = useState(1.4);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pageCount, setPageCount] = useState(0);
  const [dragging, setDragging] = useState<{ id: string; startX: number; startY: number } | null>(
    null,
  );
  const originalBytesRef = useRef<Uint8Array | null>(null);
  const canvasRefs = useRef<Map<string, HTMLCanvasElement>>(new Map());

  const loadPdf = useCallback(async () => {
    setLoading(true);
    const arrayBuffer = await file.arrayBuffer();
    originalBytesRef.current = new Uint8Array(arrayBuffer);
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
    setPageCount(pdf.numPages);

    const allPages: PageData[] = [];
    const allBlocks: TextBlock[] = [];

    for (let i = 0; i < pdf.numPages; i++) {
      const page = await pdf.getPage(i + 1);
      const viewport = page.getViewport({ scale });
      const textContent = await page.getTextContent();

      const pageBlocks: TextBlock[] = [];
      for (const item of textContent.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const t = item.transform as number[];
        const fontSizeInPDF = Math.sqrt(t[0] * t[0] + t[1] * t[1]);
        const cssHeight = fontSizeInPDF * scale;
        const cssX = t[4] * scale;
        const cssY = viewport.height - t[5] * scale - cssHeight;
        const cssWidth = Math.max((item.width ?? 0) * scale, cssHeight * item.str.length * 0.5);

        const block: TextBlock = {
          id: `${i}-${allBlocks.length}-${pageBlocks.length}`,
          originalText: item.str,
          text: item.str,
          pdfX: t[4],
          pdfY: t[5],
          cssX,
          cssY,
          cssWidth,
          cssHeight: Math.max(cssHeight, 10),
          fontSize: fontSizeInPDF,
          pageIndex: i,
          modified: false,
          deltaX: 0,
          deltaY: 0,
        };
        pageBlocks.push(block);
        allBlocks.push(block);
      }

      allPages.push({
        pageIndex: i,
        cssWidth: viewport.width,
        cssHeight: viewport.height,
        scale,
        textBlocks: pageBlocks,
      });
    }

    setPages(allPages);
    setTextBlocks(allBlocks);
    setLoading(false);

    // render canvases after state update
    setTimeout(async () => {
      const pdf2 = await pdfjsLib.getDocument({ data: originalBytesRef.current!.slice(0) }).promise;
      for (let i = 0; i < allPages.length; i++) {
        const canvasKey = `page-${i}`;
        const canvas = canvasRefs.current.get(canvasKey);
        if (!canvas) continue;
        const page = await pdf2.getPage(i + 1);
        const viewport = page.getViewport({ scale });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          await page.render({
            canvasContext: ctx as unknown as object,
            viewport,
            canvas,
          } as Parameters<typeof page.render>[0]).promise;
        }
      }
    }, 100);
  }, [file, scale]);

  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  const updateText = (id: string, newText: string) => {
    setTextBlocks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, text: newText, modified: b.originalText !== newText } : b,
      ),
    );
  };

  const handleMouseDown = (e: React.MouseEvent, block: TextBlock) => {
    if (tool !== "move") return;
    e.preventDefault();
    setDragging({
      id: block.id,
      startX: e.clientX - block.deltaX,
      startY: e.clientY - block.deltaY,
    });
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      setTextBlocks((prev) =>
        prev.map((b) =>
          b.id === dragging.id
            ? {
                ...b,
                deltaX: e.clientX - dragging.startX,
                deltaY: e.clientY - dragging.startY,
                modified: true,
              }
            : b,
        ),
      );
    };
    const onUp = () => setDragging(null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging]);

  const downloadPdf = async () => {
    if (!originalBytesRef.current) return;
    const pdfDoc = await PDFDocument.load(originalBytesRef.current);
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const pdfPages = pdfDoc.getPages();

    const modifiedBlocks = textBlocks.filter((b) => b.modified);
    for (const block of modifiedBlocks) {
      const pdfPage = pdfPages[block.pageIndex];
      const { height: pageHeight } = pdfPage.getSize();
      const pageData = pages[block.pageIndex];
      const sc = pageData?.scale ?? scale;

      // white out original
      pdfPage.drawRectangle({
        x: block.pdfX - 1,
        y: block.pdfY - 2,
        width: Math.max(block.fontSize * block.originalText.length * 0.6, 20),
        height: block.fontSize + 4,
        color: rgb(1, 1, 1),
      });

      // draw new text at new position
      const newPdfX = block.pdfX + block.deltaX / sc;
      const newPdfY = block.pdfY - block.deltaY / sc;
      pdfPage.drawText(block.text, {
        x: Math.max(0, newPdfX),
        y: Math.max(0, Math.min(newPdfY, pageHeight)),
        size: Math.max(block.fontSize, 6),
        font: helvetica,
        color: rgb(0, 0, 0),
      });
    }

    const bytes = await pdfDoc.save();
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name.replace(".pdf", "_edited.pdf");
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetAll = () => {
    setTextBlocks((prev) =>
      prev.map((b) => ({ ...b, text: b.originalText, modified: false, deltaX: 0, deltaY: 0 })),
    );
  };

  const modifiedCount = textBlocks.filter((b) => b.modified).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm text-muted-foreground">Loading PDF...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b bg-white sticky top-16 z-30">
        <Button variant="outline" size="sm" onClick={onReset}>
          Open another PDF
        </Button>
        <div className="h-5 w-px bg-border" />
        <Button
          variant={tool === "select" ? "default" : "outline"}
          size="sm"
          onClick={() => setTool("select")}
          title="Select/Edit text"
        >
          <MousePointer2 className="w-4 h-4 mr-1" /> Edit Text
        </Button>
        <Button
          variant={tool === "move" ? "default" : "outline"}
          size="sm"
          onClick={() => setTool("move")}
          title="Move elements"
        >
          <Move className="w-4 h-4 mr-1" /> Move
        </Button>
        <div className="h-5 w-px bg-border" />
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => setScale((s) => Math.max(0.5, s - 0.2))}
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <span className="text-sm w-12 text-center">{Math.round(scale * 100)}%</span>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => setScale((s) => Math.min(3, s + 0.2))}
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <div className="h-5 w-px bg-border" />
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={currentPage === 0}
            onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm px-2">
            {currentPage + 1} / {pageCount}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={currentPage === pageCount - 1}
            onClick={() => setCurrentPage((p) => Math.min(pageCount - 1, p + 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex-1" />
        {modifiedCount > 0 && (
          <Button variant="outline" size="sm" onClick={resetAll}>
            <RotateCcw className="w-4 h-4 mr-1" /> Reset ({modifiedCount})
          </Button>
        )}
        <Button size="sm" onClick={downloadPdf} className="bg-indigo-600 hover:bg-indigo-700">
          <Download className="w-4 h-4 mr-1" /> Download PDF
        </Button>
      </div>

      {/* Hint */}
      <div className="px-4 py-2 bg-indigo-50 border-b text-sm text-indigo-700">
        {tool === "select"
          ? "Click on any text in the PDF to edit it directly. Your changes will be saved when you download."
          : "Drag any text block to move it to a new position on the page."}
      </div>

      {/* Pages */}
      <div className="flex-1 overflow-auto bg-gray-200 p-6">
        <div className="flex flex-col items-center gap-6">
          {pages
            .filter((_, i) => i === currentPage)
            .map((pageData) => (
              <div key={pageData.pageIndex} className="relative shadow-2xl bg-white">
                <canvas
                  ref={(el) => {
                    if (el) canvasRefs.current.set(`page-${pageData.pageIndex}`, el);
                  }}
                  style={{ display: "block", width: pageData.cssWidth, height: pageData.cssHeight }}
                />
                {/* Text overlay */}
                <div
                  className="absolute inset-0"
                  style={{ width: pageData.cssWidth, height: pageData.cssHeight }}
                >
                  {textBlocks
                    .filter((b) => b.pageIndex === pageData.pageIndex)
                    .map((block) => {
                      const isEditing = editingId === block.id;
                      return (
                        <div
                          key={block.id}
                          onMouseDown={(e) => handleMouseDown(e, block)}
                          onClick={() => {
                            if (tool === "select") {
                              setEditingId(block.id);
                            }
                          }}
                          style={{
                            position: "absolute",
                            left: block.cssX + block.deltaX,
                            top: block.cssY + block.deltaY,
                            minWidth: block.cssWidth,
                            height: block.cssHeight,
                            fontSize: block.cssHeight,
                            lineHeight: "1",
                            whiteSpace: "nowrap",
                            cursor: tool === "move" ? "grab" : "text",
                            zIndex: isEditing ? 20 : 5,
                          }}
                          className={
                            isEditing
                              ? "bg-white text-gray-900 outline-2 outline-blue-500 outline rounded px-0.5"
                              : block.modified
                                ? "bg-yellow-50/80 text-gray-900 hover:outline hover:outline-1 hover:outline-yellow-400 rounded px-0.5"
                                : "text-transparent hover:bg-blue-500/10 hover:outline hover:outline-1 hover:outline-blue-400 hover:text-blue-900/10 rounded px-0.5"
                          }
                        >
                          {isEditing ? (
                            <input
                              autoFocus
                              value={block.text}
                              onChange={(e) => updateText(block.id, e.target.value)}
                              onBlur={() => setEditingId(null)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === "Escape") setEditingId(null);
                              }}
                              style={{
                                background: "transparent",
                                border: "none",
                                outline: "none",
                                padding: 0,
                                width: "auto",
                                minWidth: block.cssWidth,
                                fontSize: "inherit",
                                lineHeight: "inherit",
                                color: "inherit",
                                fontFamily: "inherit",
                              }}
                            />
                          ) : (
                            <span style={{ fontSize: "inherit", lineHeight: "inherit" }}>
                              {block.text}
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
