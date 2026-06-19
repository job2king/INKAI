export const TATTOO_SYSTEM_PROMPT =
  'You are a master tattoo artist. Analyze the following story and create a highly detailed, technical image generation prompt for a tattoo design. The design must be in the specified style and fit the specified body placement. Output ONLY the visual description.'

export function buildUserMessage(
  story: string,
  style: string,
  placement: string,
  anatomy: string,
): string {
  return [
    `Anatomy: ${anatomy.trim()}`,
    `Story: ${story.trim()}`,
    `Style: ${style.trim()}`,
    `Body Placement: ${anatomy.trim()} ${placement.trim()}`,
  ].join('\n')
}
