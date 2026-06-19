export interface GenerateTattooParams {
  story: string
  style: string
  placement: string
  anatomy: string
}

export interface GenerateTattooResponse {
  message: string
  imageUrl: string
  prompt?: string
}

export async function generateTattoo(params: GenerateTattooParams): Promise<string> {
  const response = await fetch('/api/generate-tattoo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      story: params.story,
      style: params.style,
      placement: params.placement,
      anatomy: params.anatomy,
    }),
  })

  const data = (await response.json().catch(() => null)) as
    | GenerateTattooResponse
    | { error?: string }
    | null

  if (!response.ok) {
    throw new Error(data && 'error' in data && data.error ? data.error : `Request failed (${response.status})`)
  }

  if (!data || !('imageUrl' in data) || !data.imageUrl) {
    throw new Error('Invalid response from server.')
  }

  return data.imageUrl
}
