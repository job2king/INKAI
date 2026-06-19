'use client'

import { TATTOO_STYLES, type AnatomyType, type TattooStyle, type BodyPlacement } from '@/constants'
import StoryInput from './StoryInput'
import AnatomyCanvas from './anatomy/AnatomyCanvas'

interface CanvasPanelProps {
  story: string
  onStoryChange: (value: string) => void
  selectedStyle: TattooStyle
  onStyleChange: (style: TattooStyle) => void
  anatomy: AnatomyType
  onAnatomyChange: (anatomy: AnatomyType) => void
  placement: BodyPlacement
  onPlacementChange: (placement: BodyPlacement) => void
  onGenerate: () => void
  isLoading: boolean
  error: string
}

export default function CanvasPanel({
  story,
  onStoryChange,
  selectedStyle,
  onStyleChange,
  anatomy,
  onAnatomyChange,
  placement,
  onPlacementChange,
  onGenerate,
  isLoading,
  error,
}: CanvasPanelProps) {
  return (
    <div className="relative isolate flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-12">
        <header className="mb-16">
          <h1 className="font-serif text-[clamp(2rem,3.5vw,3.5rem)] font-medium tracking-[-0.03em] text-white">
            InkVision
          </h1>
          <p className="mt-4 font-mono text-[0.55rem] tracking-[0.5em] text-white/25 uppercase">
            Liquid Obsidian Atelier · AI Tattoo
          </p>
        </header>

        <section className="mb-14">
          <p className="mb-8 font-mono text-[0.55rem] tracking-[0.45em] text-white/25 uppercase">
            Canvas
          </p>
          <StoryInput value={story} onChange={onStoryChange} />
        </section>

        <section className="relative z-10 mb-14">
          <p className="mb-6 font-mono text-[0.55rem] tracking-[0.45em] text-white/25 uppercase">
            Aesthetic
          </p>
          <div className="flex flex-wrap gap-6">
            {TATTOO_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onStyleChange(style)}
                className={
                  selectedStyle === style ? 'btn-style btn-style-active' : 'btn-style'
                }
              >
                {style}
              </button>
            ))}
          </div>
        </section>

        <section className="relative z-0 mb-8 overflow-hidden">
          <p className="mb-6 font-mono text-[0.55rem] tracking-[0.45em] text-white/25 uppercase">
            Placement
          </p>
          <AnatomyCanvas
            anatomy={anatomy}
            onAnatomyChange={onAnatomyChange}
            placement={placement}
            onPlacementChange={onPlacementChange}
          />
        </section>
      </div>

      <div className="sticky bottom-0 z-30 border-t border-white/[0.06] bg-black/95 px-12 py-8 backdrop-blur-sm">
        <div className="mx-auto w-full max-w-6xl">
          <button
            type="button"
            onClick={onGenerate}
            disabled={isLoading || !story.trim()}
            className="btn-generate"
          >
            {isLoading ? 'Analyzing · Extracting · Forging' : 'CREATE TATTOO SKETCH'}
          </button>

          {error && (
            <p className="mt-4 font-mono text-xs tracking-wider text-gray-500">{error}</p>
          )}
        </div>
      </div>
    </div>
  )
}
