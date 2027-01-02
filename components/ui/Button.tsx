import { ArrowDown, ArrowRight, Plus, X } from 'lucide-react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost'
type IconName = 'arrow' | 'arrow-down' | 'plus' | 'close' | 'none'

interface BaseProps {
  variant?: Variant
  icon?: IconName
  size?: 'md' | 'sm'
  children: ReactNode
  className?: string
}

type AnchorProps = BaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
type NativeButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
export type ButtonProps = AnchorProps | NativeButtonProps

const ICONS = { arrow: ArrowRight, 'arrow-down': ArrowDown, plus: Plus, close: X } as const

const CHAMFER_OUTER =
  '[clip-path:polygon(10px_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%,0_10px)]'
const CHAMFER_INNER =
  '[clip-path:polygon(3px_0,100%_0,100%_calc(100%-3px),calc(100%-3px)_100%,0_100%,0_3px)]'

const base =
  'group/btn relative isolate inline-flex shrink-0 select-none items-center justify-center gap-3 overflow-hidden font-mono font-semibold uppercase tracking-[0.16em] transition-[transform,color,background-color,box-shadow] duration-300 ease-rx active:scale-[0.98] active:duration-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40'

const sizes = {
  md: 'h-12 px-7 text-[12px]',
  sm: 'h-10 px-5 text-[11px]',
}

const variants: Record<Variant, string> = {
  primary: cn(
    CHAMFER_OUTER,
    'bg-primary text-background hover:shadow-[0_0_40px_-10px_var(--rx-orange)]',
  ),
  secondary: cn(
    CHAMFER_OUTER,
    'bg-primary text-foreground hover:bg-orange-bright',
  ),
  ghost: 'px-0 text-foreground hover:text-primary',
}

function ButtonContent({ variant, icon, children }: { variant: Variant; icon: IconName; children: ReactNode }) {
  const Icon = icon === 'none' ? null : ICONS[icon]
  return (
    <>
      {variant === 'primary' && (
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-foreground transition-transform duration-300 ease-rx group-hover/btn:scale-y-100"
        />
      )}
      {variant === 'secondary' && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-[2px] -z-10 bg-[#050505] transition-colors duration-300 ease-rx group-hover/btn:bg-[#120b08]',
            CHAMFER_INNER,
          )}
        />
      )}
      <span
        className={cn(
          'relative transition-transform duration-300 ease-rx',
          variant === 'secondary' && 'group-hover/btn:translate-x-0.5',
        )}
      >
        {children}
      </span>
      {Icon && (
        <span aria-hidden="true" className="relative inline-flex size-4 overflow-hidden">
          <Icon
            className={cn(
              'size-4 transition-transform duration-[250ms] ease-rx',
              icon === 'arrow' && 'group-hover/btn:translate-x-1',
              icon === 'arrow-down' && 'group-hover/btn:translate-y-0.5',
              (icon === 'plus' || icon === 'close') && 'group-hover/btn:rotate-90',
              (variant === 'ghost' || variant === 'secondary') && 'text-primary',
            )}
          />
        </span>
      )}
      {variant === 'ghost' && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-1 h-px origin-left scale-x-0 bg-primary transition-transform duration-300 ease-rx group-hover/btn:scale-x-100"
        />
      )}
    </>
  )
}

export function Button(props: ButtonProps) {
  const { variant = 'primary', icon = 'arrow', size = 'md', children, className, ...rest } = props
  const classes = cn(base, sizes[size], variants[variant], className)

  if ('href' in rest && rest.href !== undefined) {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>
    return (
      <a data-cursor="button" className={classes} {...anchorProps}>
        <ButtonContent variant={variant} icon={icon}>
          {children}
        </ButtonContent>
      </a>
    )
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>
  return (
    <button type="button" data-cursor="button" className={classes} {...buttonProps}>
      <ButtonContent variant={variant} icon={icon}>
        {children}
      </ButtonContent>
    </button>
  )
}
