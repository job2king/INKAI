'use client'

import { motion } from 'framer-motion'
import { maskReveal, maskRevealChild } from '@/lib/motion'

interface MaskRevealProps {
  children: React.ReactNode
  className?: string
}

export function MaskReveal({ children, className = '' }: MaskRevealProps) {
  return (
    <motion.div
      className={className}
      variants={maskReveal}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  )
}

export function MaskRevealItem({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div variants={maskRevealChild}>{children}</motion.div>
    </div>
  )
}
