import { createRootRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { FileText, FileSpreadsheet, FileType2, BarChart3, Menu, X } from "lucide-react";
import { useState } from "react";
import { DocuEditLogo, DocuEditWordmark } from "@/components/Logo";

function NotFoundComponent() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="max-w-md text-center">
        <p className="text-indigo-600 text-sm font-bold tracking-widest uppercase">404</p>
        <h1 className="mt-3 text-4xl font-semibold">Page not found</h1>
        <p className="mt-4 text-base text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Button asChild className="mt-8">
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="max-w-md text-center">
        <p className="text-indigo-600 text-sm font-bold tracking-widest uppercase">Error</p>
        <h1 className="mt-3 text-4xl font-semibold">Something went wrong</h1>
        <p className="mt-4 text-base text-muted-foreground">{error.message}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Go home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const navLinks = [
  { to: "/pdf-editor" as const, label: "PDF Editor", icon: FileType2 },
  { to: "/word-editor" as const, label: "Word Editor", icon: FileText },
  { to: "/excel-editor" as const, label: "Excel Editor", icon: FileSpreadsheet },
  { to: "/analytics" as const, label: "Analytics", icon: BarChart3 },
];

function SiteFooter() {
  return (
    <footer className="border-t bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <DocuEditLogo className="w-9 h-9" />
              <DocuEditWordmark className="text-xl text-gray-900" />
            </Link>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-xs">
              Edit PDFs, Word documents, and Excel spreadsheets directly in your browser. Private
              and instant — no uploads ever.
            </p>
          </div>

          {/* Editors */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4">
              Editors
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: "/pdf-editor" as const, label: "PDF Editor" },
                { to: "/word-editor" as const, label: "Word Editor" },
                { to: "/excel-editor" as const, label: "Excel Editor" },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-muted-foreground hover:text-indigo-600 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Site */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4">
              Site
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-muted-foreground hover:text-indigo-600 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/analytics"
                  className="text-muted-foreground hover:text-indigo-600 transition-colors"
                >
                  Analytics
                </Link>
              </li>
            </ul>
          </div>

          {/* Privacy note */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4">
              Privacy
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your files never leave your device. All editing is 100% client-side.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <DocuEditLogo className="w-5 h-5" />
            <span className="text-xs text-muted-foreground">
              DocuEdit &copy; {new Date().getFullYear()}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Browser-based document editing — no software, no uploads, no account needed.
          </p>
        </div>
      </div>
    </footer>
  );
}

function RootComponent() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <DocuEditLogo className="w-8 h-8" />
              <DocuEditWordmark className="text-xl text-gray-900" />
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors [&.active]:text-indigo-600 [&.active]:bg-indigo-50"
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </nav>

            <button
              className="md:hidden p-2 rounded-md hover:bg-accent"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t bg-white">
            <nav className="flex flex-col px-4 py-2 gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-3 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent [&.active]:text-indigo-600 [&.active]:bg-indigo-50"
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <SiteFooter />
    </div>
  );
}
