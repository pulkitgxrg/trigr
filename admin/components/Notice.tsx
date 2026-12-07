import Link from "next/link";
import { CheckCircle2, X } from "lucide-react";

export default function Notice({ message, dismissHref }: { message: string; dismissHref: string }) {
  return (
    <div
      role="status"
      className="mt-6 flex items-center gap-2.5 rounded-2xl bg-mint px-4 py-3 text-[13px] text-[#1f5a35]"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0" />
      <span className="flex-1">{message}</span>
      <Link href={dismissHref} aria-label="Dismiss" className="rounded-full p-1 text-[#1f5a35]/70 hover:bg-white/60">
        <X className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
