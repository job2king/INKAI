/**
 * Synthetic black & grey realism tattoo dataset generator.
 * Requires REPLICATE_API_TOKEN in .env.local
 *
 * Usage: node generate_dataset.js
 */

require('dotenv').config({ path: '.env.local' })

// Bypass TLS verification for corporate proxies (local dev only)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

const fs = require('fs')
const path = require('path')
const { Readable } = require('stream')
const { pipeline } = require('stream/promises')
const Replicate = require('replicate')

const PROMPTS = [
  'Blueprint for a high-end black and grey realistic tattoo, single-needle precision linework of a 1920s mobster, technical stippling (pointillism) for shading gradients, absolutely pure clinical white background, no human skin, no soft airbrushing.',
  'Technical stencil blueprint of Walter White (Breaking Bad), focus on strict linework, deep black shadows rendered via cross-hatching and dotwork, isolated on pure white background, no skin, high contrast, ready for transfer.',
  'Masterpiece tattoo stencil of a detailed roaring lion with a fractured clock, anatomical cross-section style, crisp linework, dotwork shading only, no soft grey wash, pure white background.',
  'High-end tattoo flash stencil of Thanos (Marvel), single-line accuracy, technical stippling (dotwork) for depth, no human skin, clinical white background, precise details, masterpiece quality.',
  'Masterpiece quality tattoo stencil of a gothic weeping marble statue face, single-needle accuracy, cross-hatching shadows, absolutely pure clinical white background, technical design, no airbrush.'
]

const MODEL = 'black-forest-labs/flux-dev'
const VARIATIONS_PER_PROMPT = 3
const OUTPUT_DIR = path.join(__dirname, 'dataset_raw')

function resolveImageUrl(output) {
  const firstOutput = Array.isArray(output) ? output[0] : output
  let imageUrl = ''

  if (typeof firstOutput === 'string') {
    imageUrl = firstOutput
  } else if (firstOutput && typeof firstOutput.url === 'function') {
    imageUrl = firstOutput.url().toString()
  } else if (firstOutput && firstOutput.url) {
    imageUrl = String(firstOutput.url)
  } else if (firstOutput != null) {
    imageUrl = String(firstOutput)
  }

  const trimmed = imageUrl.trim()

  if (!trimmed || trimmed === '[object Object]') {
    return null
  }

  return trimmed
}

async function streamToBuffer(readable) {
  const nodeStream =
    readable instanceof Readable ? readable : Readable.fromWeb(readable)

  const chunks = []

  for await (const chunk of nodeStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }

  return Buffer.concat(chunks)
}

async function downloadUrlToBuffer(imageUrl) {
  const response = await fetch(imageUrl)

  if (!response.ok) {
    throw new Error(`Failed to download image (${response.status} ${response.statusText})`)
  }

  return Buffer.from(await response.arrayBuffer())
}

async function saveReplicateOutput(output, filepath) {
  const firstOutput = Array.isArray(output) ? output[0] : output

  if (!firstOutput) {
    throw new Error('Empty output from Replicate')
  }

  if (typeof firstOutput === 'string') {
    const buffer = await downloadUrlToBuffer(firstOutput)
    fs.writeFileSync(filepath, buffer)
    return buffer
  }

  if (typeof firstOutput.blob === 'function') {
    const blob = await firstOutput.blob()
    const buffer = Buffer.from(await blob.arrayBuffer())
    fs.writeFileSync(filepath, buffer)
    return buffer
  }

  const imageUrl = resolveImageUrl(output)

  if (imageUrl) {
    const buffer = await downloadUrlToBuffer(imageUrl)
    fs.writeFileSync(filepath, buffer)
    return buffer
  }

  if (typeof firstOutput.getReader === 'function' || firstOutput instanceof Readable) {
    const buffer = await streamToBuffer(firstOutput)
    fs.writeFileSync(filepath, buffer)
    return buffer
  }

  if (typeof firstOutput.pipe === 'function') {
    await pipeline(firstOutput, fs.createWriteStream(filepath))
    return fs.readFileSync(filepath)
  }

  throw new Error('Unsupported Replicate output format')
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRateLimitError(error) {
  const status = error?.status ?? error?.response?.status
  if (status === 429) return true
  const message = error instanceof Error ? error.message : String(error)
  return message.includes('429') || /rate limit/i.test(message)
}

async function runReplicate(replicate, model, input) {
  try {
    return await replicate.run(model, { input })
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn('  ⚠ Rate limit (429) hit — waiting 5s before retry...')
      await sleep(5000)
      return await replicate.run(model, { input })
    }
    throw error
  }
}

async function main() {
  if (!process.env.REPLICATE_API_TOKEN) {
    console.error('Error: REPLICATE_API_TOKEN is not set. Add it to .env.local.')
    process.exit(1)
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true })

  const replicate = new Replicate()
  let imageIndex = 1
  let successCount = 0
  let failureCount = 0

  console.log('InkVision Dataset Generator')
  console.log(`Model: ${MODEL}`)
  console.log(`Prompts: ${PROMPTS.length}`)
  console.log(`Variations per prompt: ${VARIATIONS_PER_PROMPT}`)
  console.log(`Output directory: ${OUTPUT_DIR}`)
  console.log('—'.repeat(50))

  for (let promptIndex = 0; promptIndex < PROMPTS.length; promptIndex++) {
    const prompt = PROMPTS[promptIndex]

    console.log(`\n[Prompt ${promptIndex + 1}/${PROMPTS.length}]`)
    console.log(prompt)

    for (let variation = 1; variation <= VARIATIONS_PER_PROMPT; variation++) {
      const filename = `image_${imageIndex}.jpg`
      const filepath = path.join(OUTPUT_DIR, filename)

      try {
        console.log(`  → Generating variation ${variation}/${VARIATIONS_PER_PROMPT}...`)

        const output = await runReplicate(replicate, MODEL, {
          prompt,
          guidance: 3.5,
          output_format: 'jpg',
        })

        const imageBuffer = await saveReplicateOutput(output, filepath)

        successCount++
        console.log(`  ✓ Saved ${filename} (${(imageBuffer.length / 1024).toFixed(1)} KB)`)
        imageIndex++
      } catch (error) {
        failureCount++
        const message = error instanceof Error ? error.message : String(error)
        console.error(`  ✗ Failed ${filename}: ${message}`)
      }

      await sleep(11000)
    }
  }

  console.log('\n' + '—'.repeat(50))
  console.log('Generation complete.')
  console.log(`Successful images: ${successCount}`)
  console.log(`Failed attempts: ${failureCount}`)
  console.log(`Saved to: ${OUTPUT_DIR}`)
}

main().catch((error) => {
  console.error('\nFatal error:', error)
  process.exit(1)
})