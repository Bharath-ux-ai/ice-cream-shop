import { ArrowLeft } from 'lucide-react'

export default function PageHero({
  eyebrow,
  title,
  description,
  tint = 'from-[#FFF1DE] via-[#FFF9F4] to-[#FFE5EC]',
  onNavigate,
  actions,
  visual,
}) {
  return (
    <section className={`relative overflow-hidden bg-gradient-to-br ${tint} pb-16 pt-32 sm:pb-20 sm:pt-36`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-16 h-64 w-64 rounded-full bg-strawberry/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 bottom-0 h-60 w-60 rounded-full bg-pistachio/25 blur-3xl"
      />

      <div className="container-x relative z-10">
        <a
          href="/"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault()
              onNavigate('/')
            }
          }}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-cocoa/60 transition-colors hover:text-cocoa"
        >
          <ArrowLeft size={14} /> Back to Creamery Home
        </a>

        <div className={visual ? 'grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]' : 'max-w-3xl'}>
          <div>
            {eyebrow && <span className="eyebrow-pill mb-5">{eyebrow}</span>}
            <h1 className="text-4xl font-black leading-[0.98] tracking-tight text-cocoa sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            {description && (
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-cocoa/80">
                {description}
              </p>
            )}
            {actions && <div className="mt-8 flex flex-wrap items-center gap-3.5">{actions}</div>}
          </div>

          {visual && <div className="flex justify-center lg:justify-end">{visual}</div>}
        </div>
      </div>
    </section>
  )
}
