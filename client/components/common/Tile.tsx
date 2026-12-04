export default function Tile({
  bg,
  size = 44,
  title,
  children,
}: {
  bg: string
  size?: number
  title?: string
  children: React.ReactNode
}) {
  return (
    <span
      title={title}
      className="flex shrink-0 items-center justify-center rounded-[14px] text-neutral-800"
      style={{ background: bg, width: size, height: size }}
    >
      {children}
    </span>
  )
}
