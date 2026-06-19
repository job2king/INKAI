const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1562962230-16e4623d36e6?w=800'

export interface ImageGenerationResult {
  message: string
  imageUrl: string
}

/**
 * Placeholder for future Replicate / DALL-E / image generation SDK integration.
 */
export async function callImageGenerationAPI(prompt: string): Promise<ImageGenerationResult> {
  // TODO: Replace with Replicate or OpenAI image generation SDK
  void prompt

  return {
    message: 'Tattoo design generated successfully.',
    imageUrl: PLACEHOLDER_IMAGE,
  }
}
