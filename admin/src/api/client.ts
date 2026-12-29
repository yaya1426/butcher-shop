/** An answer that is not a success. The message is in Arabic and ready to show. */
export class ApiError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

type Options = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; signal?: AbortSignal }

/** All requests to the server go through here. */
export async function request<T>(path: string, { method = 'GET', body, signal }: Options = {}) {
  let response: Response
  let answer: unknown
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal: signal ?? null,
      ...toFetchBody(body),
    })
    // Without a server behind it, the proxy answers with an HTML page or nothing.
    answer = await response.json().catch(() => undefined)
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError('OFFLINE', 'مش قادرين نوصل للسيرفر. اتأكد من النت وجرب تاني.')
  }

  // The server is ours, so its answers are taken to be what the API documents.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  if (response.ok) return answer as T
  if (isErrorAnswer(answer)) throw new ApiError(answer.error.code, answer.error.message)
  throw new ApiError('UNEXPECTED', 'السيرفر مش بيرد دلوقتي. جرب تاني بعد شوية.')
}

/** A file goes as it is, and anything else as JSON. */
function toFetchBody(body: unknown) {
  if (body === undefined) return {}
  if (body instanceof Blob) return { body, headers: { 'Content-Type': body.type } }
  return { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }
}

type ErrorAnswer = { error: { code: string; message: string } }

function isErrorAnswer(answer: unknown): answer is ErrorAnswer {
  return typeof answer === 'object' && answer !== null && 'error' in answer
}
