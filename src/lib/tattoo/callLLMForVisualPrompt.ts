/**
 * Placeholder for future OpenAI / LLM integration.
 * Will send systemPrompt + userMessage to the model and return the visual description.
 */
export async function callLLMForVisualPrompt(
  systemPrompt: string,
  userMessage: string,
): Promise<string> {
  // TODO: Replace with OpenAI SDK call
  return [
    systemPrompt,
    userMessage,
    'Visual description: A highly detailed tattoo design with fine linework,',
    'balanced composition, and shading suited for permanent skin application.',
  ].join(' ')
}
