'use client'

import { useState } from 'react'
import NoiseOverlay from '@/components/NoiseOverlay'
import MagneticCursor from '@/components/MagneticCursor'
import CanvasPanel from '@/components/CanvasPanel'
import MobileDrawer from '@/components/MobileDrawer'
import type { GenerateResponse } from '@/app/api/generate/route'
import type { AnatomyType, TattooStyle, BodyPlacement } from '@/constants'

interface GeneratedTattooDisplayProps {
  imageUrl: string | null
  artistStatement: string | null
  isLoading: boolean
  className?: string
}

function GeneratedTattooDisplay({
  imageUrl,
  artistStatement,
  isLoading,
  className = '',
}: GeneratedTattooDisplayProps) {
  if (isLoading) {
    return (
      <div
        className={`flex min-h-[40vh] flex-col items-center justify-center gap-6 px-6 py-16 text-center lg:min-h-[50vh] ${className}`}
      >
        <div className="h-px w-16 bg-[#C6A76F]/30" aria-hidden="true" />
        <p className="font-serif text-xl italic tracking-[-0.02em] text-white/45">
          Designing your manifestation...
        </p>
        <p className="font-mono text-[0.5rem] tracking-[0.4em] text-white/20 uppercase">
          Channeling your story into ink
        </p>
      </div>
    )
  }

  if (!imageUrl) {
    return (
      <div
        className={`flex min-h-[40vh] flex-col items-center justify-center px-6 py-16 text-center lg:min-h-[50vh] ${className}`}
      >
        <div className="mb-10 h-px w-16 bg-white/15" aria-hidden="true" />
        <p className="max-w-xs font-serif text-2xl leading-snug tracking-[-0.02em] text-white/20 italic">
          Awaiting narrative to take physical form
        </p>
        <p className="mt-6 font-mono text-[0.5rem] tracking-[0.4em] text-white/15 uppercase">
          Pedestal Empty
        </p>
      </div>
    )
  }

  return (
    <div className={`flex w-full max-w-lg flex-col items-center gap-8 px-6 py-10 lg:px-0 ${className}`}>
      <div className="tattoo-reveal-image w-full overflow-hidden">
        <img
          src={imageUrl}
          alt="Your generated tattoo sketch"
          className="h-auto w-full object-contain"
        />
      </div>

      {artistStatement && (
        <blockquote className="artist-statement w-full">
          <p className="mb-3 font-mono text-[0.5rem] tracking-[0.4em] text-[#C6A76F]/60 uppercase">
            Artist&apos;s Vision
          </p>
          <p className="font-serif text-[1.05rem] leading-[1.75] tracking-[-0.01em] text-white/70 italic">
            {artistStatement}
          </p>
        </blockquote>
      )}
    </div>
  )
}

function resolveImageUrl(data: GenerateResponse | { image_url?: string }): string | null {
  if ('imageUrl' in data && data.imageUrl) return data.imageUrl
  if ('image_url' in data && data.image_url) return data.image_url
  return null
}

export default function HomePage() {
  const [story, setStory] = useState('')
  const [selectedStyle, setSelectedStyle] = useState<TattooStyle>('Micro-Realism')
  const [anatomy, setAnatomy] = useState<AnatomyType>('female')
  const [placement, setPlacement] = useState<BodyPlacement>('Forearm')
  const [isLoading, setIsLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [artistStatement, setArtistStatement] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleGenerate = async () => {
    if (!story.trim() || isLoading) return

    setIsLoading(true)
    setImageUrl(null)
    setArtistStatement(null)
    setError('')
    setDrawerOpen(true)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story,
          style: selectedStyle,
          placement,
          anatomy,
        }),
      })

      const data = (await response.json().catch(() => null)) as
        | GenerateResponse
        | { error?: string; image_url?: string }
        | null

      if (!response.ok) {
        throw new Error(data && 'error' in data && data.error ? data.error : `Request failed (${response.status})`)
      }

      if (!data) {
        throw new Error('Invalid response from server.')
      }

      const resolvedImageUrl = resolveImageUrl(data)

      if (!resolvedImageUrl) {
        throw new Error('No image URL returned from server.')
      }

      setImageUrl(resolvedImageUrl)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate tattoo.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <NoiseOverlay />
      <MagneticCursor />

      <div className="relative min-h-screen bg-black">
        {/* Desktop: split-screen editorial */}
        <div className="hidden lg:flex min-h-screen">
          <aside className="fixed inset-y-0 left-0 z-20 w-[50vw] overflow-y-auto bg-black">
            <CanvasPanel
              story={story}
              onStoryChange={setStory}
              selectedStyle={selectedStyle}
              onStyleChange={setSelectedStyle}
              anatomy={anatomy}
              onAnatomyChange={setAnatomy}
              placement={placement}
              onPlacementChange={setPlacement}
              onGenerate={handleGenerate}
              isLoading={isLoading}
              error={error}
            />
          </aside>

          <main className="ml-[50vw] flex min-h-screen w-[50vw] flex-col bg-black">
            <div className="absolute inset-y-0 left-0 w-px bg-white/[0.06]" aria-hidden="true" />

            <div className="flex items-center justify-between px-12 pt-14">
              <p className="font-mono text-[0.55rem] tracking-[0.45em] text-white/25 uppercase">
                Manifestation
              </p>
              <p className="font-mono text-[0.5rem] tracking-[0.35em] text-white/15 uppercase">
                {isLoading ? 'Forging' : imageUrl ? 'Revealed' : 'Dormant'}
              </p>
            </div>

            <div className="flex flex-1 items-center justify-center pb-16">
              <GeneratedTattooDisplay
                imageUrl={imageUrl}
                artistStatement={artistStatement}
                isLoading={isLoading}
              />
            </div>
          </main>
        </div>

        {/* Mobile: canvas + inline result + bottom-sheet */}
        <div className="relative z-10 lg:hidden">
          <CanvasPanel
            story={story}
            onStoryChange={setStory}
            selectedStyle={selectedStyle}
            onStyleChange={setSelectedStyle}
            anatomy={anatomy}
            onAnatomyChange={setAnatomy}
            placement={placement}
            onPlacementChange={setPlacement}
            onGenerate={handleGenerate}
            isLoading={isLoading}
            error={error}
          />

          {(isLoading || imageUrl) && (
            <section className="border-t border-white/[0.06] bg-black">
              <GeneratedTattooDisplay
                imageUrl={imageUrl}
                artistStatement={artistStatement}
                isLoading={isLoading}
              />
            </section>
          )}

          <div className="h-20" aria-hidden="true" />

          <MobileDrawer
            open={drawerOpen}
            onToggle={() => setDrawerOpen((prev) => !prev)}
            isLoading={isLoading}
            imageUrl={imageUrl}
            artistStatement={artistStatement}
          />
        </div>
      </div>
    </>
  )
}
