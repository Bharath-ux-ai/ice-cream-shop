const variants = {
  primary: 'bg-cocoa text-milk hover:bg-[#35241F]',
  soft: 'bg-strawberry text-cocoa hover:bg-[#f3b6c0]',
  outline: 'border-2 border-cocoa text-cocoa hover:bg-cocoa hover:text-milk',
}

export default function Button({ href, variant = 'primary', type = 'button', className = '', children, ...props }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold transition-colors duration-200 ${variants[variant]} ${className}`
  return href ? (
    <a href={href} className={cls} {...props}>{children}</a>
  ) : (
    <button type={type} className={cls} {...props}>{children}</button>
  )
}
