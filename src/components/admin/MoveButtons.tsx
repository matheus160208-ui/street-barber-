import { moveItemAction } from "@/app/admin/_actions/content";

export function MoveButtons({
  table,
  id,
  scope,
  label,
}: {
  table: "services" | "gallery_items" | "reviews" | "gallery_categories";
  id: string;
  scope?: string;
  label: string;
}) {
  return (
    <div className="move" role="group" aria-label={`Ordem de ${label}`}>
      {(["up", "down"] as const).map((dir) => (
        <form key={dir} action={moveItemAction}>
          <input type="hidden" name="table" value={table} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="dir" value={dir} />
          {scope && <input type="hidden" name="scope" value={scope} />}
          <button type="submit" className="abtn abtn--icon" aria-label={dir === "up" ? `Subir ${label}` : `Descer ${label}`}>
            {dir === "up" ? "↑" : "↓"}
          </button>
        </form>
      ))}
    </div>
  );
}
