import { Home, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Wordmark } from './brand'

const NAV = [{ label: 'Home', icon: Home, active: true }]

export function SidebarNav() {
  return (
    <div className="sticky top-0 flex h-dvh flex-col gap-8 py-6">
      <a href="/" aria-label="Perspective home" className="px-3">
        <Wordmark />
      </a>
      <nav aria-label="Primary">
        <ul className="flex flex-col gap-1">
          {NAV.map(({ label, icon: Icon, active }) => (
            <li key={label}>
              <a
                href="#"
                aria-current={active ? 'page' : undefined}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground"
              >
                <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <Button disabled title="Posting is not available in this feed" className="mx-3 h-10 rounded-full">
        <PenLine data-icon="inline-start" />
        New post
      </Button>
      <p className="mt-auto px-3 text-xs leading-relaxed text-muted-foreground">
        Perspective is a Local Feed Re-Ranker that allows you to explore your social media feed with different viewpoints through a diversity slider and a balanced feed mode using a re-ranking algorithm. Various limitations still exist.
      </p>
    </div>
  )
}
