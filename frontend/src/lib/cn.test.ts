import { describe, expect, it } from 'vitest'

import { cn } from './cn'

describe('cn', () => {
  it('lets later theme classes override earlier ones', () => {
    expect(cn('bg-surface ring-line', 'bg-field ring-line/60')).toBe('bg-field ring-line/60')
    expect(cn('size-14', undefined, 'size-10')).toBe('size-10')
  })

  it('keeps custom utilities untouched', () => {
    expect(cn('label-mono text-muted', 'headline')).toBe('label-mono text-muted headline')
  })
})
