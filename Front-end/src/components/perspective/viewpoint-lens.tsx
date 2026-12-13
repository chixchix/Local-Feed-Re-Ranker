import { viewpoint, type Dataset, type Post } from '@/lib/viewpoints'
import { cn } from '@/lib/utils'

export function ViewpointLens({ posts, dataset, compact = false }: {
  posts: Post[]
  dataset: Dataset
  compact?: boolean
}) {
  const stances = posts.map(post => viewpoint(post, dataset)?.[0])
  const unknown = stances.filter(value => value === undefined).length
  const percent = (count: number) => posts.length ? Math.round(100 * count / posts.length) : 0

  return (
    <figure className="flex flex-col gap-4" aria-label="Viewpoint mix of your top posts">
      <figcaption className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
        Feed Breakdown
      </figcaption>
      <div className="grid gap-2 text-center" style={{ gridTemplateColumns: `repeat(${dataset.labels.length}, minmax(0, 1fr))` }}>
        {dataset.labels.map(([value, label]) => {
          const count = stances.filter(stance => stance === value).length
          return (
            <div key={value} className="flex flex-col gap-2">
              <div aria-hidden="true" className={cn('flex flex-col-reverse items-center gap-1 border-b pb-2', compact ? 'h-20' : 'h-32')}>
                {Array.from({ length: count }, (_, i) => (
                  <span key={i} className={cn('animate-rise rounded-full bg-primary', compact ? 'size-1.5' : 'size-2')} />
                ))}
              </div>
              <span className="text-[11px] leading-tight text-muted-foreground">{label}</span>
              <span className="font-mono text-xs">{count} · {percent(count)}%</span>
            </div>
          )
        })}
      </div>
      {unknown > 0 && <p className="text-xs text-muted-foreground">Unknown: {unknown} · {percent(unknown)}%</p>}
    </figure>
  )
}
