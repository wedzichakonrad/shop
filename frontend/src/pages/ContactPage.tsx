import { zodResolver } from '@hookform/resolvers/zod'
import {
  CONTACT_TOPIC_LABELS,
  type ContactMessageInput,
  contactMessageSchema,
} from '@lumora/shared'
import { useMutation } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextAreaField, TextField } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { useMe } from '@/features/auth/api'
import { api } from '@/lib/api'
import { cn } from '@/lib/cn'
import { applyServerErrors } from '@/lib/forms'

const CHANNELS = [
  { label: 'E-mail', value: 'hej@lumora.test', href: 'mailto:hej@lumora.test' },
  { label: 'Telefon', value: '+48 22 100 20 30', href: 'tel:+48221002030' },
  { label: 'Pracownia', value: 'ul. Spokojna 7, Warszawa' },
  { label: 'Godziny', value: 'Pon–Pt, 9:00–17:00' },
] as const

const FAQ = [
  {
    question: 'Ile trwa wysyłka?',
    answer:
      'Produkty z magazynu wysyłamy w ciągu 2 dni roboczych. Rzeczy robione na zamówienie mogą potrzebować do 3 tygodni. Zawsze piszemy to przy produkcie.',
  },
  {
    question: 'Jak mogę zwrócić produkt?',
    answer:
      'Masz 30 dni na zwrot bez podawania przyczyny. Napisz do nas, a prześlemy etykietę zwrotną.',
  },
  {
    question: 'Czy mogę anulować zamówienie?',
    answer:
      'Tak, dopóki zamówienie nie trafi do realizacji. Zrobisz to samodzielnie na stronie zamówienia w swoim koncie.',
  },
  {
    question: 'Czy robicie zamówienia dla firm?',
    answer:
      'Chętnie. Wybierz w formularzu temat „Współpraca”, a odezwiemy się z ofertą dla hoteli, kawiarni i biur.',
  },
] as const

const TOPICS = Object.entries(CONTACT_TOPIC_LABELS) as [ContactMessageInput['topic'], string][]

function ContactForm() {
  const { data: user } = useMe()
  const [formError, setFormError] = useState('')
  const send = useMutation({
    mutationFn: (input: ContactMessageInput) => api.post('/contact', input),
  })

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors },
  } = useForm<ContactMessageInput>({
    resolver: zodResolver(contactMessageSchema),
    values: { name: user?.name ?? '', email: user?.email ?? '', topic: 'product', message: '' },
    resetOptions: { keepDirtyValues: true },
  })

  const topic = useWatch({ control, name: 'topic' })
  const messageLength = useWatch({ control, name: 'message' }).length

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    try {
      await send.mutateAsync(values)
      reset()
    } catch (error) {
      setFormError(applyServerErrors(error, setError))
    }
  })

  return (
    <AnimatePresence mode="wait">
      {send.isSuccess ? (
        <motion.div
          key="sent"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center rounded-[2rem] bg-surface px-8 py-20 text-center ring-1 ring-line"
        >
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            className="grid size-20 place-items-center rounded-full bg-accent text-white"
          >
            <Icon name="check" className="size-9" />
          </motion.div>
          <h2 className="mt-6 font-display text-3xl">Wiadomość wysłana</h2>
          <p className="mt-2 text-muted">Odpowiemy najczęściej w ciągu jednego dnia roboczego.</p>
          <Button
            variant="secondary"
            className="mt-8"
            onClick={() => {
              send.reset()
            }}
          >
            Napisz kolejną
          </Button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          exit={{ opacity: 0, scale: 0.97 }}
          onSubmit={onSubmit}
          noValidate
          aria-label="Formularz kontaktowy"
          className="space-y-5 rounded-[2rem] bg-surface p-6 ring-1 ring-line sm:p-10"
        >
          <Alert>{formError}</Alert>
          <fieldset>
            <legend className="mb-3 text-sm font-medium">Temat</legend>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map(([value, label]) => (
                <label
                  key={value}
                  className={cn(
                    'relative cursor-pointer rounded-full px-4 py-2 text-sm ring-1 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent',
                    topic === value ? 'text-canvas ring-ink' : 'ring-line hover:ring-ink/30',
                  )}
                >
                  <input type="radio" value={value} className="sr-only" {...register('topic')} />
                  {topic === value && (
                    <motion.span
                      layoutId="contact-topic"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              label="Imię"
              autoComplete="name"
              error={errors.name?.message}
              {...register('name')}
            />
            <TextField
              label="E-mail"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>
          <TextAreaField
            label="Wiadomość"
            error={errors.message?.message}
            hint={<span className="tabular-nums">{messageLength} / 2000</span>}
            maxLength={2000}
            {...register('message')}
          />
          <Button type="submit" size="lg" disabled={send.isPending} className="w-full sm:w-auto">
            {send.isPending ? 'Wysyłanie…' : 'Wyślij wiadomość'}
          </Button>
        </motion.form>
      )}
    </AnimatePresence>
  )
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="border-b border-line">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value)
        }}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left font-display text-xl"
      >
        {question}
        <motion.span animate={{ rotate: open ? 45 : 0 }} className="shrink-0 text-accent">
          <Icon name="plus" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-muted">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

export function ContactPage() {
  return (
    <div className="container-page">
      <header className="py-12">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-6xl tracking-tight sm:text-8xl"
        >
          Porozmawiajmy<span className="text-accent">.</span>
        </motion.h1>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Pytanie o produkt, zamówienie albo pomysł na współpracę? Piszemy jak ludzie, nie jak boty.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
        <ContactForm />
        <aside className="space-y-3">
          {CHANNELS.map((channel, index) => (
            <Reveal key={channel.label} delay={index * 0.06}>
              <div className="rounded-3xl bg-surface p-6 ring-1 ring-line">
                <p className="text-xs tracking-widest text-muted uppercase">{channel.label}</p>
                {'href' in channel ? (
                  <a href={channel.href} className="mt-1 block text-lg hover:text-accent">
                    {channel.value}
                  </a>
                ) : (
                  <p className="mt-1 text-lg">{channel.value}</p>
                )}
              </div>
            </Reveal>
          ))}
        </aside>
      </div>

      <section className="mt-32 grid gap-10 lg:grid-cols-[1fr_2fr]">
        <Reveal>
          <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Częste pytania</h2>
        </Reveal>
        <ul className="border-t border-line">
          {FAQ.map((item) => (
            <FaqItem key={item.question} {...item} />
          ))}
        </ul>
      </section>
    </div>
  )
}
