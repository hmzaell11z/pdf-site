import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  FileType2,
  FileText,
  FileSpreadsheet,
  ArrowRight,
  CheckCircle2,
  Zap,
  Lock,
  Globe,
} from "lucide-react";
import { trackPageView } from "@/lib/api";
import { DocuEditLogo } from "@/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DocuEdit – Browser PDF, Word & Excel Editor" },
      {
        name: "description",
        content:
          "Edit PDFs, Word documents, and Excel spreadsheets directly in your browser. No upload to servers, no software needed.",
      },
    ],
  }),
  component: HomePage,
});

function getOrCreateSessionId(): string {
  let sid = sessionStorage.getItem("docuedit_sid");
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem("docuedit_sid", sid);
  }
  return sid;
}

function HomePage() {
  useEffect(() => {
    void trackPageView({
      path: "/",
      referrer: document.referrer,
      sessionId: getOrCreateSessionId(),
    });
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-sky-50 py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <DocuEditLogo className="w-16 h-16 drop-shadow-lg" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 mb-6">
            <Zap className="w-3.5 h-3.5" /> 100% Browser-based — No upload required
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-gray-900 max-w-4xl mx-auto leading-tight">
            Edit PDFs, Word &amp; Excel{" "}
            <span className="text-indigo-600">directly in your browser</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Click any text in your PDF to edit it in-place. Open Word and Excel files, make changes,
            and download instantly. No software to install.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/pdf-editor"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow hover:bg-indigo-700 transition-colors"
            >
              <FileType2 className="w-4 h-4" /> Open PDF Editor <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/word-editor"
              className="inline-flex items-center gap-2 rounded-xl border bg-white px-6 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
            >
              <FileText className="w-4 h-4" /> Word Editor
            </Link>
            <Link
              to="/excel-editor"
              className="inline-flex items-center gap-2 rounded-xl border bg-white px-6 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel Editor
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-12">
            Three editors. One place.
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                to: "/pdf-editor" as const,
                icon: FileType2,
                color: "bg-red-50 text-red-600",
                iconBg: "bg-red-100",
                title: "PDF Editor",
                description:
                  "Click on any text inside your PDF and edit it directly. Move elements around. Download the modified PDF instantly.",
                features: [
                  "Inline text editing",
                  "Drag & move elements",
                  "Multi-page support",
                  "Download as PDF",
                ],
                cta: "Edit PDF",
              },
              {
                to: "/word-editor" as const,
                icon: FileText,
                color: "bg-blue-50 text-blue-600",
                iconBg: "bg-blue-100",
                title: "Word Editor",
                description:
                  "Open .docx files and edit them with a full formatting toolbar. Bold, italic, headings, and more.",
                features: [
                  "Open .docx files",
                  "Full formatting toolbar",
                  "Heading styles",
                  "Download as DOCX",
                ],
                cta: "Edit Word",
              },
              {
                to: "/excel-editor" as const,
                icon: FileSpreadsheet,
                color: "bg-green-50 text-green-600",
                iconBg: "bg-green-100",
                title: "Excel Editor",
                description:
                  "Open .xlsx spreadsheets in an editable grid. Click any cell to edit. Navigate with keyboard shortcuts.",
                features: [
                  "Open .xlsx files",
                  "Click-to-edit cells",
                  "Keyboard navigation",
                  "Download as XLSX",
                ],
                cta: "Edit Excel",
              },
            ].map(({ to, icon: Icon, iconBg, title, description, features, cta }) => (
              <div
                key={to}
                className="rounded-2xl border bg-white p-8 shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center mb-5`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{description}</p>
                <ul className="mt-5 space-y-2">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to={to}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {cta} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why section */}
      <section className="py-20 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-12">Why DocuEdit?</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "Private & Secure",
                desc: "Your files stay in your browser. Nothing is uploaded to any server.",
              },
              {
                icon: Zap,
                title: "Instant & Fast",
                desc: "No waiting for uploads or processing. Edit files in seconds.",
              },
              {
                icon: Globe,
                title: "Works Everywhere",
                desc: "Any browser, any device. No plugins or extensions needed.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center text-center p-6">
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="font-bold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
