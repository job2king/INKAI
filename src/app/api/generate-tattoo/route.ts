import { NextResponse } from 'next/server'
import { TATTOO_SYSTEM_PROMPT, buildUserMessage } from '@/lib/tattoo/prompts'
import { callLLMForVisualPrompt } from '@/lib/tattoo/callLLMForVisualPrompt'
import { callImageGenerationAPI } from '@/lib/tattoo/callImageGenerationAPI'

interface GenerateTattooRequestBody {
  story?: string
  style?: string
  placement?: string
  anatomy?: string
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export async function POST(request: Request) {
  try {
    let body: GenerateTattooRequestBody

    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body. Expected { story, style, placement, anatomy }.' },
        { status: 400 },
      )
    }

    const { story, style, placement, anatomy } = body

    if (!isNonEmptyString(story)) {
      return NextResponse.json({ error: 'Field "story" is required.' }, { status: 400 })
    }

    if (!isNonEmptyString(style)) {
      return NextResponse.json({ error: 'Field "style" is required.' }, { status: 400 })
    }

    if (!isNonEmptyString(placement)) {
      return NextResponse.json({ error: 'Field "placement" is required.' }, { status: 400 })
    }

    if (!isNonEmptyString(anatomy)) {
      return NextResponse.json({ error: 'Field "anatomy" is required.' }, { status: 400 })
    }

    const userMessage = buildUserMessage(story, style, placement, anatomy)
    const visualPrompt = await callLLMForVisualPrompt(TATTOO_SYSTEM_PROMPT, userMessage)
    const result = await callImageGenerationAPI(visualPrompt)

    return NextResponse.json(
      {
        message: result.message,
        imageUrl: result.imageUrl,
        prompt: visualPrompt,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error('[POST /api/generate-tattoo]', error)

    return NextResponse.json(
      { error: 'An unexpected error occurred while generating the tattoo.' },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST.' },
    { status: 405 },
  )
}
