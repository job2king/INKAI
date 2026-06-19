'use client'

interface StoryInputProps {
  value: string
  onChange: (value: string) => void
  maxLength?: number
}

export default function StoryInput({ value, onChange, maxLength = 2000 }: StoryInputProps) {
  const placeholderOpacity = Math.max(0, 1 - value.length / 80)

  return (
    <div className="relative w-full">
      <div
        className="pointer-events-none absolute inset-0 font-serif text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.15] tracking-[-0.02em] text-white/25 transition-opacity duration-700"
        style={{ opacity: value.length === 0 ? 1 : placeholderOpacity }}
        aria-hidden="true"
      >
        Whisper the genesis of your narrative...
      </div>

      <textarea
        data-cursor="interactive"
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        rows={6}
        className="relative z-10 min-h-[220px] w-full cursor-text resize-none bg-transparent font-serif text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.15] tracking-[-0.02em] text-white/90 caret-white/60 focus:outline-none lg:min-h-[280px]"
        aria-label="Story input"
      />

      <p className="mt-6 font-mono text-[0.55rem] tracking-[0.4em] text-white/20 uppercase">
        {String(value.length).padStart(4, '0')} / {maxLength}
      </p>
    </div>
  )
}
