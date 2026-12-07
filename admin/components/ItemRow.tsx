import Link from "next/link";
import { AlertTriangle, Pencil } from "lucide-react";
import { isSupported, kindPath, type Kind } from "@/lib/catalog";
import type { CatalogEntry } from "@/lib/store";
import AppIcon from "./AppIcon";
import DeleteButton from "./DeleteButton";
import { buttonClass } from "./ui/button";

export default function ItemRow({ kind, item, selected }: { kind: Kind; item: CatalogEntry; selected: boolean }) {
  const supported = isSupported(kind, item.name);

  return (
    <li
      className={`flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors ${
        selected ? "bg-mint ring-1 ring-ink/10" : "hover:bg-neutral-50"
      }`}
    >
      <AppIcon src={item.image} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-[14px] font-medium text-ink">{item.name}</span>
          {!supported && (
            <span
              title="The worker has no code for this name, so steps using it will fail."
              className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700"
            >
              <AlertTriangle className="h-3 w-3" /> No worker support
            </span>
          )}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-neutral-500">
          <code className="font-mono text-[11.5px]">{item.id}</code>
          <span aria-hidden>·</span>
          <span className="tabular-nums">
            {item.usage === 0 ? "Not used" : `Used in ${item.usage} step${item.usage === 1 ? "" : "s"}`}
          </span>
        </p>
      </div>
      <div className="flex shrink-0 items-start gap-1">
        <Link
          href={`${kindPath(kind)}?edit=${encodeURIComponent(item.id)}`}
          aria-label={`Edit ${item.name}`}
          className={buttonClass("soft", "sm")}
        >
          <Pencil className="h-3 w-3" /> Edit
        </Link>
        <DeleteButton kind={kind} id={item.id} name={item.name} usage={item.usage} />
      </div>
    </li>
  );
}
