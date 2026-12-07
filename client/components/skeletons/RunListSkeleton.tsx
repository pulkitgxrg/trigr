import RunRowSkeleton from "./RunRowSkeleton"

const COUNT = 5

export default function RunListSkeleton() {
  return (
    <ul className="space-y-2.5" aria-busy="true" aria-label="Loading runs">
      {Array.from({ length: COUNT }).map((_, i) => (
        <RunRowSkeleton key={i} />
      ))}
    </ul>
  )
}
