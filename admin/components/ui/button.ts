type Variant = "dark" | "light" | "soft" | "danger" | "ghost";
type Size = "sm" | "md";

const BASE =
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-medium transition-[color,background-color,transform] outline-none focus-visible:ring-2 focus-visible:ring-ink/30 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-[12px]",
  md: "h-10 px-4 text-[13px]",
};

const VARIANTS: Record<Variant, string> = {
  dark: "bg-ink text-white hover:bg-neutral-800",
  light: "bg-white text-ink ring-1 ring-black/5 hover:bg-neutral-100",
  soft: "bg-neutral-100 text-neutral-700 hover:bg-ink hover:text-white",
  danger: "bg-red-600 text-white hover:bg-red-700",
  ghost: "text-neutral-500 hover:bg-neutral-100 hover:text-ink",
};

export const buttonClass = (variant: Variant = "dark", size: Size = "md", extra = "") =>
  [BASE, SIZES[size], VARIANTS[variant], extra].filter(Boolean).join(" ");
