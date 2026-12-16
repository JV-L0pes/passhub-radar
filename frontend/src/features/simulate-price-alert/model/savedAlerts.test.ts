import { beforeEach, describe, expect, it } from 'vitest'
import {
  ALERTS_STORAGE_KEY,
  readSavedAlert,
  readSavedAlerts,
  removeSavedAlert,
  saveAlert,
} from './savedAlerts'

describe('saved simulated alerts', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('saves, updates and removes an alert per route', () => {
    saveAlert({ routeId: 6, targetCents: 27776 })
    saveAlert({ routeId: 1, targetCents: 65000 })
    saveAlert({ routeId: 6, targetCents: 25000 })

    expect(readSavedAlerts()).toEqual([
      { routeId: 1, targetCents: 65000 },
      { routeId: 6, targetCents: 25000 },
    ])
    expect(readSavedAlert(6)).toEqual({ routeId: 6, targetCents: 25000 })

    removeSavedAlert(6)

    expect(readSavedAlert(6)).toBeNull()
    expect(readSavedAlerts()).toEqual([{ routeId: 1, targetCents: 65000 }])
  })

  it('ignores corrupted or invalid stored values', () => {
    window.localStorage.setItem(ALERTS_STORAGE_KEY, 'not-json')
    expect(readSavedAlerts()).toEqual([])

    window.localStorage.setItem(
      ALERTS_STORAGE_KEY,
      JSON.stringify([
        { routeId: 6, targetCents: 27776 },
        { routeId: 'x', targetCents: 100 },
        { routeId: 1, targetCents: -1 },
        null,
      ]),
    )
    expect(readSavedAlerts()).toEqual([{ routeId: 6, targetCents: 27776 }])
  })
})
