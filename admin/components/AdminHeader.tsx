import Link from "next/link";
import { Workflow } from "lucide-react";
import { KIND_LABELS, KINDS, kindPath, type Kind } from "@/lib/catalog";

export default function AdminHeader({ active, counts }: { active: Kind; counts: Record<Kind, number> }) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-lime">
          <Workflow className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-[18px] font-semibold tracking-tight text-ink">Trigr admin</h1>
          <p className="text-[12.5px] text-neutral-500">Manage the triggers and actions people can use in workflows.</p>
        </div>
      </div>
      <nav aria-label="Catalog" className="flex w-fit gap-1 rounded-full bg-white p-1 ring-1 ring-black/5">
        {KINDS.map((kind) => {
          const current = kind === active;
          return (
            <Link
              key={kind}
              href={kindPath(kind)}
              aria-current={current ? "page" : undefined}
              className={`flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors ${
                current ? "bg-ink text-white" : "text-neutral-600 hover:text-ink"
              }`}
            >
              {KIND_LABELS[kind].plural}
              <span
                className={`rounded-full px-1.5 text-[11px] tabular-nums ${current ? "bg-white/15" : "bg-neutral-100"}`}
              >
                {counts[kind]}
              </span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
