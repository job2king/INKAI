'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { EASE_EDITORIAL } from '@/lib/motion'

function randomCoord() {
  return `${(Math.random() * 180 - 90).toFixed(4)}°`
}

export default function ForgeState() {
  const [coords, setCoords] = useState({ x: '0.0000°', y: '0.0000°', z: '0.0000°' })

  useEffect(() => {
    const interval = setInterval(() => {
      setCoords({
        x: randomCoord(),
        y: randomCoord(),
        z: randomCoord(),
      })
    }, 85)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative h-full w-full overflow-hidden">
      <motion.div
        className="absolute inset-[-20%]"
        animate={{
          rotate: [0, 8, -6, 0],
          scale: [1, 1.08, 1.04, 1],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div
          className="absolute inset-0 opacity-80"
          style={{
            background: `
              radial-gradient(ellipse 55% 45% at 30% 40%, rgba(120,120,120,0.35) 0%, transparent 60%),
              radial-gradient(ellipse 50% 40% at 70% 60%, rgba(200,200,200,0.12) 0%, transparent 55%),
              radial-gradient(ellipse 60% 50% at 50% 50%, rgba(40,40,40,0.9) 0%, transparent 70%)
            `,
            filter: 'blur(40px)',
          }}
        />
        <motion.div
          className="absolute inset-0"
          animate={{ x: [0, 30, -20, 0], y: [0, -25, 15, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background:
              'radial-gradient(circle at 60% 30%, rgba(180,180,180,0.18) 0%, transparent 45%)',
            filter: 'blur(60px)',
          }}
        />
        <motion.div
          className="absolute inset-0"
          animate={{ x: [0, -40, 25, 0], y: [0, 20, -30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          style={{
            background:
              'radial-gradient(circle at 35% 65%, rgba(90,90,90,0.45) 0%, transparent 50%)',
            filter: 'blur(50px)',
          }}
        />
      </motion.div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <p className="font-mono text-[0.55rem] tracking-[0.5em] text-white/30 uppercase">
          The Forge
        </p>
        <motion.div
          className="font-mono text-[0.5rem] tracking-[0.25em] text-white/20 tabular-nums"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: EASE_EDITORIAL }}
        >
          <p>X {coords.x}</p>
          <p>Y {coords.y}</p>
          <p>Z {coords.z}</p>
        </motion.div>
      </div>
    </div>
  )
}
