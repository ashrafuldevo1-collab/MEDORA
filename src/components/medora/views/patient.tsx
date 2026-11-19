'use client'

import React, { useEffect, useState } from 'react'
import {
  Bell, CalendarClock, CalendarDays, CalendarX2, Clock3, History, KeyRound, Loader2, LogOut,
  ShieldCheck, UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { apiGet, apiPost, qs, useApiData } from '@/lib/api-client'
import { A } from '@/lib/router'
import { DAY_SHORT, formatDate, formatTime12, useLanguage } from '@/lib/i18n'
import { EmptyState, Loader, PageHero } from '@/components/medora/ui'
import { StatusBadge } from '@/components/medora/cards'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { IMG } from '@/lib/images'
import type { Appointment, Bilingual, Doctor, Lang, PatientPortalData, ScheduleDay } from '@/lib/types'

interface SlotData {
  slots: string[]
  booked: string[]
  available: string[]
  message?: string
}

const UPCOMING_STATUSES = ['PENDING', 'CONFIRMED', 'RESCHEDULE_REQUESTED', 'CANCEL_REQUESTED']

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

function relTime(iso: string, lang: Lang): string {
  const ts = new Date(iso).getTime()
  if (Number.isNaN(ts)) return ''
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000))
  if (diffMin < 1) return lang === 'bn' ? 'এইমাত্র' : 'Just now'
  if (diffMin < 60) return lang === 'bn' ? `${diffMin} মিনিট আগে` : `${diffMin} min ago`
  const hrs = Math.floor(diffMin / 60)
  if (hrs < 24) return lang === 'bn' ? `${hrs} ঘণ্টা আগে` : `${hrs} hr ago`
  const dys = Math.floor(hrs / 24)
  if (dys < 30) return lang === 'bn' ? `${dys} দিন আগে` : `${dys} day${dys > 1 ? 's' : ''} ago`
  const months = Math.floor(dys / 30)
  return lang === 'bn' ? `${months} মাস আগে` : `${months} month${months > 1 ? 's' : ''} ago`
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

function AppointmentActions({ appointment, onDone }: { appointment: Appointment; onDone: () => void }) {
  const { t, lang } = useLanguage()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelBusy, setCancelBusy] = useState(false)
  const [resOpen, setResOpen] = useState(false)
  const [resDate, setResDate] = useState<string | null>(null)
  const [resTime, setResTime] = useState<string | null>(null)
  const [resBusy, setResBusy] = useState(false)
  const [schedules, setSchedules] = useState<ScheduleDay[] | null>(null)

  const days = useState(() => buildDays(14))[0]
  const creds = { reference: appointment.reference, phone: appointment.phone }

  const { data: availability, loading: slotsLoading } = useApiData<SlotData>(
    resOpen && resDate ? `/api/availability${qs({ doctorId: appointment.doctorId, date: resDate })}` : null
  )

  useEffect(() => {
    if (!resOpen) return
    setResDate(null)
    setResTime(null)
    setSchedules(null)
    apiGet<Doctor[]>(`/api/doctors${qs({ departmentId: appointment.departmentId })}`)
      .then((list) => {
        const d = list.find((x) => x.id === appointment.doctorId) ?? null
        setSchedules(d?.schedules ?? null)
      })
      .catch(() => setSchedules(null))
  }, [resOpen, appointment.departmentId, appointment.doctorId])

  const submitCancel = async () => {
    setCancelBusy(true)
    try {
      const res = await apiPost<{ message?: string }>('/api/appointments/cancel', {
        ...creds,
        reason: cancelReason.trim() || undefined,
      })
      toast.success(res.message || t({ en: 'Cancellation request submitted.', bn: 'বাতিলের অনুরোধ জমা হয়েছে।' }))
      setCancelOpen(false)
      setCancelReason('')
      onDone()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t({ en: 'Something went wrong. Please try again.', bn: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।' }))
    } finally {
      setCancelBusy(false)
    }
  }

  const submitReschedule = async () => {
    if (!resDate || !resTime) return
    setResBusy(true)
    try {
      const res = await apiPost<{ message?: string }>('/api/appointments/reschedule', {
        ...creds,
        newDate: resDate,
        newTime: resTime,
      })
      toast.success(res.message || t({ en: 'Reschedule request submitted.', bn: 'সময় পরিবর্তনের অনুরোধ জমা হয়েছে।' }))
      setResOpen(false)
      setResDate(null)
      setResTime(null)
      onDone()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t({ en: 'Something went wrong. Please try again.', bn: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।' }))
    } finally {
      setResBusy(false)
    }
  }

  const showCancel = String(appointment.status) !== 'CANCEL_REQUESTED'
  const showReschedule = String(appointment.status) !== 'RESCHEDULE_REQUESTED'

  return (
    <>
      <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
        {showCancel && (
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
        )}
        {showReschedule && (
          <Button variant="outline" onClick={() => setResOpen(true)} className="gap-2">
            <CalendarClock className="h-4 w-4" />
            {t({ en: 'Request Reschedule', bn: 'সময় পরিবর্তন' })}
          </Button>
        )}
      </div>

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
            <Label htmlFor="portal-cancel-reason">{t({ en: 'Reason (optional)', bn: 'কারণ (ঐচ্ছিক)' })}</Label>
            <Textarea
              id="portal-cancel-reason"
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
              {t({ en: 'Current slot:', bn: 'বর্তমান স্লট:' })} {formatDate(appointment.date, lang)} ·{' '}
              {formatTime12(appointment.time)}.{' '}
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
            availability={availability}
            loading={slotsLoading}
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
    </>
  )
}

export default function PatientView() {
  const { t, lang } = useLanguage()
  const [status, setStatus] = useState<'checking' | 'out' | 'in'>('checking')
  const [data, setData] = useState<PatientPortalData | null>(null)
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  const [phone, setPhone] = useState('')
  const [reference, setReference] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    let alive = true
    apiGet<PatientPortalData>('/api/patient/me')
      .then((d) => {
        if (!alive) return
        setData(d)
        setStatus('in')
      })
      .catch(() => {
        if (alive) setStatus('out')
      })
    return () => {
      alive = false
    }
  }, [])

  const refreshData = async (): Promise<boolean> => {
    try {
      const d = await apiGet<PatientPortalData>('/api/patient/me')
      setData(d)
      setStatus('in')
      return true
    } catch {
      setStatus('out')
      return false
    }
  }

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault()
    const ph = phone.trim()
    const ref = reference.trim().toUpperCase()
    if (!ph || !ref) {
      toast.error(t({ en: 'Enter both the phone number and the appointment reference.', bn: 'ফোন নম্বর ও অ্যাপয়েন্টমেন্ট রেফারেন্স — দুটোই দিন।' }))
      return
    }
    setSigningIn(true)
    try {
      await apiPost<{ patient: { name: string; phone: string } }>('/api/patient/login', { phone: ph, reference: ref })
      const ok = await refreshData()
      if (ok) {
        setPhone('')
        setReference('')
        toast.success(t({ en: 'Signed in successfully.', bn: 'সফলভাবে সাইন ইন হয়েছে।' }))
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : t({ en: 'Sign in failed. Please try again.', bn: 'সাইন ইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।' }))
    } finally {
      setSigningIn(false)
    }
  }

  const signOut = async () => {
    setSigningOut(true)
    try {
      await apiPost('/api/patient/logout')
    } catch {}
    setData(null)
    setStatus('out')
    setSigningOut(false)
    toast.success(t({ en: 'Signed out.', bn: 'সাইন আউট হয়েছে।' }))
  }

  const appointments = data?.appointments ?? []
  const isUpcoming = (a: Appointment) => a.date >= today && UPCOMING_STATUSES.includes(String(a.status))
  const upcoming = appointments
    .filter(isUpcoming)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
  const history = appointments
    .filter((a) => !isUpcoming(a))
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
  const notifications = [...(data?.notifications ?? [])].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  const unread = notifications.filter((n) => !n.isRead).length

  const initials =
    (data?.patient.name ?? '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'M'

  return (
    <div>
      <PageHero
        image={IMG.patientHero}
        badge={t({ en: 'Patient Portal', bn: 'পেশেন্ট পোর্টাল' })}
        title={t({ en: 'Patient Portal', bn: 'পেশেন্ট পোর্টাল' })}
        subtitle={t({
          en: 'Your appointments, notifications and profile — all in one place.',
          bn: 'আপনার অ্যাপয়েন্টমেন্ট, বিজ্ঞপ্তি ও প্রোফাইল — সব এক জায়গায়।',
        })}
      />

      <section className="py-10 sm:py-14">
        <div className="container-x">
          {status === 'checking' ? (
            <Loader label={t({ en: 'Checking your session…', bn: 'আপনার সেশন যাচাই হচ্ছে…' })} />
          ) : status === 'out' ? (
            <div className="mx-auto max-w-md space-y-5">
              <Card>
                <CardContent>
                  <div className="text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <KeyRound className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h2 className="mt-4 font-display text-2xl font-bold">{t({ en: 'Patient Portal', bn: 'পেশেন্ট পোর্টাল' })}</h2>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                      {t({
                        en: 'Sign in with the phone number and appointment reference you received at booking. No password needed.',
                        bn: 'বুকিংয়ের সময় পাওয়া ফোন নম্বর ও অ্যাপয়েন্টমেন্ট রেফারেন্স দিয়ে সাইন ইন করুন। পাসওয়ার্ডের প্রয়োজন নেই।',
                      })}
                    </p>
                  </div>

                  <form onSubmit={signIn} className="mt-6 space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="portal-phone">{t({ en: 'Phone number', bn: 'ফোন নম্বর' })}</Label>
                      <Input
                        id="portal-phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+880 1XXX-XXXXXX"
                        autoComplete="tel"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="portal-reference">{t({ en: 'Appointment reference', bn: 'অ্যাপয়েন্টমেন্ট রেফারেন্স' })}</Label>
                      <Input
                        id="portal-reference"
                        value={reference}
                        onChange={(e) => setReference(e.target.value.toUpperCase())}
                        placeholder="MDR-XXXXXXXX-XXXX"
                        className="font-mono uppercase tracking-wider"
                        autoComplete="off"
                      />
                    </div>
                    <Button type="submit" disabled={signingIn} className="w-full gap-2">
                      {signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
                      {signingIn ? t({ en: 'Signing in…', bn: 'সাইন ইন হচ্ছে…' }) : t({ en: 'Sign In', bn: 'সাইন ইন' })}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="bg-muted/40">
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <p className="flex-1 text-sm text-muted-foreground">
                    {t({
                      en: 'Find your reference in the booking confirmation (format MDR-XXXXXXXX-XXXX).',
                      bn: 'বুকিং কনফার্মেশনে আপনার রেফারেন্সটি পাবেন (ফরম্যাট MDR-XXXXXXXX-XXXX)।',
                    })}
                  </p>
                  <Button asChild variant="outline" className="shrink-0 gap-2">
                    <A href="/appointment">
                      <CalendarDays className="h-4 w-4" />
                      {t({ en: 'Book an appointment first', bn: 'প্রথমে অ্যাপয়েন্টমেন্ট বুক করুন' })}
                    </A>
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : data ? (
            <div className="mx-auto max-w-4xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-bold sm:text-3xl">
                    {t({ en: 'Welcome,', bn: 'স্বাগতম,' })} {data.patient.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t({ en: 'Manage your appointments and stay updated.', bn: 'আপনার অ্যাপয়েন্টমেন্ট পরিচালনা করুন ও আপডেট থাকুন।' })}
                  </p>
                </div>
                <Button variant="outline" onClick={signOut} disabled={signingOut} className="shrink-0 gap-2">
                  {signingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                  {t({ en: 'Sign Out', bn: 'সাইন আউট' })}
                </Button>
              </div>

              <Tabs defaultValue="upcoming" className="mt-6">
                <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4">
                  <TabsTrigger value="upcoming" className="gap-1.5 py-2">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    {t({ en: 'Upcoming', bn: 'আসন্ন' })}
                  </TabsTrigger>
                  <TabsTrigger value="history" className="gap-1.5 py-2">
                    <History className="h-4 w-4" aria-hidden="true" />
                    {t({ en: 'History', bn: 'ইতিহাস' })}
                  </TabsTrigger>
                  <TabsTrigger value="notifications" className="gap-1.5 py-2">
                    <Bell className="h-4 w-4" aria-hidden="true" />
                    {t({ en: 'Notifications', bn: 'বিজ্ঞপ্তি' })}
                    {unread > 0 && (
                      <span className="rounded-full bg-accent px-1.5 text-[10px] font-semibold leading-5 text-white">{unread}</span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="profile" className="gap-1.5 py-2">
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                    {t({ en: 'Profile', bn: 'প্রোফাইল' })}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upcoming" className="mt-4 space-y-4">
                  {upcoming.length === 0 ? (
                    <EmptyState
                      icon={<CalendarDays className="h-10 w-10" />}
                      title={t({ en: 'No upcoming appointments', bn: 'কোনো আসন্ন অ্যাপয়েন্টমেন্ট নেই' })}
                      message={t({ en: 'Your booked visits will appear here.', bn: 'বুক করা ভিজিটগুলো এখানে দেখা যাবে।' })}
                      action={
                        <Button asChild className="gap-2">
                          <A href="/appointment">
                            <CalendarDays className="h-4 w-4" />
                            {t({ en: 'Book an appointment', bn: 'অ্যাপয়েন্টমেন্ট বুক করুন' })}
                          </A>
                        </Button>
                      }
                    />
                  ) : (
                    upcoming.map((a) => (
                      <Card key={a.id}>
                        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
                          <DocAvatar src={a.doctorPhoto} alt={a.doctorName} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate font-semibold">{a.doctorName}</p>
                              <StatusBadge status={String(a.status)} />
                            </div>
                            <p className="mt-0.5 truncate text-sm text-muted-foreground">
                              {a.departmentName} · <span className="font-mono text-xs">{a.reference}</span>
                            </p>
                            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                {formatDate(a.date, lang)}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock3 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                {formatTime12(a.time)}
                              </span>
                              <span>{t(TYPE_LABELS[String(a.type)] ?? { en: String(a.type), bn: String(a.type) })}</span>
                            </p>
                            {String(a.status) === 'RESCHEDULE_REQUESTED' && a.rescheduleDate && (
                              <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                                {t({ en: 'Requested slot', bn: 'অনুরোধ করা স্লট' })}: {formatDate(a.rescheduleDate, lang)}
                                {a.rescheduleTime ? ` · ${formatTime12(a.rescheduleTime)}` : ''}
                              </p>
                            )}
                          </div>
                          <AppointmentActions appointment={a} onDone={() => void refreshData()} />
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="history" className="mt-4 space-y-4">
                  {history.length === 0 ? (
                    <EmptyState
                      icon={<History className="h-10 w-10" />}
                      title={t({ en: 'No past appointments', bn: 'কোনো পুরোনো অ্যাপয়েন্টমেন্ট নেই' })}
                      message={t({ en: 'Completed and cancelled visits are listed here.', bn: 'সম্পন্ন ও বাতিল ভিজিটগুলো এখানে দেখা যাবে।' })}
                    />
                  ) : (
                    history.map((a) => (
                      <Card key={a.id} className="bg-muted/30">
                        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
                          <DocAvatar src={a.doctorPhoto} alt={a.doctorName} className="h-11 w-11" />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate font-semibold">{a.doctorName}</p>
                              <StatusBadge status={String(a.status)} />
                            </div>
                            <p className="mt-0.5 truncate text-sm text-muted-foreground">
                              {a.departmentName} · <span className="font-mono text-xs">{a.reference}</span>
                            </p>
                            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                {formatDate(a.date, lang)}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock3 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                {formatTime12(a.time)}
                              </span>
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="notifications" className="mt-4 space-y-3">
                  {notifications.length === 0 ? (
                    <EmptyState
                      icon={<Bell className="h-10 w-10" />}
                      title={t({ en: 'No notifications yet', bn: 'এখনো কোনো বিজ্ঞপ্তি নেই' })}
                      message={t({ en: 'Updates about your appointments will appear here.', bn: 'অ্যাপয়েন্টমেন্ট সংক্রান্ত আপডেট এখানে দেখা যাবে।' })}
                    />
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl border p-4 ${n.isRead ? 'bg-card' : 'border-l-4 border-l-accent bg-accent/5'}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold">{t({ en: n.titleEn, bn: n.titleBn })}</p>
                          <span className="whitespace-nowrap text-xs text-muted-foreground">{relTime(n.createdAt, lang)}</span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{t({ en: n.bodyEn, bn: n.bodyBn })}</p>
                      </div>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="profile" className="mt-4">
                  <Card className="max-w-xl">
                    <CardContent>
                      <div className="flex items-center gap-4">
                        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-semibold text-white">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-xl font-bold">{data.patient.name}</p>
                          <p className="truncate text-sm text-muted-foreground">{data.patient.phone}</p>
                        </div>
                      </div>

                      <Separator className="my-5" />

                      <dl className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {t({ en: 'Email', bn: 'ইমেইল' })}
                          </dt>
                          <dd className="mt-0.5 truncate text-sm font-medium">{data.patient.email || '—'}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {t({ en: 'Phone', bn: 'ফোন' })}
                          </dt>
                          <dd className="mt-0.5 text-sm font-medium">{data.patient.phone}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {t({ en: 'Member since', bn: 'সদস্য হয়েছেন' })}
                          </dt>
                          <dd className="mt-0.5 text-sm font-medium">{formatDate(String(data.patient.createdAt), lang)}</dd>
                        </div>
                      </dl>

                      <p className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                        {t({
                          en: 'MEDORA stores only the minimal information needed to manage your appointments.',
                          bn: 'MEDORA আপনার অ্যাপয়েন্টমেন্ট পরিচালনায় প্রয়োজনীয় ন্যূনতম তথ্যই সংরক্ষণ করে।',
                        })}
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}
