import Link from "next/link";
import { kindPath } from "@/lib/catalog";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-500">404</p>
      <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-ink">This page doesn&apos;t exist</h1>
      <p className="mt-2 text-[13.5px] text-neutral-500">The admin only has the Actions and Triggers pages.</p>
      <Link href={kindPath("action")} className={buttonClass("dark", "md", "mt-6")}>
        Go to actions
      </Link>
    </main>
  );
}
