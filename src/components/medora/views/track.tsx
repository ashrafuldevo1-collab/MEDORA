'use client'

import React, { useEffect, useState } from 'react'
import {
  CalendarClock, CalendarDays, CalendarX2, Clock3, Loader2, Search, SearchX, UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { ApiError, apiGet, apiPost, qs, useApiData } from '@/lib/api-client'
import { A } from '@/lib/router'
import { DAY_SHORT, formatDate, formatTime12, useLanguage } from '@/lib/i18n'
import { EmptyState, PageHero } from '@/components/medora/ui'
import { StatusBadge } from '@/components/medora/cards'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { IMG } from '@/lib/images'
import type { Appointment, Bilingual, Doctor, ScheduleDay } from '@/lib/types'

interface SlotData {
  slots: string[]
  booked: string[]
  available: string[]
  message?: string
}

const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED', 'RESCHEDULE_REQUESTED']
const TERMINAL_STATUSES = ['CANCELLED', 'REJECTED', 'COMPLETED']

const TYPE_LABELS: Record<string, Bilingual> = {
  IN_PERSON: { en: 'In-person', bn: 'সরাসরি' },
  VIDEO: { en: 'Video', bn: 'ভিডিও' },
  FOLLOW_UP: { en: 'Follow-up', bn: 'ফলো-আপ' },
}

function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function buildDays(count: number): Date[] {
  const out: Date[] = []
  const base = new Date()
  for (let i = 0; i < count; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)
    out.push(d)
  }
  return out
}

function DocAvatar({ src, alt, className = 'h-14 w-14' }: { src?: string | null; alt: string; className?: string }) {
  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={`${className} flex shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground`}
      >
        <UserRound className="h-1/2 w-1/2" />
      </span>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`${className} shrink-0 rounded-full border border-border bg-muted object-cover`}
    />
  )
}

function SlotPicker({
  days,
  schedules,
  date,
  time,
  onDateChange,
  onTimeChange,
  availability,
  loading,
}: {
  days: Date[]
  schedules: ScheduleDay[] | null
  date: string | null
  time: string | null
  onDateChange: (iso: string) => void
  onTimeChange: (slot: string) => void
  availability: SlotData | null
  loading: boolean
}) {
  const { t, lang } = useLanguage()
  const enabledDay = (d: Date) => (schedules ? schedules.some((s) => s.day === d.getDay() && s.isAvailable) : true)

  return (
    <div className="space-y-4">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
        {days.map((d) => {
          const iso = toISODate(d)
          const selected = date === iso
          const enabled = enabledDay(d)
          return (
            <button
              key={iso}
              type="button"
              disabled={!enabled}
              aria-pressed={selected}
              onClick={() => onDateChange(iso)}
              className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border transition-colors ${
                selected
                  ? 'border-accent bg-accent text-white'
                  : enabled
                    ? 'border-border bg-card text-foreground hover:border-accent/60 hover:bg-accent/5'
                    : 'cursor-not-allowed border-border/60 bg-muted/40 text-muted-foreground/60 opacity-70'
              }`}
            >
              <span className="text-[11px] font-medium leading-none">{DAY_SHORT[lang][d.getDay()]}</span>
              <span className="mt-1 text-lg font-bold leading-none">{d.getDate()}</span>
            </button>
          )
        })}
      </div>

      <div>
        {!date ? (
          <p className="text-sm text-muted-foreground">
            {t({ en: 'Select a day above to see open slots.', bn: 'ফাঁকা সময় দেখতে উপর থেকে একটি দিন বেছে নিন।' })}
          </p>
        ) : loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden="true" />
            {t({ en: 'Checking availability…', bn: 'ফাঁকা সময় যাচাই হচ্ছে…' })}
          </div>
        ) : availability?.message === 'NO_CLINIC' ? (
          <p className="text-sm text-muted-foreground">
            {t({ en: 'The doctor is off on this day. Please choose another date.', bn: 'এই দিনে ডাক্তারের চেম্বার নেই। অনুগ্রহ করে অন্য দিন বেছে নিন।' })}
          </p>
        ) : (availability?.available ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t({ en: 'No open slots on this date. Please try another day.', bn: 'এই তারিখে কোনো ফাঁকা সময় নেই। অনুগ্রহ করে অন্য দিন চেষ্টা করুন।' })}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {(availability?.available ?? []).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={time === s}
                onClick={() => onTimeChange(s)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  time === s
                    ? 'border-accent bg-accent text-white'
                    : 'border-border bg-card text-foreground hover:border-accent hover:text-accent'
                }`}
              >
                {formatTime12(s)}
              </button>
            ))}
            {(availability?.booked ?? []).map((s) => (
              <span
                key={`booked-${s}`}
                aria-disabled="true"
                className="cursor-not-allowed select-none rounded-full border border-dashed border-border/70 px-4 py-1.5 text-sm text-muted-foreground/60 line-through opacity-70"
              >
                {formatTime12(s)}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function TrackView() {
  const { t, lang } = useLanguage()

  const [reference, setReference] = useState('')
  const [phone, setPhone] = useState('')
  const [searching, setSearching] = useState(false)
  const [appt, setAppt] = useState<Appointment | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [creds, setCreds] = useState<{ reference: string; phone: string } | null>(null)

  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelBusy, setCancelBusy] = useState(false)

  const [resOpen, setResOpen] = useState(false)
  const [resDate, setResDate] = useState<string | null>(null)
  const [resTime, setResTime] = useState<string | null>(null)
  const [resBusy, setResBusy] = useState(false)
  const [schedules, setSchedules] = useState<ScheduleDay[] | null>(null)

  const days = useState(() => buildDays(14))[0]

  const { data: resAvailability, loading: resSlotsLoading } = useApiData<SlotData>(
    resOpen && appt && resDate ? `/api/availability${qs({ doctorId: appt.doctorId, date: resDate })}` : null
  )

  const runTrack = async (ref: string, ph: string, silent = false) => {
    if (!silent) setSearching(true)
    try {
      const res = await apiPost<{ appointment: Appointment }>('/api/appointments/track', { reference: ref, phone: ph })
      setAppt(res.appointment)
      setNotFound(false)
      setCreds({ reference: ref, phone: ph })
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 404) {
        setAppt(null)
        setNotFound(true)
      } else {
        toast.error(e instanceof Error ? e.message : t({ en: 'Something went wrong. Please try again.', bn: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।' }))
      }
    } finally {
      if (!silent) setSearching(false)
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const ref = reference.trim().toUpperCase()
    const ph = phone.trim()
    if (!ref || !ph) {
      toast.error(t({
        en: 'Enter both the reference number and the phone number used at booking.',
        bn: 'রেফারেন্স নম্বর এবং বুকিংয়ে ব্যবহৃত ফোন নম্বর — দুটোই দিন।',
      }))
      return
    }
    void runTrack(ref, ph)
  }

  // Load doctor schedules when the reschedule dialog opens, to disable off days
  useEffect(() => {
    if (!resOpen || !appt) return
    setResDate(null)
    setResTime(null)
    setSchedules(null)
    apiGet<Doctor[]>(`/api/doctors${qs({ departmentId: appt.departmentId })}`)
      .then((list) => {
        const d = list.find((x) => x.id === appt.doctorId) ?? null
        setSchedules(d?.schedules ?? null)
      })
      .catch(() => setSchedules(null))
  }, [resOpen, appt])

  const submitCancel = async () => {
    if (!creds) return
    setCancelBusy(true)
    try {
      const res = await apiPost<{ message?: string }>('/api/appointments/cancel', {
        reference: creds.reference,
        phone: creds.phone,
        reason: cancelReason.trim() || undefined,
      })
      toast.success(res.message || t({ en: 'Cancellation request submitted.', bn: 'বাতিলের অনুরোধ জমা হয়েছে।' }))
      setCancelOpen(false)
      setCancelReason('')
      await runTrack(creds.reference, creds.phone, true)
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t({ en: 'Something went wrong. Please try again.', bn: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।' }))
    } finally {
      setCancelBusy(false)
    }
  }

  const submitReschedule = async () => {
    if (!creds || !resDate || !resTime) return
    setResBusy(true)
    try {
      const res = await apiPost<{ message?: string }>('/api/appointments/reschedule', {
        reference: creds.reference,
        phone: creds.phone,
        newDate: resDate,
        newTime: resTime,
      })
      toast.success(res.message || t({ en: 'Reschedule request submitted.', bn: 'সময় পরিবর্তনের অনুরোধ জমা হয়েছে।' }))
      setResOpen(false)
      setResDate(null)
      setResTime(null)
      await runTrack(creds.reference, creds.phone, true)
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t({ en: 'Something went wrong. Please try again.', bn: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।' }))
    } finally {
      setResBusy(false)
    }
  }

  const status = appt ? String(appt.status) : ''
  const typeText = appt ? t(TYPE_LABELS[String(appt.type)] ?? { en: String(appt.type), bn: String(appt.type) }) : ''

  return (
    <div>
      <PageHero
        image={IMG.trackHero}
        badge={t({ en: 'Appointment Tracking', bn: 'অ্যাপয়েন্টমেন্ট ট্র্যাকিং' })}
        title={t({ en: 'Track Your Appointment', bn: 'আপনার অ্যাপয়েন্টমেন্ট ট্র্যাক করুন' })}
        subtitle={t({
          en: 'Enter the reference number and the phone number used at booking to see live status, visit details and request changes.',
          bn: 'রেফারেন্স নম্বর ও বুকিংয়ে ব্যবহৃত ফোন নম্বর দিন — সরাসরি স্ট্যাটাস ও ভিজিটের বিবরণ দেখুন, পরিবর্তনের অনুরোধ করুন।',
        })}
      />

      <section className="py-10 sm:py-14">
        <div className="container-x">
          <Card className="mx-auto max-w-2xl">
            <CardContent>
              <h2 className="font-display text-xl font-bold">{t({ en: 'Find your appointment', bn: 'আপনার অ্যাপয়েন্টমেন্ট খুঁজুন' })}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t({ en: 'The pair of reference and phone number identifies your booking.', bn: 'রেফারেন্স ও ফোন নম্বরের জোড়া আপনার বুকিং শনাক্ত করে।' })}
              </p>
              <form onSubmit={onSubmit} className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="track-reference">{t({ en: 'Reference number', bn: 'রেফারেন্স নম্বর' })}</Label>
                  <Input
                    id="track-reference"
                    value={reference}
                    onChange={(e) => setReference(e.target.value.toUpperCase())}
                    placeholder="MDR-XXXXXXXX-XXXX"
                    className="font-mono uppercase tracking-wider"
                    autoComplete="off"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="track-phone">{t({ en: 'Phone number', bn: 'ফোন নম্বর' })}</Label>
                  <Input
                    id="track-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    autoComplete="tel"
                  />
                </div>
                <Button type="submit" disabled={searching} className="w-full gap-2">
                  {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  {searching ? t({ en: 'Searching…', bn: 'খোঁজা হচ্ছে…' }) : t({ en: 'Track Appointment', bn: 'অ্যাপয়েন্টমেন্ট ট্র্যাক করুন' })}
                </Button>
              </form>
            </CardContent>
          </Card>

          {notFound && !appt && (
            <div className="mx-auto mt-8 max-w-2xl">
              <EmptyState
                icon={<SearchX className="h-10 w-10" />}
                title={t({ en: 'No appointment found', bn: 'কোনো অ্যাপয়েন্টমেন্ট খুঁজে পাওয়া যায়নি' })}
                message={t({
                  en: 'Check the reference and phone number used at booking, then try again.',
                  bn: 'বুকিংয়ে ব্যবহৃত রেফারেন্স ও ফোন নম্বর যাচাই করে আবার চেষ্টা করুন।',
                })}
                action={
                  <Button asChild className="gap-2">
                    <A href="/appointment">
                      <CalendarDays className="h-4 w-4" />
                      {t({ en: 'Book an appointment', bn: 'অ্যাপয়েন্টমেন্ট বুক করুন' })}
                    </A>
                  </Button>
                }
              />
            </div>
          )}

          {appt && (
            <Card className="mx-auto mt-8 max-w-2xl card-lift">
              <CardContent>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StatusBadge status={status} />
                  <span className="font-mono text-sm font-semibold tracking-wider text-muted-foreground">{appt.reference}</span>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <DocAvatar src={appt.doctorPhoto} alt={appt.doctorName} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{appt.doctorName}</p>
                    <p className="truncate text-sm text-muted-foreground">{appt.departmentName}</p>
                  </div>
                </div>

                <Separator className="my-5" />

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-muted/50 px-3.5 py-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      {t({ en: 'Date', bn: 'তারিখ' })}
                    </p>
                    <p className="mt-1 text-sm font-semibold">{formatDate(appt.date, lang)}</p>
                  </div>
                  <div className="rounded-xl bg-muted/50 px-3.5 py-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      <Clock3 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      {t({ en: 'Time', bn: 'সময়' })}
                    </p>
                    <p className="mt-1 text-sm font-semibold">{formatTime12(appt.time)}</p>
                  </div>
                  <div className="rounded-xl bg-muted/50 px-3.5 py-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      <CalendarClock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      {t({ en: 'Type', bn: 'ধরন' })}
                    </p>
                    <p className="mt-1 text-sm font-semibold">{typeText}</p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{appt.patientName}</span>
                  {appt.phone ? <span> · {appt.phone}</span> : null}
                </p>

                {status === 'RESCHEDULE_REQUESTED' && appt.rescheduleDate && (
                  <div className="mt-5">
                    <Alert className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                      <CalendarClock className="h-4 w-4" />
                      <AlertTitle>{t({ en: 'Reschedule requested', bn: 'সময় পরিবর্তনের অনুরোধ রয়েছে' })}</AlertTitle>
                      <AlertDescription>
                        {t({ en: 'Requested slot:', bn: 'অনুরোধ করা স্লট:' })}{' '}
                        {formatDate(appt.rescheduleDate, lang)}
                        {appt.rescheduleTime ? ` · ${formatTime12(appt.rescheduleTime)}` : ''} —{' '}
                        {t({ en: 'your request is awaiting review.', bn: 'আপনার অনুরোধ পর্যালোচনার অপেক্ষায় রয়েছে।' })}
                      </AlertDescription>
                    </Alert>
                  </div>
                )}

                {status === 'CANCEL_REQUESTED' && (
                  <div className="mt-5">
                    <Alert className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                      <CalendarX2 className="h-4 w-4" />
                      <AlertTitle>{t({ en: 'Cancellation requested', bn: 'বাতিলের অনুরোধ রয়েছে' })}</AlertTitle>
                      <AlertDescription>
                        {appt.cancelReason || t({ en: 'Your request is awaiting review.', bn: 'আপনার অনুরোধ পর্যালোচনার অপেক্ষায় রয়েছে।' })}
                      </AlertDescription>
                    </Alert>
                  </div>
                )}

                {appt.history && appt.history.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold">{t({ en: 'Status timeline', bn: 'স্ট্যাটাস টাইমলাইন' })}</h3>
                    <ol className="mt-4 space-y-5 border-l border-border pl-5">
                      {appt.history.map((h, i) => (
                        <li key={`${h.createdAt}-${i}`} className="relative">
                          <span
                            aria-hidden="true"
                            className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-background"
                          />
                          <p className="text-sm font-semibold">{String(h.status).replace(/_/g, ' ')}</p>
                          {h.note && <p className="mt-0.5 text-sm text-muted-foreground">{h.note}</p>}
                          <p className="mt-1 text-xs text-muted-foreground/80">
                            {h.actor} · {new Date(h.createdAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {ACTIVE_STATUSES.includes(status) && (
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setCancelReason('')
                        setCancelOpen(true)
                      }}
                      className="gap-2 border-rose-500/50 text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                    >
                      <CalendarX2 className="h-4 w-4" />
                      {t({ en: 'Request Cancellation', bn: 'বাতিলের অনুরোধ' })}
                    </Button>
                    <Button variant="outline" onClick={() => setResOpen(true)} className="gap-2">
                      <CalendarClock className="h-4 w-4" />
                      {t({ en: 'Request Reschedule', bn: 'সময় পরিবর্তনের অনুরোধ' })}
                    </Button>
                  </div>
                )}

                {TERMINAL_STATUSES.includes(status) && (
                  <p className="mt-6 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                    {t({ en: 'This appointment is closed. No further actions are available.', bn: 'এই অ্যাপয়েন্টমেন্ট বন্ধ হয়ে গেছে। আর কোনো পদক্ষেপ নেওয়া যাবে না।' })}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t({ en: 'Request cancellation', bn: 'বাতিলের অনুরোধ' })}</DialogTitle>
            <DialogDescription>
              {t({
                en: 'Our front desk will review your request. The slot stays reserved until it is approved.',
                bn: 'আমাদের ফ্রন্ট ডেস্ক আপনার অনুরোধ পর্যালোচনা করবে। অনুমোদনের আগ পর্যন্ত স্লটটি সংরক্ষিত থাকবে।',
              })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">{t({ en: 'Reason (optional)', bn: 'কারণ (ঐচ্ছিক)' })}</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder={t({ en: 'Tell us why you need to cancel…', bn: 'বাতিলের কারণ লিখুন…' })}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setCancelOpen(false)} disabled={cancelBusy}>
              {t({ en: 'Keep appointment', bn: 'অ্যাপয়েন্টমেন্ট রাখুন' })}
            </Button>
            <Button variant="destructive" onClick={submitCancel} disabled={cancelBusy} className="gap-2">
              {cancelBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {cancelBusy ? t({ en: 'Submitting…', bn: 'জমা হচ্ছে…' }) : t({ en: 'Submit request', bn: 'অনুরোধ জমা দিন' })}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={resOpen}
        onOpenChange={(o) => {
          setResOpen(o)
          if (!o) {
            setResDate(null)
            setResTime(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t({ en: 'Request reschedule', bn: 'সময় পরিবর্তনের অনুরোধ' })}</DialogTitle>
            <DialogDescription>
              {t({ en: 'Current slot:', bn: 'বর্তমান স্লট:' })} {formatDate(appt?.date ?? '', lang)} · {formatTime12(appt?.time ?? '00:00')}.{' '}
              {t({ en: 'Pick a new day and time below. Your request will be reviewed by our team.', bn: 'নিচে নতুন দিন ও সময় বেছে নিন। আমাদের টিম আপনার অনুরোধ পর্যালোচনা করবে।' })}
            </DialogDescription>
          </DialogHeader>
          <SlotPicker
            days={days}
            schedules={schedules}
            date={resDate}
            time={resTime}
            onDateChange={(iso) => {
              setResDate(iso)
              setResTime(null)
            }}
            onTimeChange={(s) => setResTime(s)}
            availability={resAvailability}
            loading={resSlotsLoading}
          />
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setResOpen(false)} disabled={resBusy}>
              {t({ en: 'Close', bn: 'বন্ধ করুন' })}
            </Button>
            <Button onClick={submitReschedule} disabled={!resDate || !resTime || resBusy} className="gap-2">
              {resBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {resBusy ? t({ en: 'Submitting…', bn: 'জমা হচ্ছে…' }) : t({ en: 'Submit request', bn: 'অনুরোধ জমা দিন' })}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
