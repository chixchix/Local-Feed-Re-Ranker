import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-7', className)}>
      <circle cx="12" cy="16" r="9" fill="none" stroke="currentColor" strokeWidth="2.25" />
      <circle cx="20" cy="16" r="9" fill="none" stroke="currentColor" strokeWidth="2.25" />
      <path d="M16 8.5a9 9 0 0 1 0 15 9 9 0 0 1 0-15Z" fill="currentColor" />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2 text-foreground', className)}>
      <BrandMark className="text-primary" />
      <span className="font-serif text-2xl leading-none tracking-tight">
        Perspect<span className="italic text-primary">i</span>ve
      </span>
    </span>
  )
}
