import { Suspense } from "react";
import { Router, Switch, Route, Link, useLocation } from "wouter";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { PortfolioPage } from "./pages/PortfolioPage";
import { ContractPage } from "./pages/ContractPage";
import { Badge } from "./components/ui/Badge";
import { Button } from "./components/ui/Button";

// wouter wants the base without a trailing slash: '' locally, '/<repo>' on GitHub Pages
const base = import.meta.env.BASE_URL.replace(/\/$/, "");

function MainContent() {
  const [location] = useLocation();

  // Keying by location resets the error boundary when the user navigates away
  return (
    <ErrorBoundary key={location}>
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Switch>
          <Route path="/" component={PortfolioPage} />
          <Route path="/c/:id" component={ContractPage} />
          <Route>
            <h1 className="text-2xl font-semibold">Page not found</h1>
            <Link
              href="/"
              className="text-blue-700 underline underline-offset-2"
            >
              Back to portfolio
            </Link>
          </Route>
        </Switch>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <Router base={base}>
      <div className="min-h-screen flex flex-col bg-canvas text-neutral-900 font-mono text-sm selection:bg-red-600 selection:text-white">
        {/* Tactical Top Bar */}
        <header className="h-14 border-b border-neutral-200 flex items-center justify-between px-4 md:px-6 bg-white/95 backdrop-blur sticky top-0 z-50">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
            >
              <div className="w-3.5 h-3.5 bg-red-600" />
              <span className="font-bold tracking-widest text-xs text-black uppercase">
                Clause Atlas
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Badge tone="red" pulse className="hidden sm:flex"></Badge>
            <div className="w-px h-4 bg-neutral-200 hidden sm:block mx-1" />
            <Link href="/login">
              <Button variant="ghost" size="sm">
                DEMO
              </Button>
            </Link>
          </div>
        </header>
        <main id="main" className="flex-1 w-full max-w-6xl mx-auto my-5">
          <MainContent />
        </main>

        {/* Footer Status Bar */}
        <footer className="border-t border-neutral-200 px-4 py-3 text-[10px] text-neutral-500 bg-white flex flex-col sm:flex-row justify-between uppercase tracking-widest gap-2">
          <div>Clause Atlas</div>
          <div className="flex gap-4"></div>
        </footer>
      </div>
    </Router>
  );
}
