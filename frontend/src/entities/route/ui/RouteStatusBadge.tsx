import { cn } from 'cn'
import { classificationLabel, classificationTone } from '../lib/classification'
import type { Classification } from '../model/types'
import { TONE_STYLES } from './toneStyles'

interface RouteStatusBadgeProps {
  classification: Classification
  className?: string
}

export function RouteStatusBadge({ classification, className }: RouteStatusBadgeProps) {
  const tone = classificationTone(classification)

  return (
    <span
      className={cn(
        'label inline-flex shrink-0 items-center gap-1.5 border px-1.5 py-1 text-[0.58rem] leading-none whitespace-nowrap',
        TONE_STYLES[tone].badge,
        className,
      )}
    >
      <span
        className={cn('size-1.5 shrink-0', TONE_STYLES[tone].dot)}
        aria-hidden="true"
        data-indicator
      />
      {classificationLabel(classification)}
    </span>
  )
}
