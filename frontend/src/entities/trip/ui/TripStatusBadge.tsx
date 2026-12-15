import { HourglassMedium, Minus, TrendDown, TrendUp } from '@phosphor-icons/react'
import { cn } from 'cn'
import {
  classificationLabel,
  classificationTone,
  type StatusTone,
} from '../lib/classification'
import type { Classification } from '../model/types'
import { TONE_STYLES } from './toneStyles'

const ICONS: Record<StatusTone, typeof TrendDown> = {
  good: TrendDown,
  normal: Minus,
  above: TrendUp,
  unknown: HourglassMedium,
}

interface TripStatusBadgeProps {
  classification: Classification
  className?: string
}

export function TripStatusBadge({ classification, className }: TripStatusBadgeProps) {
  const tone = classificationTone(classification)
  const Icon = ICONS[tone]

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap',
        TONE_STYLES[tone].badge,
        className,
      )}
    >
      <Icon size={14} weight="bold" aria-hidden="true" />
      {classificationLabel(classification)}
    </span>
  )
}
