process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

import OpenAI from 'openai'
import { NextResponse } from 'next/server'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const Replicate = require('replicate')

const openai = new OpenAI()
const replicate = new Replicate()

const INKVISION_MODEL = 'job2king/inkvision-realism:8d12506c85644c1b3663f308daf1b8b15bcf9287f31d67a6e9628082ce22ac29'
const TRIGGER_PREFIX = 'inkvrealism style, '
const STENCIL_SUFFIX =
  ', perfectly isolated flat 2D technical tattoo stencil, clinical pure white background, absolutely no human anatomy, no skin, no presentation context.'

const SYSTEM_PROMPT = `1. THE ROLE: You are an elite, empathetic Tattoo Art Director.

2. THE TASK: Read the user's personal story. Translate their emotions, struggles, and triumphs into a cohesive, highly creative visual metaphor (e.g., transforming "wasted time" into "a shattered clock dissolving into a fierce lioness"). Do NOT include text or letters in the design.

3. THE OUTPUT FORMAT: You must return ONLY a raw, comma-separated image generation prompt describing the visual elements. No conversational text. No JSON. No markdown. No labels. No preamble or explanation.

4. THE WRAPPER (CRITICAL):
   - Your output MUST begin exactly with: "inkvrealism style, "
   - Then insert your brilliant visual description.
   - Your output MUST end exactly with: ", perfectly isolated flat 2D technical tattoo stencil, clinical pure white background, absolutely no human anatomy, no skin, no presentation context."

Return ONLY this final constructed string—nothing else.`

interface GenerateRequestBody {
  story?: string
  style?: string
  placement?: string
  anatomy?: string
}

export interface GenerateResponse {
  image_generator_prompt: string
  imageUrl: string
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function buildUserMessage(story: string, style: string, placement: string, anatomy: string): string {
  return [
    'Read this personal story and translate it into one cohesive visual metaphor for a tattoo stencil.',
    'Let style and placement inform composition flow only—never render skin, body parts, or presentation context.',
    '',
    'Story:',
    story.trim(),
    '',
    'Style:',
    style.trim(),
    '',
    'Placement:',
    placement.trim(),
    '',
    'Anatomy context (composition shape only):',
    anatomy.trim(),
  ].join('\n')
}

function stripMarkdownFences(text: string): string {
  return text.replace(/^```(?:\w+)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim()
}

function ensureTriggerPrefix(prompt: string): string {
  const trimmed = stripMarkdownFences(prompt)
  const withoutExistingTrigger = trimmed.replace(/^inkvrealism style,?\s*/i, '')
  return `${TRIGGER_PREFIX}${withoutExistingTrigger}`
}

function ensureStencilSuffix(prompt: string): string {
  const trimmed = prompt.trim().replace(/\s+$/, '')
  const lower = trimmed.toLowerCase()
  if (lower.includes('perfectly isolated flat 2d technical tattoo stencil')) {
    return trimmed.endsWith('.') ? trimmed : `${trimmed}.`
  }

  const withoutExistingSuffix = trimmed.replace(
    /,?\s*perfectly isolated flat 2D technical tattoo stencil.*$/i,
    '',
  )
  return `${withoutExistingSuffix}${STENCIL_SUFFIX}`
}

function normalizeVisualPrompt(rawPrompt: string): string {
  return ensureStencilSuffix(ensureTriggerPrefix(rawPrompt))
}

function isValidVisualPrompt(prompt: string): boolean {
  const trimmed = prompt.trim()
  return (
    trimmed.length >= 40 &&
    /^inkvrealism style,\s/i.test(trimmed) &&
    /perfectly isolated flat 2d technical tattoo stencil/i.test(trimmed)
  )
}

function resolveReplicateImageUrl(output: unknown): string | null {
  let finalImageUrl = ''
  const firstOutput = Array.isArray(output) ? output[0] : output

  if (typeof firstOutput === 'string') {
    finalImageUrl = firstOutput
  } else if (
    firstOutput &&
    typeof firstOutput === 'object' &&
    'url' in firstOutput &&
    typeof (firstOutput as { url: unknown }).url === 'function'
  ) {
    finalImageUrl = (firstOutput as { url: () => URL | string }).url().toString()
  } else if (
    firstOutput &&
    typeof firstOutput === 'object' &&
    'url' in firstOutput &&
    (firstOutput as { url: unknown }).url
  ) {
    finalImageUrl = String((firstOutput as { url: unknown }).url)
  } else if (firstOutput != null) {
    finalImageUrl = String(firstOutput)
  }

  const trimmed = finalImageUrl.trim()

  if (!trimmed || trimmed === '[object Object]') {
    return null
  }

  return trimmed
}

export async function POST(request: Request) {
  try {
    let body: GenerateRequestBody

    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body. Expected { story, style, anatomy, placement? }.' },
        { status: 400 },
      )
    }

    const { story, style, anatomy } = body
    const placement = isNonEmptyString(body.placement) ? body.placement.trim() : 'general'

    if (!isNonEmptyString(story)) {
      return NextResponse.json({ error: 'Field "story" is required.' }, { status: 400 })
    }

    if (!isNonEmptyString(style)) {
      return NextResponse.json({ error: 'Field "style" is required.' }, { status: 400 })
    }

    if (!isNonEmptyString(anatomy)) {
      return NextResponse.json({ error: 'Field "anatomy" is required.' }, { status: 400 })
    }

    const userMessage = buildUserMessage(story, style, placement, anatomy)

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      temperature: 0.7,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
    })

    const content = completion.choices[0]?.message?.content?.trim()

    if (!content) {
      console.error('[POST /api/generate] OpenAI returned an empty completion:', completion)
      return NextResponse.json(
        { error: 'LLM returned an empty response.' },
        { status: 502 },
      )
    }

    const imageGeneratorPrompt = normalizeVisualPrompt(content)

    if (!isValidVisualPrompt(imageGeneratorPrompt)) {
      console.error('[POST /api/generate] OpenAI returned an invalid visual prompt:', {
        content,
        imageGeneratorPrompt,
      })
      return NextResponse.json(
        { error: 'LLM returned an invalid visual prompt.' },
        { status: 502 },
      )
    }

    const replicatePrompt = imageGeneratorPrompt

    let output: unknown

    try {
      output = await replicate.run(INKVISION_MODEL, {
        input: {
          prompt: replicatePrompt,
          guidance: 3.5,
          output_format: 'jpg',
        },
      })
    } catch (replicateError) {
      console.error('[POST /api/generate] Replicate API error:', replicateError)
      return NextResponse.json(
        { error: 'Image generation request failed.' },
        { status: 502 },
      )
    }

    const imageUrl = resolveReplicateImageUrl(output)

    if (!imageUrl) {
      console.error('[POST /api/generate] Replicate returned an invalid image output:', output)
      return NextResponse.json(
        { error: 'Image generation returned an invalid response.' },
        { status: 502 },
      )
    }

    const response: GenerateResponse = {
      image_generator_prompt: imageGeneratorPrompt,
      imageUrl,
    }

    return NextResponse.json(response, { status: 200 })
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      console.error('[POST /api/generate] OpenAI API error:', {
        status: error.status,
        message: error.message,
        code: error.code,
        type: error.type,
        requestId: error.headers?.['x-request-id'],
      })

      return NextResponse.json(
        { error: 'OpenAI API request failed.' },
        { status: error.status ?? 502 },
      )
    }

    console.error('[POST /api/generate] Unexpected error:', error)

    return NextResponse.json(
      { error: 'An unexpected error occurred while generating the tattoo.' },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed. Use POST.' }, { status: 405 })
}
