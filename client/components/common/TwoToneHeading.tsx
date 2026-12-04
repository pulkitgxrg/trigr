export default function TwoToneHeading({
  lead,
  muted,
  as: Tag = "h2",
  className = "",
  mutedClassName = "text-neutral-500",
}: {
  lead: string
  muted: string
  as?: "h1" | "h2" | "p"
  className?: string
  mutedClassName?: string
}) {
  return (
    <Tag className={className}>
      {lead}
      <br />
      <span className={mutedClassName}>{muted}</span>
    </Tag>
  )
}
