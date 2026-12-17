import { type ComponentProps, type ReactNode, useId } from 'react'

import { cn } from '@/lib/cn'

const controlClass =
  'w-full rounded-2xl bg-surface px-4 text-base ring-1 ring-line outline-none transition-shadow placeholder:text-muted/60 focus:ring-2 focus:ring-ink aria-invalid:ring-2 aria-invalid:ring-red-500/70'

/** Grey fields for use on white cards, as in the contact and checkout designs. */
export const onCardField = 'bg-field ring-line/60'

interface FieldShellProps {
  id: string
  label: string
  error?: string | undefined
  hint?: ReactNode
  /** Rendered on the label row, right-aligned (e.g. "Nie pamiętasz?" or a character counter). */
  aside?: ReactNode
  className?: string | undefined
  children: ReactNode
}

function FieldShell({ id, label, error, hint, aside, className, children }: FieldShellProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-muted">{hint}</p>
      )}
    </div>
  )
}

type InputFieldProps = ComponentProps<'input'> & {
  label: string
  error?: string | undefined
  hint?: ReactNode
  aside?: ReactNode
  containerClassName?: string
}

export function TextField({
  label,
  error,
  hint,
  aside,
  containerClassName,
  className,
  ...props
}: InputFieldProps) {
  const id = useId()
  return (
    <FieldShell
      id={id}
      label={label}
      error={error}
      hint={hint}
      aside={aside}
      className={containerClassName}
    >
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(controlClass, 'h-14 sm:h-12', className)}
        {...props}
      />
    </FieldShell>
  )
}

type TextAreaFieldProps = ComponentProps<'textarea'> & {
  label: string
  error?: string | undefined
  hint?: ReactNode
  aside?: ReactNode
  containerClassName?: string
}

export function TextAreaField({
  label,
  error,
  hint,
  aside,
  containerClassName,
  className,
  ...props
}: TextAreaFieldProps) {
  const id = useId()
  return (
    <FieldShell
      id={id}
      label={label}
      error={error}
      hint={hint}
      aside={aside}
      className={containerClassName}
    >
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(controlClass, 'min-h-36 resize-y py-3', className)}
        {...props}
      />
    </FieldShell>
  )
}
