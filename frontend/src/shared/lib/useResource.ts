import { useCallback, useEffect, useState } from 'react'

export type ResourceState<T> =
  | { status: 'loading'; data: null; error: null }
  | { status: 'success'; data: T; error: null }
  | { status: 'error'; data: null; error: Error }

const LOADING: ResourceState<never> = { status: 'loading', data: null, error: null }

type Settled<T> =
  | { attempt: number; loader: () => Promise<T>; state: Extract<ResourceState<T>, { status: 'success' }> }
  | { attempt: number; loader: () => Promise<T>; state: Extract<ResourceState<T>, { status: 'error' }> }

export function useResource<T>(loader: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  useEffect(() => {
    let active = true
    loader().then(
      (data) => {
        if (active) {
          setSettled({ attempt, loader, state: { status: 'success', data, error: null } })
        }
      },
      (error: unknown) => {
        if (active) {
          setSettled({
            attempt,
            loader,
            state: {
              status: 'error',
              data: null,
              error: error instanceof Error ? error : new Error('Erro inesperado'),
            },
          })
        }
      },
    )
    return () => {
      active = false
    }
  }, [attempt, loader])

  const state: ResourceState<T> =
    settled && settled.attempt === attempt && settled.loader === loader
      ? settled.state
      : (LOADING as ResourceState<T>)

  const reload = useCallback(() => setAttempt((current) => current + 1), [])

  return { ...state, reload }
}
