'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ForgeState from './ForgeState'
import { EASE_EDITORIAL } from '@/lib/motion'

interface ManifestationPanelProps {
  isLoading: boolean
  generatedImageUrl: string
  artistStatement?: string
  className?: string
}

function formatTimestamp(date: Date): string {
  return date.toISOString().replace('T', ' · ').slice(0, 19).concat(' UTC')
}

export default function ManifestationPanel({
  isLoading,
  generatedImageUrl,
  artistStatement = '',
  className = '',
}: ManifestationPanelProps) {
  const hasImage = Boolean(generatedImageUrl)
  const [revealedAt, setRevealedAt] = useState<Date | null>(null)

  useEffect(() => {
    if (generatedImageUrl) setRevealedAt(new Date())
    else setRevealedAt(null)
  }, [generatedImageUrl])

  return (
    <div className={`relative h-full min-h-[50vh] bg-black lg:min-h-screen ${className}`}>
      <div className="absolute inset-y-0 left-0 hidden w-px bg-white/[0.06] lg:block" aria-hidden="true" />

      <div className="flex h-full min-h-[50vh] flex-col lg:min-h-screen">
        <div className="flex items-center justify-between px-6 pt-8 lg:px-12 lg:pt-14">
          <p className="font-mono text-[0.55rem] tracking-[0.45em] text-white/25 uppercase">
            Manifestation
          </p>
          <p className="font-mono text-[0.5rem] tracking-[0.35em] text-white/15 uppercase">
            {isLoading ? 'Forging' : hasImage ? 'Revealed' : 'Dormant'}
          </p>
        </div>

        <div className="relative flex flex-1 items-center justify-center px-6 pb-10 pt-6 lg:px-12 lg:pb-16">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="forge"
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
              >
                <ForgeState />
              </motion.div>
            ) : hasImage ? (
              <motion.div
                key="reveal"
                className="flex w-full max-w-lg flex-col items-center gap-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
              >
                <motion.img
                  src={generatedImageUrl}
                  alt="Curated tattoo manifestation"
                  className="w-full object-cover"
                  style={{ boxShadow: '0 40px 120px rgba(0,0,0,0.85)' }}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.2, ease: EASE_EDITORIAL }}
                />

                {artistStatement && (
                  <motion.blockquote
                    className="artist-statement w-full"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, delay: 0.35, ease: EASE_EDITORIAL }}
                  >
                    <p className="mb-4 font-mono text-[0.5rem] tracking-[0.4em] text-[#C6A76F]/70 uppercase">
                      The Artist Speaks
                    </p>
                    <p className="font-serif text-[1.05rem] leading-[1.75] tracking-[-0.01em] text-white/75 italic">
                      {artistStatement}
                    </p>
                  </motion.blockquote>
                )}

                <div className="flex w-full items-end justify-between gap-4">
                  <p className="font-mono text-[0.5rem] tracking-[0.35em] text-white/20 uppercase">
                    {revealedAt ? formatTimestamp(revealedAt) : ''}
                  </p>
                  <p className="font-mono text-[0.5rem] tracking-[0.4em] text-white/35 uppercase">
                    Curated Atelier Piece
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                className="flex max-w-xs flex-col items-center text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, ease: EASE_EDITORIAL }}
              >
                <div
                  className="mb-10 h-[1px] w-16 bg-white/15"
                  aria-hidden="true"
                />
                <p className="font-serif text-2xl leading-snug tracking-[-0.02em] text-white/20 italic">
                  Awaiting narrative to take physical form
                </p>
                <p className="mt-6 font-mono text-[0.5rem] tracking-[0.4em] text-white/15 uppercase">
                  Pedestal Empty
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
