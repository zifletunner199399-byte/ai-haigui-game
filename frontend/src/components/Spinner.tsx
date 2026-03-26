type TSpinnerProps = {
  className?: string
  label?: string
}

export default function Spinner({ className = '', label }: TSpinnerProps) {
  return (
    <span
      className={`inline-block size-4 shrink-0 rounded-full border-2 border-amber-400/20 border-t-amber-400 motion-safe:animate-spin ${className}`}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
