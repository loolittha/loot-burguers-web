'use client'
import { ArrowRight } from 'lucide-react'

interface FlowButtonProps {
  text?: string
  href?: string
  className?: string
}

export function FlowButton({ text = 'Pedí tu Burger', href, className = '' }: FlowButtonProps) {
  const shared = (
    <>
      <ArrowRight
        aria-hidden="true"
        className="absolute w-5 h-5 left-[-25%] z-[9] stroke-[color:var(--cream)] fill-none
                   group-hover:left-5
                   transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
      />

      <span
        className="relative z-[1] -translate-x-3 group-hover:translate-x-3
                   transition-all duration-[800ms] ease-out
                   font-extrabold tracking-widest text-sm"
        style={{ fontFamily: 'var(--font-montserrat)', color: 'var(--cream)' }}
      >
        {text}
      </span>

      <ArrowRight
        aria-hidden="true"
        className="absolute w-5 h-5 right-5 z-[9] stroke-[color:var(--cream)] fill-none
                   group-hover:right-[-25%] group-hover:stroke-[color:var(--cream)]
                   transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
      />
    </>
  )

  const baseClass = `group relative inline-flex items-center gap-1 overflow-hidden
    rounded-[100px] px-8 py-3.5 cursor-pointer
    border-2 border-[color:var(--brown)]
    shadow-[4px_4px_0_var(--brown)]
    hover:shadow-[6px_6px_0_var(--brown)]
    hover:rounded-[12px]
    active:scale-[0.96] active:shadow-none active:translate-x-0.5 active:translate-y-0.5
    transition-all duration-[600ms] ease-[cubic-bezier(0.23,1,0.32,1)]
    ${className}`

  if (href) {
    return (
      <a
        href={href}
        id="hero-cta-btn"
        className={baseClass}
        style={{ backgroundColor: 'var(--red)' }}
      >
        {shared}
      </a>
    )
  }

  return (
    <button
      type="button"
      className={baseClass}
      style={{ backgroundColor: 'var(--red)' }}
    >
      {shared}
    </button>
  )
}
