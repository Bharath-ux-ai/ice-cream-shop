export default function SectionHeading({ title, text, align = 'left', as: Tag = 'h2', className = '' }) {
  const a = align === 'center' ? 'mx-auto text-center' : ''
  return (
    <div className={`max-w-2xl ${a} ${className}`}>
      <Tag className="text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">{title}</Tag>
      {text && <p className="mt-5 text-lg leading-relaxed text-cocoa/80">{text}</p>}
    </div>
  )
}
