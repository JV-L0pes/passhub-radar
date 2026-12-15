export const REQUEST_ERROR_MESSAGE =
  'Não foi possível carregar os dados do radar. Tente novamente.'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export async function getJson<T>(path: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
    })
  } catch {
    throw new ApiError(0, REQUEST_ERROR_MESSAGE)
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      response.status === 404 ? 'Viagem não encontrada.' : REQUEST_ERROR_MESSAGE,
    )
  }

  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError(response.status, REQUEST_ERROR_MESSAGE)
  }
}
