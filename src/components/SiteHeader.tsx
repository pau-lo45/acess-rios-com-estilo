/**
 * Topo da loja, igual em todas as páginas:
 *  1. faixa de aviso (texto curto por cima de tudo);
 *  2. barra com o nome da loja, as categorias, a pesquisa, os favoritos e o carrinho.
 *
 * Em ecrãs pequenos as categorias passam para um menu lateral (botão "Menu").
 * As categorias vêm dos produtos do Shopify, por isso mudam sozinhas quando o catálogo muda.
 */
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, Menu, Search } from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { buildSearch, categoriesOf } from "@/lib/catalogue";
import { productsQueryOptions } from "@/lib/shopify";
import { useFavoritesStore } from "@/stores/favoritesStore";

/** Texto da faixa de aviso. Mude aqui para anunciar uma promoção ou novidade. */
const ANNOUNCEMENT = "Nova coleção já disponível";

export function SiteHeader() {
  const navigate = useNavigate();
  // Reaproveita os produtos já carregados pela página; não faz um pedido extra quando já existem.
  const { data: products } = useQuery(productsQueryOptions);
  const categories = categoriesOf(products ?? []);
  // Só mostramos o número depois de lermos os favoritos guardados no aparelho.
  const favouriteCount = useFavoritesStore((s) => (s.hydrated ? s.handles.length : 0));

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");

  // Ao pesquisar, abrimos a página da loja já com o texto escrito no endereço.
  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setSearchOpen(false);
    void navigate({ to: "/produtos", search: buildSearch({ q: term }) });
    setTerm("");
  };

  return (
    <>
      <p className="bg-primary px-4 py-2 text-center text-xs font-medium tracking-wide text-primary-foreground">
        {ANNOUNCEMENT}
      </p>

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-2 sm:gap-4 sm:px-6">
          {/* Menu lateral: só aparece em telemóveis e tablets */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-lg" className="rounded-full lg:hidden" aria-label="Menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-[85%] flex-col sm:max-w-sm">
              <SheetHeader className="text-left">
                <SheetTitle className="font-display text-2xl font-medium">Aura</SheetTitle>
                <SheetDescription>Escolha uma categoria.</SheetDescription>
              </SheetHeader>
              <nav aria-label="Menu" className="flex flex-col px-4 pb-6">
                <Link
                  to="/produtos"
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-border py-4 font-display text-xl"
                >
                  Todos os acessórios
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category}
                    to="/produtos"
                    search={{ categoria: category }}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-border py-4 font-display text-xl"
                  >
                    {category}
                  </Link>
                ))}
                <Link
                  to="/favoritos"
                  onClick={() => setMenuOpen(false)}
                  className="py-4 text-sm font-medium text-muted-foreground"
                >
                  Os meus favoritos
                </Link>
              </nav>
            </SheetContent>
          </Sheet>

          <div className="flex min-w-0 items-center gap-8">
            <Link to="/" className="flex min-w-0 items-baseline gap-2">
              <span className="truncate font-display text-2xl font-medium tracking-tight">Aura</span>
              <span className="hidden text-[11px] uppercase tracking-[0.28em] text-muted-foreground sm:inline">
                Acessórios
              </span>
            </Link>

            {/* Categorias em linha: só em ecrãs grandes */}
            <nav aria-label="Categorias da loja" className="hidden min-w-0 items-center gap-5 lg:flex">
              <Link
                to="/produtos"
                activeOptions={{ exact: true, includeSearch: true }}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
              >
                Tudo
              </Link>
              {categories.map((category) => (
                <Link
                  key={category}
                  to="/produtos"
                  search={{ categoria: category }}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  activeProps={{ className: "text-foreground" }}
                >
                  {category}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex shrink-0 items-center">
            <Button
              variant="ghost"
              size="icon-lg"
              className="rounded-full"
              aria-label="Pesquisar"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((open) => !open)}
            >
              <Search className="size-5" />
            </Button>
            <Button asChild variant="ghost" size="icon-lg" className="relative rounded-full">
              <Link
                to="/favoritos"
                aria-label={`Favoritos, ${favouriteCount} ${favouriteCount === 1 ? "artigo" : "artigos"}`}
              >
                <Heart className="size-5" />
                {favouriteCount > 0 && (
                  <span
                    data-testid="favourite-count"
                    className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-[11px] font-semibold text-clay-foreground"
                  >
                    {favouriteCount}
                  </span>
                )}
              </Link>
            </Button>
            <CartDrawer />
          </div>
        </div>

        {/* Caixa de pesquisa: abre por baixo da barra ao tocar na lupa */}
        {searchOpen && (
          <form
            role="search"
            onSubmit={handleSearch}
            className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-border/70 px-4 py-3 sm:px-6"
          >
            <Input
              autoFocus
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Procurar relógios, malas, joias…"
              aria-label="Procurar na loja"
              className="h-11 rounded-full bg-card px-4"
            />
            <Button type="submit" className="h-11 rounded-full px-5">
              Procurar
            </Button>
          </form>
        )}
      </header>
    </>
  );
}
