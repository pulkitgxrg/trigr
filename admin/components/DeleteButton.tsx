"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { removeItem, type DeleteState } from "@/app/actions";
import type { Kind } from "@/lib/catalog";
import { buttonClass } from "./ui/button";

const INITIAL: DeleteState = {};

export default function DeleteButton({ kind, id, name, usage }: { kind: Kind; id: string; name: string; usage: number }) {
  const [state, formAction, pending] = useActionState(removeItem.bind(null, kind, id), INITIAL);
  const [confirming, setConfirming] = useState(false);
  const inUse = usage > 0;

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      {confirming ? (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setConfirming(false)} className={buttonClass("ghost", "sm")}>
            Cancel
          </button>
          <button type="submit" disabled={pending} className={buttonClass("danger", "sm")}>
            {pending ? "Deleting…" : "Delete"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={inUse}
          aria-label={`Delete ${name}`}
          title={inUse ? "In use by workflows, so it can't be deleted" : `Delete ${name}`}
          className={buttonClass("soft", "sm", "w-8 px-0 hover:bg-red-600")}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
      {state.message && (
        <p role="alert" className="max-w-56 text-right text-[11.5px] text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
