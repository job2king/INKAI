'use client'

import { motion, AnimatePresence, useDragControls } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { EASE_EDITORIAL } from '@/lib/motion'

interface MobileDrawerProps {
  open: boolean
  onToggle: () => void
  isLoading: boolean
  imageUrl: string | null
  artistStatement: string | null
}

function DrawerTattooDisplay({
  imageUrl,
  artistStatement,
  isLoading,
}: {
  imageUrl: string | null
  artistStatement: string | null
  isLoading: boolean
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <p className="font-serif text-lg italic text-white/45">Designing your manifestation...</p>
      </div>
    )
  }

  if (!imageUrl) return null

  return (
    <div className="flex flex-col items-center gap-6 px-6 py-8">
      <div className="tattoo-reveal-image w-full max-w-sm overflow-hidden">
        <img src={imageUrl} alt="Your generated tattoo sketch" className="h-auto w-full object-contain" />
      </div>
      {artistStatement && (
        <blockquote className="artist-statement w-full max-w-sm">
          <p className="mb-3 font-mono text-[0.5rem] tracking-[0.4em] text-[#C6A76F]/60 uppercase">
            Artist&apos;s Vision
          </p>
          <p className="font-serif text-sm leading-relaxed text-white/70 italic">{artistStatement}</p>
        </blockquote>
      )}
    </div>
  )
}

export default function MobileDrawer({
  open,
  onToggle,
  isLoading,
  imageUrl,
  artistStatement,
}: MobileDrawerProps) {
  const dragControls = useDragControls()

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        className="fixed bottom-0 left-0 right-0 z-40 flex cursor-pointer items-center justify-center gap-2 border-t border-white/[0.06] bg-black/90 py-4 backdrop-blur-xl lg:hidden"
      >
        <span className="font-mono text-[0.55rem] tracking-[0.45em] text-white/40 uppercase">
          {open ? 'Close Manifestation' : 'Open Manifestation'}
        </span>
        {open ? (
          <ChevronDown className="h-3 w-3 text-white/30" strokeWidth={1} />
        ) : (
          <ChevronUp className="h-3 w-3 text-white/30" strokeWidth={1} />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-30 bg-black/60 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onToggle}
              aria-hidden="true"
            />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-40 max-h-[78vh] overflow-hidden rounded-t-2xl border-t border-white/[0.08] bg-black lg:hidden"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
              drag="y"
              dragControls={dragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.05, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 100 || info.velocity.y > 400) onToggle()
              }}
            >
              <div
                className="flex justify-center py-3"
                onPointerDown={(e) => dragControls.start(e)}
              >
                <div className="h-[2px] w-10 bg-white/15" aria-hidden="true" />
              </div>
              <div className="max-h-[calc(78vh-2rem)] overflow-y-auto">
                <DrawerTattooDisplay
                  imageUrl={imageUrl}
                  artistStatement={artistStatement}
                  isLoading={isLoading}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
