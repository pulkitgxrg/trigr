import { KIND_LABELS, type Kind } from "@/lib/catalog";
import type { CatalogEntry } from "@/lib/store";
import ItemRow from "./ItemRow";

export default function ItemList({ kind, items, editingId }: { kind: Kind; items: CatalogEntry[]; editingId: string | null }) {
  const { plural, singular } = KIND_LABELS[kind];

  return (
    <section aria-label={plural} className="rounded-[24px] bg-white p-2 ring-1 ring-black/5">
      <h2 className="px-3 pb-1 pt-3 text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-500">
        {plural} in the database
      </h2>
      {items.length === 0 ? (
        <p className="px-3 py-10 text-center text-[13px] text-neutral-500">
          No {plural.toLowerCase()} yet. Add your first {singular} with the form.
        </p>
      ) : (
        <ul className="space-y-0.5">
          {items.map((item) => (
            <ItemRow key={item.id} kind={kind} item={item} selected={item.id === editingId} />
          ))}
        </ul>
      )}
    </section>
  );
}
