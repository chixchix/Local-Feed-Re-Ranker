import { useEffect, useState } from 'react'
import { Separator } from '@/components/ui/separator'
import { datasets, type Dataset, type Post } from '@/lib/viewpoints'
import { fetchFeed } from '@/api.js'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Wordmark } from './brand'
import { DiversityDial, FeedModeSwitch, type FeedMode } from './feed-controls'
import { PostCard } from './post-card'
import { SidebarNav } from './sidebar-nav'
import { ViewpointLens } from './viewpoint-lens'

export function FeedApp() {
  const [mode, setMode] = useState<FeedMode>('standard')
  const [diversity, setDiversity] = useState(0.5)
  const [applied, setApplied] = useState(0.5)
  const [dataset, setDataset] = useState<Dataset>(datasets[1])
  const [result, setResult] = useState<{ key: string; posts: Post[]; error?: string } | null>(null)
  const key = [dataset.id, mode, applied].join(':')
  useEffect(() => {
    let active = true
    fetchFeed(mode, applied, dataset.id).then(posts => {
      if (active) setResult({ key, posts })
    }).catch(error => {
      if (active) setResult({ key, posts: [], error: error.message })
    })
    return () => { active = false }
  }, [dataset, mode, applied, key])
  const loading = result?.key !== key
  const feed = loading ? [] : result.posts
  const error = !loading && result.error
  const controls = (
    <>
      <DiversityDial sentiment={dataset.id === 'youtube'} diversity={diversity} onDiversityChange={setDiversity} disabled={mode === 'standard'} />
      <Button disabled={mode === 'standard' || diversity === applied} onClick={() => setApplied(diversity)}>
        Apply changes
      </Button>
      {mode === 'balanced' && <p className="text-xs text-muted-foreground">Applied diversity: {applied.toFixed(2)}</p>}
    </>
  )

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,600px)_minmax(0,1fr)]">
      <aside className="hidden md:block">
        <SidebarNav />
      </aside>

      <main className="min-h-dvh border-x">
        <header className="sticky top-0 z-10 flex flex-col gap-4 border-b bg-background/90 px-4 pt-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center justify-between gap-4 md:justify-end">
            <div className="md:hidden"><Wordmark /></div>
            <FeedModeSwitch mode={mode} onModeChange={setMode} />
          </div>

          <p className="-mt-2 text-sm text-muted-foreground">
            {mode === 'standard' ? 'Ranks posts by semantic relevance without diversity penalties.'
              : dataset.id === 'youtube' ? 'Ranks posts by considering relevance, sentiment diversity, and topic diversity.'
              : 'Ranks posts by considering relevance, stance diversity, and topic diversity.'}
          </p>

          <nav aria-label="Datasets" className="-mx-4 flex gap-1 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
            {datasets.map((t) => (
              <button
                key={t.id}
                title={t.source}
                type="button"
                onClick={() => setDataset(t)}
                aria-pressed={dataset.id === t.id}
                className={cn(
                  'shrink-0 border-b-2 border-transparent px-3 pb-3 text-sm text-muted-foreground transition-colors hover:text-foreground',
                  dataset.id === t.id && 'border-primary font-medium text-foreground',
                )}
              >
                {t.tab}
              </button>
            ))}
          </nav>
        </header>

        <div className="border-b px-4 py-4 sm:px-6">
          <h1 className="font-serif text-2xl tracking-tight">{dataset.tab} <span className="text-muted-foreground">({dataset.source})</span></h1>
          <p className="text-sm text-muted-foreground">{dataset.description}</p>
        </div>

        <section aria-label="Feed settings" className="flex flex-col gap-6 border-b bg-card px-4 py-5 sm:px-6 lg:hidden">
          {controls}
          <ViewpointLens dataset={dataset} posts={feed} compact />
        </section>

        <div key={key} aria-live="polite" aria-label="Posts">
          {feed.map((post, i) => (
            <PostCard dataset={dataset} key={post.id ?? i} post={post} index={i} />
          ))}
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            {loading ? 'Loading feed…' : error ? <span role="alert">Error: {error}</span> : !feed.length ? 'No posts available.' : "You're caught up on the top posts for this feed."}
          </p>
        </div>
      </main>

      <aside className="hidden lg:block" aria-label="Feed settings">
        <div className="sticky top-0 flex flex-col gap-6 px-6 py-6">
          <section className="flex flex-col gap-1">
            <h2 className="font-serif text-xl tracking-tight">Tune your feed</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {mode === 'standard' ? 'Standard feed' : 'Balanced feed'} · showing top {feed.length} posts
            </p>
          </section>
          {controls}
          <Separator />
          <ViewpointLens dataset={dataset} posts={feed} />

        </div>
      </aside>
    </div>
  )
}
