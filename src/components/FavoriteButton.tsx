import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/stores/favoritesStore";

/**
 * Botão de coração para guardar/remover um produto dos favoritos.
 * Usado por cima da fotografia nos cartões e na página de produto.
 */
export function FavoriteButton({
  handle,
  title,
  className,
}: {
  handle: string;
  title: string;
  className?: string;
}) {
  const active = useFavoritesStore((s) => s.handles.includes(handle));
  const toggle = useFavoritesStore((s) => s.toggle);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remover ${title} dos favoritos` : `Guardar ${title} nos favoritos`}
      onClick={() => {
        const saved = toggle(handle);
        toast(saved ? `${title} guardado nos favoritos` : `${title} removido dos favoritos`);
      }}
      className={cn(
        "flex size-10 items-center justify-center rounded-full bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:text-clay focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <Heart className={cn("size-5", active && "fill-clay text-clay")} />
    </button>
  );
}
