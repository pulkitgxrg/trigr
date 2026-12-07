import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdminHeader from "@/components/AdminHeader";
import ItemForm from "@/components/ItemForm";
import ItemList from "@/components/ItemList";
import Notice from "@/components/Notice";
import { KIND_LABELS, kindFromSlug, kindPath, SUPPORTED } from "@/lib/catalog";
import { countItems, listItems } from "@/lib/store";

const single = (value: string | string[] | undefined) => (typeof value === "string" && value !== "" ? value : null);

export async function generateMetadata({ params }: PageProps<"/[kind]">): Promise<Metadata> {
  const kind = kindFromSlug((await params).kind);
  return { title: kind ? KIND_LABELS[kind].plural : "Not found" };
}

export default async function KindPage({ params, searchParams }: PageProps<"/[kind]">) {
  const kind = kindFromSlug((await params).kind);
  if (!kind) notFound();

  const query = await searchParams;
  const editId = single(query.edit);
  const notice = single(query.notice);

  const [items, counts] = await Promise.all([listItems(kind), countItems()]);
  const editing = items.find((item) => item.id === editId) ?? null;
  const missing = SUPPORTED[kind].filter(
    (supported) => !items.some((item) => item.name.toLowerCase() === supported.name.toLowerCase()),
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-8">
      <AdminHeader active={kind} counts={counts} />
      {notice && <Notice message={notice} dismissHref={kindPath(kind)} />}
      {editId && !editing && (
        <p role="alert" className="mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
          No {KIND_LABELS[kind].singular} with ID &ldquo;{editId}&rdquo; exists.
        </p>
      )}
      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <ItemList kind={kind} items={items} editingId={editing?.id ?? null} />
        <ItemForm
          key={editing?.id ?? "new"}
          kind={kind}
          editing={editing && { id: editing.id, name: editing.name, image: editing.image }}
          suggestions={missing}
        />
      </div>
    </main>
  );
}
