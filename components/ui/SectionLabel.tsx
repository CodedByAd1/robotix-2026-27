import { cn } from '@/lib/utils'

interface SectionLabelProps {
  index: string
  label: string
  className?: string
}

export function SectionLabel({ index, label, className }: SectionLabelProps) {
  return (
    <p className={cn('text-meta flex items-center gap-3', className)} data-section-label>
      <span className="text-primary">{index}</span>
      <span aria-hidden="true" className="h-px w-10 origin-left bg-primary" data-label-line />
      <span className="text-meta text-silver">
        <span className="sr-only">{'/ '}</span>
        {label}
      </span>
    </p>
  )
}
