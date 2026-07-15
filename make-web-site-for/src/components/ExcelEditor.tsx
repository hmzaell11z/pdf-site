import { useCallback, useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Download, Plus, Minus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ExcelEditorProps {
  file: File;
  onReset: () => void;
}

interface SheetData {
  name: string;
  data: string[][];
  cols: number;
  rows: number;
}

export function ExcelEditor({ file, onReset }: ExcelEditorProps) {
  const [sheets, setSheets] = useState<SheetData[]>([]);
  const [activeSheet, setActiveSheet] = useState(0);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [editingCell, setEditingCell] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const loadedSheets: SheetData[] = workbook.SheetNames.map((name) => {
        const ws = workbook.Sheets[name];
        const raw = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1, defval: "" }) as string[][];
        const maxCols = Math.max(26, ...raw.map((r) => r.length));
        const rows = Math.max(50, raw.length + 10);
        // Pad rows and columns
        const data: string[][] = [];
        for (let r = 0; r < rows; r++) {
          const row: string[] = [];
          for (let c = 0; c < maxCols; c++) {
            row.push(raw[r]?.[c]?.toString() ?? "");
          }
          data.push(row);
        }
        return { name, data, cols: maxCols, rows };
      });
      setSheets(loadedSheets);
      setLoading(false);
    };
    void load();
  }, [file]);

  const sheet = sheets[activeSheet];

  const updateCell = useCallback(
    (row: number, col: number, value: string) => {
      setSheets((prev) =>
        prev.map((s, i) => {
          if (i !== activeSheet) return s;
          const data = s.data.map((r) => [...r]);
          data[row][col] = value;
          return { ...s, data };
        }),
      );
    },
    [activeSheet],
  );

  const handleKeyDown = (e: React.KeyboardEvent, row: number, col: number) => {
    if (editingCell) return;
    const maxRow = (sheet?.rows ?? 1) - 1;
    const maxCol = (sheet?.cols ?? 1) - 1;
    switch (e.key) {
      case "ArrowUp":
        e.preventDefault();
        setSelectedCell([Math.max(0, row - 1), col]);
        break;
      case "ArrowDown":
        e.preventDefault();
        setSelectedCell([Math.min(maxRow, row + 1), col]);
        break;
      case "ArrowLeft":
        e.preventDefault();
        setSelectedCell([row, Math.max(0, col - 1)]);
        break;
      case "ArrowRight":
      case "Tab":
        e.preventDefault();
        setSelectedCell([row, Math.min(maxCol, col + 1)]);
        break;
      case "Enter":
        setEditingCell([row, col]);
        break;
      case "Delete":
      case "Backspace":
        updateCell(row, col, "");
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
          setEditingCell([row, col]);
          if (sheet?.data[row][col]) updateCell(row, col, "");
        }
    }
  };

  const downloadXlsx = () => {
    const wb = XLSX.utils.book_new();
    for (const s of sheets) {
      const ws = XLSX.utils.aoa_to_sheet(s.data);
      XLSX.utils.book_append_sheet(wb, ws, s.name);
    }
    XLSX.writeFile(wb, file.name.replace(".xlsx", "_edited.xlsx").replace(".xls", "_edited.xlsx"));
  };

  const colLabel = (i: number): string => {
    let label = "";
    let n = i + 1;
    while (n > 0) {
      label = String.fromCharCode(((n - 1) % 26) + 65) + label;
      n = Math.floor((n - 1) / 26);
    }
    return label;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm text-muted-foreground">Loading spreadsheet...</p>
        </div>
      </div>
    );
  }

  if (!sheet) return null;

  const selectedValue = selectedCell ? (sheet.data[selectedCell[0]]?.[selectedCell[1]] ?? "") : "";

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b bg-white sticky top-16 z-30">
        <Button variant="outline" size="sm" onClick={onReset}>
          Open another file
        </Button>
        <div className="h-5 w-px bg-border" />
        {selectedCell && (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-mono text-muted-foreground bg-gray-100 px-2 py-1 rounded text-xs">
              {colLabel(selectedCell[1])}
              {selectedCell[0] + 1}
            </span>
            <input
              value={selectedValue}
              onChange={(e) => {
                if (selectedCell) updateCell(selectedCell[0], selectedCell[1], e.target.value);
              }}
              className="border rounded px-2 py-1 text-sm w-64"
              placeholder="Cell value..."
            />
          </div>
        )}
        <div className="flex-1" />
        <Button size="sm" onClick={downloadXlsx} className="bg-indigo-600 hover:bg-indigo-700">
          <Download className="w-4 h-4 mr-1" /> Download XLSX
        </Button>
      </div>

      {/* Grid */}
      <div
        ref={tableRef}
        className="flex-1 overflow-auto bg-white"
        style={{ fontFamily: "Calibri, Arial, sans-serif", fontSize: "13px" }}
      >
        <table className="border-collapse" style={{ tableLayout: "fixed" }}>
          <thead className="sticky top-0 z-20">
            <tr>
              <th className="w-10 min-w-10 h-6 bg-gray-100 border border-gray-300 text-xs text-muted-foreground" />
              {Array.from({ length: sheet.cols }, (_, c) => (
                <th
                  key={c}
                  className="min-w-[80px] h-6 bg-gray-100 border border-gray-300 text-xs text-center text-muted-foreground font-medium select-none"
                >
                  {colLabel(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.data.map((row, r) => (
              <tr key={r}>
                <td className="w-10 min-w-10 h-6 bg-gray-100 border border-gray-300 text-xs text-center text-muted-foreground select-none sticky left-0 z-10">
                  {r + 1}
                </td>
                {row.map((cell, c) => {
                  const isSelected = selectedCell?.[0] === r && selectedCell?.[1] === c;
                  const isEditing = editingCell?.[0] === r && editingCell?.[1] === c;
                  return (
                    <td
                      key={c}
                      className={`min-w-[80px] h-6 border border-gray-200 px-1 cursor-cell overflow-hidden whitespace-nowrap ${
                        isSelected
                          ? "outline outline-2 outline-blue-500 bg-blue-50/50 z-10 relative"
                          : "hover:bg-blue-50/30"
                      }`}
                      onClick={() => {
                        setSelectedCell([r, c]);
                        setEditingCell(null);
                      }}
                      onDoubleClick={() => {
                        setSelectedCell([r, c]);
                        setEditingCell([r, c]);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, r, c)}
                      tabIndex={0}
                    >
                      {isEditing ? (
                        <input
                          ref={inputRef}
                          autoFocus
                          value={cell}
                          onChange={(e) => updateCell(r, c, e.target.value)}
                          onBlur={() => setEditingCell(null)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              setEditingCell(null);
                              setSelectedCell([r + 1, c]);
                            }
                            if (e.key === "Escape") setEditingCell(null);
                            if (e.key === "Tab") {
                              e.preventDefault();
                              setEditingCell(null);
                              setSelectedCell([r, c + 1]);
                            }
                          }}
                          className="w-full h-full bg-white outline-none border-none p-0"
                          style={{ fontFamily: "inherit", fontSize: "inherit" }}
                        />
                      ) : (
                        <span className="block truncate">{cell}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sheet tabs */}
      <div className="flex items-center gap-1 px-4 py-1.5 border-t bg-gray-50">
        {sheets.map((s, i) => (
          <button
            key={s.name}
            onClick={() => {
              setActiveSheet(i);
              setSelectedCell(null);
              setEditingCell(null);
            }}
            className={`px-3 py-1 text-xs rounded border font-medium transition-colors ${
              i === activeSheet
                ? "bg-white border-indigo-300 text-indigo-700"
                : "bg-gray-100 border-transparent text-muted-foreground hover:bg-white hover:border-gray-300"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}
