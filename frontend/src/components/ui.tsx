import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
}

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-petroleum text-white hover:bg-ink',
    secondary: 'bg-sand text-petroleum hover:bg-sand/70',
    ghost: 'bg-transparent text-petroleum hover:bg-sand/50',
  }

  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

export function Card({
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`surface-card ${className}`}
      {...props}
    />
  )
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-sand px-3 py-1 text-xs font-semibold text-petroleum">
      {children}
    </span>
  )
}

export function SectionHeading({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <header className="space-y-2">
      <h2 className="section-title">{title}</h2>
      {subtitle && (
        <p className="text-sm leading-relaxed text-muted">
          {subtitle}
        </p>
      )}
    </header>
  )
}

export function EmptyState({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <Card className="p-8 text-center">
      <h3 className="font-semibold text-petroleum">{title}</h3>
      <p className="mt-2 text-sm text-muted">{description}</p>
    </Card>
  )
}
