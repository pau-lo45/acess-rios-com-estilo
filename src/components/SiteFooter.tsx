/** Rodapé, igual em todas as páginas: nome da loja e ligações principais. */
import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-3xl font-medium">Aura Acessórios</p>
          <p className="mt-2 max-w-sm text-sm text-primary-foreground/70">
            Relógios, joias, malas e pequenos detalhes para o dia a dia.
          </p>
        </div>
        <nav className="flex gap-6 text-sm">
          <Link to="/" className="text-primary-foreground/80 hover:text-primary-foreground">
            Início
          </Link>
          <Link to="/produtos" className="text-primary-foreground/80 hover:text-primary-foreground">
            Loja
          </Link>
          <Link to="/favoritos" className="text-primary-foreground/80 hover:text-primary-foreground">
            Favoritos
          </Link>
        </nav>
      </div>
    </footer>
  );
}
