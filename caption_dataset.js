/**
 * LoRA training caption generator for the InkVision dataset.
 * Writes a .txt caption file beside each image in dataset_raw.
 *
 * Usage: node caption_dataset.js
 */

const fs = require('fs')
const path = require('path')

const DATASET_DIR = path.join(__dirname, 'dataset_raw')
const CAPTION =
  'inkvrealism style, highly detailed black and grey realism tattoo stencil blueprint, crisp linework, pure white background, no human skin'

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png'])

function main() {
  if (!fs.existsSync(DATASET_DIR)) {
    console.error(`Error: directory not found: ${DATASET_DIR}`)
    process.exit(1)
  }

  const files = fs.readdirSync(DATASET_DIR)
  const imageFiles = files.filter((file) => {
    const ext = path.extname(file).toLowerCase()
    return IMAGE_EXTENSIONS.has(ext)
  })

  if (imageFiles.length === 0) {
    console.log(`No .jpg or .png files found in ${DATASET_DIR}`)
    return
  }

  console.log('InkVision Dataset Caption Generator')
  console.log(`Directory: ${DATASET_DIR}`)
  console.log(`Images found: ${imageFiles.length}`)
  console.log('—'.repeat(50))

  let createdCount = 0

  for (const imageFile of imageFiles) {
    const baseName = path.basename(imageFile, path.extname(imageFile))
    const captionPath = path.join(DATASET_DIR, `${baseName}.txt`)

    fs.writeFileSync(captionPath, CAPTION, 'utf8')
    createdCount++
    console.log(`Created caption for ${imageFile}`)
  }

  console.log('\n' + '—'.repeat(50))
  console.log('Caption generation complete.')
  console.log(`Caption files created: ${createdCount}`)
}

main()
