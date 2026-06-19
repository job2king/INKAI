export const EASE_EDITORIAL = [0.76, 0, 0.24, 1] as const

export const STAGGER = 0.08

export const maskReveal = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER,
      delayChildren: 0.15,
    },
  },
}

export const maskRevealChild = {
  hidden: {
    y: '110%',
  },
  visible: {
    y: '0%',
    transition: {
      duration: 1.2,
      ease: EASE_EDITORIAL,
    },
  },
}

export const fadeScaleReveal = {
  hidden: {
    opacity: 0,
    scale: 1.05,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 1.2,
      ease: EASE_EDITORIAL,
    },
  },
}
