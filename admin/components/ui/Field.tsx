export default function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[12.5px] font-medium text-neutral-700">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-[12px] text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[12px] leading-relaxed text-neutral-500">{hint}</p>
      )}
    </div>
  );
}

export const inputClass =
  "h-10 w-full rounded-xl border border-black/10 bg-white px-3 text-[13px] text-ink outline-none transition-colors placeholder:text-neutral-400 focus:border-ink/40 focus:ring-2 focus:ring-ink/10 disabled:bg-neutral-50 disabled:text-neutral-500 aria-invalid:border-red-400";
