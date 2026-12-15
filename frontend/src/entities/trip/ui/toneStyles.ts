import type { StatusTone } from '../lib/classification'

export const TONE_STYLES: Record<StatusTone, { badge: string; dot: string }> = {
  good: {
    badge: 'border-good-line bg-good-soft text-good-ink',
    dot: 'bg-good-solid',
  },
  normal: {
    badge: 'border-normal-line bg-normal-soft text-normal-ink',
    dot: 'bg-normal-solid',
  },
  above: {
    badge: 'border-above-line bg-above-soft text-above-ink',
    dot: 'bg-above-solid',
  },
  unknown: {
    badge: 'border-unknown-line bg-unknown-soft text-unknown-ink',
    dot: 'bg-unknown-solid',
  },
}
