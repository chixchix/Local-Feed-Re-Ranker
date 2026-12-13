import { useId } from 'react'
import { Scale, Sparkles } from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

export type FeedMode = 'standard' | 'balanced'

const STOPS = ['Low', 'Moderate', 'High']

export function FeedModeSwitch({
  mode,
  onModeChange,
}: {
  mode: FeedMode
  onModeChange: (mode: FeedMode) => void
}) {
  return (
    <ToggleGroup
      aria-label="Feed type"
      value={[mode]}
      onValueChange={(value) => value[0] && onModeChange(value[0] as FeedMode)}
      spacing={0}
      className="rounded-full border bg-card p-1"
    >
      {(
        [
          { value: 'standard', label: 'Standard', icon: Sparkles },
          { value: 'balanced', label: 'Balanced', icon: Scale },
        ] as const
      ).map(({ value, label, icon: Icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          className="h-8 rounded-full! px-4 text-muted-foreground hover:bg-transparent data-pressed:bg-foreground data-pressed:text-background"
        >
          <Icon data-icon="inline-start" />
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export function DiversityDial({
  sentiment,
  diversity,
  onDiversityChange,
  disabled,
}: {
  sentiment: boolean
  diversity: number
  onDiversityChange: (value: number) => void
  disabled: boolean
}) {
  const labelId = useId()
  return (
    <div className={cn('flex flex-col gap-3 transition-opacity', disabled && 'opacity-50')}>
      <div className="flex items-baseline justify-between gap-4">
        <label id={labelId} className="text-sm font-medium">
          {sentiment ? 'Sentiment diversity' : 'Diversity Weight'}
        </label>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {diversity.toFixed(2)}
        </span>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
        Adjust how strongly the algorithm penalizes repeated {sentiment ? 'sentiments' : 'viewpoints'}.
      </p>
      <Slider
        aria-labelledby={labelId}
        value={[diversity]}
        onValueChange={(v) => onDiversityChange(Array.isArray(v) ? v[0] : v)}
        min={0}
        max={1}
        step={0.05}
        disabled={disabled}
        className="**:data-[slot=slider-thumb]:size-4 **:data-[slot=slider-thumb]:border-primary **:data-[slot=slider-thumb]:bg-card **:data-[slot=slider-track]:h-1.5"
      />
      <div className="flex justify-between text-[11px] text-muted-foreground" aria-hidden="true">
        {STOPS.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
    </div>
  )
}
