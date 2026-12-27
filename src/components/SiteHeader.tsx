import { Link } from "@tanstack/react-router";
import { CartDrawer } from "@/components/CartDrawer";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex min-w-0 items-baseline gap-2">
          <span className="truncate font-display text-2xl font-medium tracking-tight">Aura</span>
          <span className="hidden text-[11px] uppercase tracking-[0.28em] text-muted-foreground sm:inline">
            Acessórios
          </span>
        </Link>
        <nav className="flex shrink-0 items-center gap-1 sm:gap-4">
          <Link
            to="/produtos"
            className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            Loja
          </Link>
          <CartDrawer />
        </nav>
      </div>
    </header>
  );
}
