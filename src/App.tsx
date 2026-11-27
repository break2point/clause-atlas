import { Route, Switch, Link } from "wouter";
import { Button } from "./components/ui/Button";
import { Badge } from "./components/ui/Badge";
import { Home } from "./pages/Home";
import { Pricing } from "./pages/Pricing";
import { Auth } from "./pages/Auth";

export default function App() {
  return (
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

      {/* Main Viewport */}
      <main className="flex-1 w-full max-w-6xl mx-auto">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/:rest*">
            <div className="p-16 text-center text-red-600 text-xs font-semibold">
              [!] ACCESS_DENIED
            </div>
          </Route>
        </Switch>
      </main>

      {/* Footer Status Bar */}
      <footer className="border-t border-neutral-200 px-4 py-3 text-[10px] text-neutral-500 bg-white flex flex-col sm:flex-row justify-between uppercase tracking-widest gap-2">
        <div>Clause Atlas</div>
        <div className="flex gap-4"></div>
      </footer>
    </div>
  );
}
