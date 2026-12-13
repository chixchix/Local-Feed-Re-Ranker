import { useLayoutEffect, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { type Dataset, viewpoint, type Post } from '@/lib/viewpoints'
import { cn } from '@/lib/utils'

function LeanMeter({ post, dataset }: { post: Post; dataset: Dataset }) {
  const lean = viewpoint(post, dataset)
  return (
    <span className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="flex items-center gap-0.5" aria-hidden="true">
        {dataset.labels.map(([value]) => (
          <span
            key={value}
            className={cn('h-1.5 w-3 rounded-full', value === lean?.[0] ? 'bg-primary' : 'bg-border')}
          />
        ))}
      </span>
      <span>{lean?.[1] ?? 'Unknown'}</span>
    </span>
  )
}

function PostPreview({ post, dataset }: { post: Post; dataset: Dataset }) {
  const body = useRef<HTMLParagraphElement>(null)
  const [overflows, setOverflows] = useState(false)

  useLayoutEffect(() => {
    const paragraph = body.current
    if (!paragraph) return
    function measure() {
      if (!paragraph) return
      const lineHeight = parseFloat(getComputedStyle(paragraph).lineHeight)
      const needsPreview = paragraph.scrollHeight > 6 * lineHeight + 1
      setOverflows(needsPreview)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(paragraph)
    document.fonts.addEventListener('loadingdone', measure)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', measure)
    }
  }, [post.text])

  return (
    <div>
      <p ref={body} className="line-clamp-6 leading-relaxed text-pretty wrap-anywhere whitespace-pre-line">
        {post.text}
      </p>
      {overflows && (
        <Dialog>
          <DialogTrigger className="mt-1 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2">
            Read more
          </DialogTrigger>
          <DialogContent className="flex max-h-[85dvh] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[760px]">
            <DialogHeader className="shrink-0 border-b px-5 py-4 pr-14 sm:px-8 sm:pr-14">
              <DialogTitle className="font-serif text-2xl">{dataset.source}</DialogTitle>
            </DialogHeader>
            <div tabIndex={0} className="min-h-0 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8">
              {post.title && <h3 className="mb-3 font-serif text-2xl">{post.title}</h3>}
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <LeanMeter post={post} dataset={dataset} />
                <span className="wrap-anywhere">{post.topic}</span>
              </div>
              <p className="whitespace-pre-wrap wrap-anywhere text-base leading-relaxed">{post.text}</p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

export function PostCard({ post, index, dataset }: { post: Post; index: number; dataset: Dataset }) {
  const author = post.name ?? dataset.source
  const initials = author
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)

  return (
    <article
      className="animate-rise flex gap-3 border-b px-4 py-5 transition-colors hover:bg-card sm:px-6"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
      aria-labelledby={`${post.id}-author`}
    >
      <Avatar size="lg" className="mt-0.5">
        <AvatarFallback className="bg-accent font-medium text-accent-foreground">{initials}</AvatarFallback>
      </Avatar>

      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <header className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h2 id={`${post.id}-author`} className="font-medium">
            {author}
          </h2>
          <span className="truncate text-sm text-muted-foreground">
            {[post.handle, post.time].filter(Boolean).join(' · ')}
          </span>
          <p className="w-full text-xs text-muted-foreground">{post.id}</p>
        </header>

        {post.title && <h3 className="font-serif text-xl leading-snug">{post.title}</h3>}
        <PostPreview key={post.text} post={post} dataset={dataset} />

        <div className="flex flex-wrap items-center gap-2">
          <LeanMeter dataset={dataset} post={post} />
          <span className="text-muted-foreground" aria-hidden="true">
            ·
          </span>
          <span className="text-xs text-muted-foreground">{post.topic}</span>
        </div>
      </div>
    </article>
  )
}
