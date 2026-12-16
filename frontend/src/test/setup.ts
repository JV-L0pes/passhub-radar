import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { setMatchMedia } from './matchMedia'
import { server } from './server'

class ResizeObserverStub implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = globalThis.ResizeObserver ?? ResizeObserverStub

beforeAll(() => server.listen())
beforeEach(() => setMatchMedia(true))
afterEach(() => {
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())
