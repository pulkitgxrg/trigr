"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { saveItem, type SaveState } from "@/app/actions";
import { KIND_LABELS, kindPath, type CatalogItem, type Kind } from "@/lib/catalog";
import { slugify, type ItemInput } from "@/lib/validation";
import AppIcon from "./AppIcon";
import Field, { inputClass } from "./ui/Field";
import { buttonClass } from "./ui/button";

const INITIAL: SaveState = {};
const EMPTY: ItemInput = { id: "", name: "", image: "" };

function Suggestions({ items, onPick }: { items: CatalogItem[]; onPick: (item: CatalogItem) => void }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-6 border-t border-black/5 pt-5">
      <p className="text-[12px] font-medium text-neutral-700">Supported by the worker but not added yet</p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onPick(item)}
            title={item.description}
            className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-[12px] text-neutral-700 transition-colors hover:bg-ink hover:text-white"
          >
            <Plus className="h-3 w-3" /> {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ItemForm({
  kind,
  editing,
  suggestions,
}: {
  kind: Kind;
  editing: ItemInput | null;
  suggestions: CatalogItem[];
}) {
  const [state, formAction, pending] = useActionState(saveItem.bind(null, kind, editing?.id ?? null), INITIAL);
  const [values, setValues] = useState<ItemInput>(editing ?? EMPTY);
  const { singular, example } = KIND_LABELS[kind];
  const errors = state.errors ?? {};
  const idPlaceholder = slugify(values.name) || slugify(example);

  const set = (key: keyof ItemInput) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const fieldProps = (key: keyof ItemInput) => ({
    id: `${kind}-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${kind}-${key}-error` : undefined,
    className: inputClass,
  });

  return (
    <section className="rounded-[24px] bg-white p-5 ring-1 ring-black/5 lg:sticky lg:top-6">
      <div className="flex items-center gap-3">
        <AppIcon key={values.image} src={values.image} size={44} />
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold tracking-tight text-ink">
            {editing ? `Edit ${editing.name}` : `New ${singular}`}
          </h2>
          <p className="text-[12px] text-neutral-500">The icon preview updates as you type.</p>
        </div>
      </div>

      <form action={formAction} className="mt-5 space-y-4" noValidate>
        <Field
          label="Name"
          htmlFor={`${kind}-name`}
          error={errors.name}
          hint={`Must match the name the worker handles, like ${example}.`}
        >
          <input {...fieldProps("name")} placeholder={example} autoComplete="off" spellCheck={false} required />
        </Field>

        <Field
          label="ID"
          htmlFor={`${kind}-id`}
          error={errors.id}
          hint={editing ? "IDs can't change after creation." : `Leave blank to use ${idPlaceholder}.`}
        >
          <input
            {...fieldProps("id")}
            placeholder={idPlaceholder}
            disabled={editing !== null}
            autoComplete="off"
            spellCheck={false}
            className={`${inputClass} font-mono text-[12.5px]`}
          />
        </Field>

        <Field label="Icon URL" htmlFor={`${kind}-image`} error={errors.image} hint="A full http(s) URL to an SVG or PNG.">
          <input {...fieldProps("image")} type="url" placeholder="https://…/icon.svg" autoComplete="off" required />
        </Field>

        {state.message && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
            {state.message}
          </p>
        )}

        <div className="flex items-center gap-2 pt-1">
          <button type="submit" disabled={pending} className={buttonClass("dark")}>
            {pending ? "Saving…" : editing ? "Save changes" : `Add ${singular}`}
          </button>
          {editing && (
            <Link href={kindPath(kind)} className={buttonClass("ghost")}>
              Cancel
            </Link>
          )}
        </div>
      </form>

      {!editing && (
        <Suggestions items={suggestions} onPick={({ id, name, image }) => setValues({ id, name, image })} />
      )}
    </section>
  );
}
