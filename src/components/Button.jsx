const variants = {
  primary:
    'bg-gradient-to-b from-[#492C26] to-cocoa text-milk shadow-[0_12px_24px_-12px_rgba(59,35,30,0.6)] hover:from-[#F2557E] hover:to-[#DF3F6A] hover:shadow-[0_12px_26px_-10px_rgba(242,85,126,0.55)]',
  soft: 'bg-gradient-to-b from-[#FF8FA8] to-[#F2557E] text-white shadow-[0_10px_24px_-10px_rgba(242,85,126,0.6)] hover:brightness-105',
  outline:
    'border-2 border-cocoa text-cocoa hover:bg-cocoa hover:text-milk',
}

export default function Button({ href, variant = 'primary', type = 'button', className = '', children, ...props }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold transition-all duration-200 active:scale-[0.98] ${variants[variant]} ${className}`
  return href ? (
    <a href={href} className={cls} {...props}>{children}</a>
  ) : (
    <button type={type} className={cls} {...props}>{children}</button>
  )
}
