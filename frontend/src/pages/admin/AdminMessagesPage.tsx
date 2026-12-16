import { CONTACT_TOPIC_LABELS } from '@lumora/shared'
import { motion } from 'motion/react'

import { Skeleton } from '@/components/ui/Skeleton'
import { useAdminMessages } from '@/features/orders/api'
import { formatDateTime } from '@/lib/format'

export function AdminMessagesPage() {
  const { data: messages, isPending } = useAdminMessages()

  if (isPending) return <Skeleton className="h-40" />
  if (!messages?.length) {
    return (
      <p className="rounded-3xl border border-dashed border-line py-16 text-center text-muted">
        Skrzynka jest pusta.
      </p>
    )
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {messages.map((message, index) => (
        <motion.li
          key={message.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: Math.min(index, 10) * 0.05 }}
          className="rounded-3xl bg-surface p-6 ring-1 ring-line"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-medium">{message.name}</p>
              <a href={`mailto:${message.email}`} className="text-sm text-accent hover:underline">
                {message.email}
              </a>
            </div>
            <span className="rounded-full bg-accent-soft px-3 py-1 text-xs whitespace-nowrap">
              {CONTACT_TOPIC_LABELS[message.topic]}
            </span>
          </div>
          <p className="mt-4 whitespace-pre-line">{message.message}</p>
          <p className="mt-4 text-xs text-muted">{formatDateTime(message.createdAt)}</p>
        </motion.li>
      ))}
    </ul>
  )
}
