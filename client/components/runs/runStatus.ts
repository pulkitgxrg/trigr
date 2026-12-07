import {
  CheckCircle2,
  Circle,
  Clock,
  Filter,
  Loader2,
  MinusCircle,
  XCircle,
} from "lucide-react";
import type { DisplayStatus } from "@/lib/runs";

export const RUN_STATUS: Record<
  DisplayStatus,
  { label: string; className: string; bar: string; icon: typeof CheckCircle2 }
> = {
  success: {
    label: "Succeeded",
    className: "bg-[#e3f2e7] text-[#1f7a42]",
    bar: "#2f9a55",
    icon: CheckCircle2,
  },
  failed: {
    label: "Failed",
    className: "bg-[#fde8ec] text-[#b3264d]",
    bar: "#e2557a",
    icon: XCircle,
  },
  stopped: {
    label: "Filtered out",
    className: "bg-[#fff0e2] text-[#a8561a]",
    bar: "#e9842f",
    icon: Filter,
  },
  running: {
    label: "Running",
    className: "bg-[#e2f0fa] text-[#1f78a8]",
    bar: "#2e9fd3",
    icon: Loader2,
  },
  queued: {
    label: "Queued",
    className: "bg-neutral-100 text-neutral-600",
    bar: "#a3a3a3",
    icon: Clock,
  },
  skipped: {
    label: "Skipped",
    className: "bg-neutral-100 text-neutral-500",
    bar: "#d4d4d4",
    icon: MinusCircle,
  },
  pending: {
    label: "Waiting",
    className: "bg-neutral-100 text-neutral-500",
    bar: "#d4d4d4",
    icon: Circle,
  },
  unknown: {
    label: "No details",
    className: "bg-neutral-100 text-neutral-500",
    bar: "#d4d4d4",
    icon: Circle,
  },
};

export const ERROR_TEXT = "text-[#b3264d]";
