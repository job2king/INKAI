import type { AnatomyType } from '@/constants'

interface AnatomyToggleProps {
  anatomy: AnatomyType
  onChange: (anatomy: AnatomyType) => void
}

const OPTIONS: AnatomyType[] = ['female', 'male']

export default function AnatomyToggle({ anatomy, onChange }: AnatomyToggleProps) {
  return (
    <div className="absolute top-3 right-3 z-20 flex items-center gap-5">
      {OPTIONS.map((option) => {
        const isActive = anatomy === option
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`cursor-pointer bg-transparent font-mono text-[0.55rem] uppercase tracking-[0.35em] transition-all duration-500 ease-in-out ${
              isActive
                ? 'text-white underline decoration-[#C6A76F] decoration-1 underline-offset-[6px]'
                : 'text-gray-500 hover:text-white/70'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
