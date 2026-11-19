'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Clock3, Copy, Info, Loader2, UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { ApiError, apiGet, apiPost, qs, useApiData } from '@/lib/api-client'
import { A, useRoute } from '@/lib/router'
import { DAY_SHORT, formatCurrency, formatDate, formatTime12, useLanguage } from '@/lib/i18n'
import { EmptyState, Loader, MedIcon, PageHero, Stars } from '@/components/medora/ui'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { IMG } from '@/lib/images'
import type { Appointment, Bilingual, Department, Doctor, ScheduleDay } from '@/lib/types'

type Step = 1 | 2 | 3 | 4 | 5 | 'success'
type TypeValue = 'IN_PERSON' | 'VIDEO' | 'FOLLOW_UP'

interface SlotData {
  slots: string[]
  booked: string[]
  available: string[]
  message?: string
}

const STEP_LABELS: Bilingual[] = [
  { en: 'Department', bn: 'বিভাগ' },
  { en: 'Doctor', bn: 'ডাক্তার' },
  { en: 'Date & Time', bn: 'তারিখ ও সময়' },
  { en: 'Patient Details', bn: 'রোগীর তথ্য' },
  { en: 'Review', bn: 'পর্যালোচনা' },
]

const TYPE_OPTIONS: { value: TypeValue; label: Bilingual; helper: Bilingual }[] = [
  {
    value: 'IN_PERSON',
    label: { en: 'In-person visit', bn: 'সরাসরি ভিজিট' },
    helper: { en: 'Meet the doctor at the hospital', bn: 'হাসপাতালে ডাক্তারের সাথে দেখা করুন' },
  },
  {
    value: 'VIDEO',
    label: { en: 'Video consultation', bn: 'ভিডিও পরামর্শ' },
    helper: { en: 'Consult from home over a video call', bn: 'ঘরে বসে ভিডিও কলে পরামর্শ নিন' },
  },
  {
    value: 'FOLLOW_UP',
    label: { en: 'Follow-up visit', bn: 'ফলো-আপ ভিজিট' },
    helper: { en: 'Short review of a previous treatment', bn: 'পূর্ববর্তী চিকিৎসার সংক্ষিপ্ত পর্যালোচনা' },
  },
]

const GENDER_OPTIONS: { value: string; label: Bilingual }[] = [
  { value: 'MALE', label: { en: 'Male', bn: 'পুরুষ' } },
  { value: 'FEMALE', label: { en: 'Female', bn: 'মহিলা' } },
  { value: 'OTHER', label: { en: 'Other', bn: 'অন্যান্য' } },
]

const PHONE_RE = /^[+]?[\d\s-]{6,20}$/
const EMPTY_FORM = { patientName: '', phone: '', email: '', age: '', gender: '', message: '' }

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

function WizardFooter({
  onBack,
  onNext,
  nextLabel,
  nextDisabled,
  busy,
}: {
  onBack?: () => void
  onNext: () => void
  nextLabel: string
  nextDisabled?: boolean
  busy?: boolean
}) {
  const { t } = useLanguage()
  return (
    <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      {onBack ? (
        <Button type="button" variant="ghost" onClick={onBack} disabled={busy} className="self-start gap-2 sm:self-auto">
          <ArrowLeft className="h-4 w-4" />
          {t({ en: 'Back', bn: 'পিছনে' })}
        </Button>
      ) : (
        <span aria-hidden="true" className="hidden sm:block" />
      )}
      <Button type="button" onClick={onNext} disabled={nextDisabled || busy} className="gap-2 sm:min-w-[150px]">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? t({ en: 'Please wait…', bn: 'অপেক্ষা করুন…' }) : nextLabel}
        {!busy && <ArrowRight className="h-4 w-4" />}
      </Button>
    </div>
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
  error,
  onRetry,
}: {
  days: Date[]
  schedules: ScheduleDay[] | null
  date: string | null
  time: string | null
  onDateChange: (iso: string) => void
  onTimeChange: (slot: string) => void
  availability: SlotData | null
  loading: boolean
  error?: string | null
  onRetry?: () => void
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
        ) : error ? (
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span>{t({ en: 'Could not check availability.', bn: 'ফাঁকা সময় যাচাই করা যায়নি।' })}</span>
            {onRetry && (
              <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                {t({ en: 'Retry', bn: 'আবার চেষ্টা করুন' })}
              </Button>
            )}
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

function ReviewRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 py-2 last:border-b-0 sm:items-center">
      <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-medium">{value}</span>
    </div>
  )
}

export default function AppointmentView() {
  const { t, lang } = useLanguage()
  const { path } = useRoute()

  const doctorSlug = useMemo(() => {
    const q = path.split('?')[1]
    return q ? new URLSearchParams(q).get('doctor') : null
  }, [path])

  const [step, setStep] = useState<Step>(1)
  const [dept, setDept] = useState<Department | null>(null)
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [type, setType] = useState<TypeValue>('IN_PERSON')
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [terms, setTerms] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [booked, setBooked] = useState<Appointment | null>(null)

  const days = useState(() => buildDays(14))[0]

  const { data: deptsData, loading: deptsLoading, error: deptsError, refresh: refreshDepts } = useApiData<Department[]>('/api/departments')
  const { data: doctorsData, loading: doctorsLoading, error: doctorsError, refresh: refreshDoctors } = useApiData<Doctor[]>(
    dept ? `/api/doctors${qs({ departmentId: dept.id })}` : null
  )
  const {
    data: availability,
    loading: slotsLoading,
    error: availabilityError,
    refresh: refreshAvailability,
  } = useApiData<SlotData>(doctor && date ? `/api/availability${qs({ doctorId: doctor.id, date })}` : null)

  const sortedDepts = useMemo(() => [...(deptsData ?? [])].sort((a, b) => a.order - b.order), [deptsData])
  const doctors = doctorsData ?? []

  // Deep-link prefill: /appointment?doctor={slug} starts the wizard at step 3
  const prefilledSlug = useRef<string | null>(null)
  useEffect(() => {
    if (!doctorSlug || prefilledSlug.current === doctorSlug) return
    prefilledSlug.current = doctorSlug
    apiGet<Doctor>(`/api/doctors/${doctorSlug}`)
      .then((d) => {
        setDoctor(d)
        setStep(3)
      })
      .catch((e: unknown) => {
        toast.error(e instanceof Error ? e.message : t({ en: 'Doctor not found.', bn: 'ডাক্তার খুঁজে পাওয়া যায়নি।' }))
      })
  }, [doctorSlug, t])

  // Resolve the department object for a prefilled doctor once departments load
  useEffect(() => {
    if (!doctor || dept) return
    const found = (deptsData ?? []).find((d) => d.id === doctor.departmentId)
    if (found) setDept(found)
  }, [doctor, dept, deptsData])

  const cardRef = useRef<HTMLDivElement>(null)
  const firstMount = useRef(true)
  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false
      return
    }
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [step])

  const selectDept = (d: Department) => {
    setDept(d)
    if (!doctor || doctor.departmentId !== d.id) {
      setDoctor(null)
      setDate(null)
      setTime(null)
    }
  }

  const selectDoctor = (d: Doctor) => {
    if (doctor?.id === d.id) return
    setDoctor(d)
    setDate(null)
    setTime(null)
  }

  const validateForm = (): boolean => {
    const errs: Record<string, string> = {}
    if (form.patientName.trim().length < 3) {
      errs.patientName = t({ en: 'Please enter the full name (at least 3 characters).', bn: 'পূর্ণ নাম লিখুন (কমপক্ষে ৩ অক্ষর)।' })
    }
    if (!PHONE_RE.test(form.phone.trim())) {
      errs.phone = t({ en: 'Enter a valid phone number (6 to 20 digits).', bn: 'সঠিক ফোন নম্বর দিন (৬ থেকে ২০ সংখ্যা)।' })
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      errs.email = t({ en: 'Enter a valid email address.', bn: 'সঠিক ইমেইল ঠিকানা দিন।' })
    }
    if (form.age.trim()) {
      const n = Number(form.age)
      if (!Number.isFinite(n) || n < 1 || n > 120) {
        errs.age = t({ en: 'Enter an age between 1 and 120.', bn: '১ থেকে ১২০ এর মধ্যে বয়স দিন।' })
      }
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const submitBooking = async () => {
    if (!doctor || !date || !time || submitting) return
    setSubmitting(true)
    try {
      const res = await apiPost<{ appointment: Appointment; message?: string }>('/api/appointments', {
        doctorId: doctor.id,
        departmentId: dept?.id ?? doctor.departmentId,
        patientName: form.patientName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        age: form.age.trim() ? Number(form.age) : undefined,
        gender: form.gender || undefined,
        date,
        time,
        type,
        message: form.message.trim() || undefined,
      })
      setBooked(res.appointment)
      setStep('success')
      toast.success(res.message || t({ en: 'Your appointment request has been received.', bn: 'আপনার অ্যাপয়েন্টমেন্টের অনুরোধ গ্রহণ করা হয়েছে।' }))
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t({ en: 'Something went wrong. Please try again.', bn: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।' }))
      if (e instanceof ApiError && e.status === 409) refreshAvailability()
    } finally {
      setSubmitting(false)
    }
  }

  const copyReference = () => {
    const ref = booked?.reference
    if (!ref) return
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      toast.error(t({ en: 'Copy is not available in this browser.', bn: 'এই ব্রাউজারে কপি করা যায় না।' }))
      return
    }
    navigator.clipboard
      .writeText(ref)
      .then(() => toast.success(t({ en: 'Reference copied to clipboard.', bn: 'রেফারেন্স ক্লিপবোর্ডে কপি হয়েছে।' })))
      .catch(() => toast.error(t({ en: 'Could not copy the reference.', bn: 'রেফারেন্স কপি করা যায়নি।' })))
  }

  const resetAll = () => {
    setStep(1)
    setDept(null)
    setDoctor(null)
    setDate(null)
    setTime(null)
    setType('IN_PERSON')
    setForm({ ...EMPTY_FORM })
    setErrors({})
    setTerms(false)
    setBooked(null)
  }

  const stepIndex = step === 'success' ? STEP_LABELS.length : step - 1
  const doctorName = doctor ? t({ en: doctor.nameEn, bn: doctor.nameBn }) : ''
  const deptName = dept ? t({ en: dept.nameEn, bn: dept.nameBn }) : doctor?.department ? t({ en: doctor.department.nameEn, bn: doctor.department.nameBn }) : ''
  const typeLabel = TYPE_OPTIONS.find((o) => o.value === type)?.label ?? { en: type, bn: type }
  const genderLabel = GENDER_OPTIONS.find((g) => g.value === form.gender)?.label

  return (
    <div>
      <PageHero
        image={IMG.telemed}
        badge={t({ en: 'Appointments', bn: 'অ্যাপয়েন্টমেন্ট' })}
        title={t({ en: 'Book Your Appointment', bn: 'আপনার অ্যাপয়েন্টমেন্ট বুক করুন' })}
        subtitle={t({
          en: 'Choose a department, pick your doctor and reserve a slot in under two minutes.',
          bn: 'বিভাগ বেছে নিন, ডাক্তার নির্বাচন করুন এবং দুই মিনিটের মধ্যে স্লট সংরক্ষণ করুন।',
        })}
      />

      <section className="py-10 sm:py-14">
        <div className="container-x">
          <div ref={cardRef} className="scroll-mt-24">
            <Card className="mx-auto max-w-3xl card-lift">
              <CardContent className="pt-1 sm:pt-3">
                {step !== 'success' && (
                  <div className="mb-7">
                    <div className="hidden items-start sm:flex">
                      {STEP_LABELS.map((label, i) => {
                        const done = i < stepIndex
                        const current = i === stepIndex
                        return (
                          <React.Fragment key={label.en}>
                            {i > 0 && (
                              <span aria-hidden="true" className={`mt-3 h-px flex-1 ${done ? 'bg-accent' : 'bg-border'}`} />
                            )}
                            <div className="flex w-20 flex-col items-center gap-1.5">
                              {done ? (
                                <CheckCircle2 className="h-6 w-6 text-accent" aria-hidden="true" />
                              ) : (
                                <span
                                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                                    current ? 'bg-accent text-white' : 'border border-border text-muted-foreground'
                                  }`}
                                >
                                  {i + 1}
                                </span>
                              )}
                              <span
                                className={`text-center text-[11px] leading-tight ${
                                  current ? 'font-semibold text-accent' : done ? 'text-foreground/70' : 'text-muted-foreground'
                                }`}
                              >
                                {t(label)}
                              </span>
                            </div>
                          </React.Fragment>
                        )
                      })}
                    </div>
                    <div className="flex items-center justify-between sm:hidden">
                      <span className="text-sm font-semibold text-accent">
                        {t({ en: 'Step', bn: 'ধাপ' })} {Math.min(stepIndex + 1, STEP_LABELS.length)}/5
                      </span>
                      <span className="text-sm text-muted-foreground">{t(STEP_LABELS[Math.min(stepIndex, STEP_LABELS.length - 1)])}</span>
                    </div>
                  </div>
                )}

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={String(step)}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                  >
                    {step === 1 && (
                      <div>
                        <h2 className="font-display text-xl font-bold">{t({ en: 'Choose a department', bn: 'বিভাগ বেছে নিন' })}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {t({ en: 'Pick the medical specialty that fits your needs.', bn: 'আপনার প্রয়োজন অনুযায়ী বিশেষত্ব বেছে নিন।' })}
                        </p>

                        {deptsLoading ? (
                          <Loader label={t({ en: 'Loading departments…', bn: 'বিভাগ লোড হচ্ছে…' })} />
                        ) : deptsError ? (
                          <div className="mt-6">
                            <EmptyState
                              icon={<Info className="h-10 w-10" />}
                              title={t({ en: 'Could not load departments', bn: 'বিভাগ লোড করা যায়নি' })}
                              message={deptsError}
                              action={
                                <Button onClick={refreshDepts} variant="outline">
                                  {t({ en: 'Retry', bn: 'আবার চেষ্টা করুন' })}
                                </Button>
                              }
                            />
                          </div>
                        ) : sortedDepts.length === 0 ? (
                          <div className="mt-6">
                            <EmptyState
                              icon={<Info className="h-10 w-10" />}
                              title={t({ en: 'No departments available', bn: 'কোনো বিভাগ পাওয়া যায়নি' })}
                              message={t({ en: 'Please check back later.', bn: 'অনুগ্রহ করে পরে আবার দেখুন।' })}
                            />
                          </div>
                        ) : (
                          <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {sortedDepts.map((d) => {
                              const selected = dept?.id === d.id
                              return (
                                <button
                                  key={d.id}
                                  type="button"
                                  onClick={() => selectDept(d)}
                                  aria-pressed={selected}
                                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                                    selected
                                      ? 'border-accent bg-accent/5 ring-1 ring-accent'
                                      : 'border-border hover:border-accent/50 hover:bg-muted/40'
                                  }`}
                                >
                                  <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                                      selected ? 'bg-accent text-white' : 'bg-muted text-accent'
                                    }`}
                                  >
                                    <MedIcon name={d.icon} className="h-5 w-5" />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium">{t({ en: d.nameEn, bn: d.nameBn })}</span>
                                    <span className="block truncate text-xs text-muted-foreground">
                                      {d.doctorCount
                                        ? `${d.doctorCount} ${t({ en: 'specialists', bn: 'বিশেষজ্ঞ' })}`
                                        : t({ en: d.taglineEn, bn: d.taglineBn })}
                                    </span>
                                  </span>
                                  {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />}
                                </button>
                              )
                            })}
                          </div>
                        )}

                        <WizardFooter
                          onNext={() => setStep(2)}
                          nextDisabled={!dept}
                          nextLabel={t({ en: 'Next', bn: 'পরবর্তী' })}
                        />
                      </div>
                    )}

                    {step === 2 && (
                      <div>
                        <h2 className="font-display text-xl font-bold">{t({ en: 'Choose your doctor', bn: 'ডাক্তার বেছে নিন' })}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {deptName} · {t({ en: 'Select a specialist to continue.', bn: 'এগিয়ে যেতে একজন বিশেষজ্ঞ নির্বাচন করুন।' })}
                        </p>

                        {doctorsLoading ? (
                          <Loader label={t({ en: 'Loading doctors…', bn: 'ডাক্তারদের তালিকা লোড হচ্ছে…' })} />
                        ) : doctorsError ? (
                          <div className="mt-6">
                            <EmptyState
                              icon={<Info className="h-10 w-10" />}
                              title={t({ en: 'Could not load doctors', bn: 'ডাক্তারদের তথ্য লোড করা যায়নি' })}
                              message={doctorsError}
                              action={
                                <Button onClick={refreshDoctors} variant="outline">
                                  {t({ en: 'Retry', bn: 'আবার চেষ্টা করুন' })}
                                </Button>
                              }
                            />
                          </div>
                        ) : doctors.length === 0 ? (
                          <div className="mt-6">
                            <EmptyState
                              icon={<UserRound className="h-10 w-10" />}
                              title={t({ en: 'No doctors in this department', bn: 'এই বিভাগে কোনো ডাক্তার নেই' })}
                              message={t({ en: 'Please pick another department.', bn: 'অনুগ্রহ করে অন্য বিভাগ বেছে নিন।' })}
                            />
                          </div>
                        ) : (
                          <div className="mt-5 space-y-2.5">
                            {doctors.map((d) => {
                              const selected = doctor?.id === d.id
                              return (
                                <button
                                  key={d.id}
                                  type="button"
                                  onClick={() => selectDoctor(d)}
                                  aria-pressed={selected}
                                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                                    selected
                                      ? 'border-accent bg-accent/5 ring-1 ring-accent'
                                      : 'border-border hover:border-accent/50 hover:bg-muted/40'
                                  }`}
                                >
                                  <DocAvatar src={d.photo} alt={t({ en: d.nameEn, bn: d.nameBn })} />
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-semibold">{t({ en: d.nameEn, bn: d.nameBn })}</span>
                                    <span className="block truncate text-xs text-muted-foreground">
                                      {t({ en: d.specialtyEn, bn: d.specialtyBn })}
                                    </span>
                                    <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                      <Stars rating={Number(d.rating ?? 0)} />
                                      <span>{Number(d.rating ?? 0).toFixed(1)}</span>
                                    </span>
                                  </span>
                                  <span className="shrink-0 text-right">
                                    <span className="block text-[11px] uppercase tracking-wide text-muted-foreground">
                                      {t({ en: 'Fee', bn: 'ফি' })}
                                    </span>
                                    <span className="block text-sm font-semibold">{formatCurrency(Number(d.consultationFee ?? 0), lang)}</span>
                                  </span>
                                  {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />}
                                </button>
                              )
                            })}
                          </div>
                        )}

                        <WizardFooter
                          onBack={() => setStep(1)}
                          onNext={() => setStep(3)}
                          nextDisabled={!doctor}
                          nextLabel={t({ en: 'Next', bn: 'পরবর্তী' })}
                        />
                      </div>
                    )}

                    {step === 3 && (
                      <div>
                        <h2 className="font-display text-xl font-bold">{t({ en: 'Pick a date & time', bn: 'তারিখ ও সময় বেছে নিন' })}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {[doctorName, deptName].filter(Boolean).join(' · ')}
                        </p>

                        {(doctor?.schedules ?? []).some((s) => s.isAvailable) ? null : (
                          <div className="mt-4">
                            <Alert className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                              <Info className="h-4 w-4" />
                              <AlertTitle>{t({ en: 'No open clinic days', bn: 'কোনো চেম্বারের দিন নেই' })}</AlertTitle>
                              <AlertDescription>
                                {t({
                                  en: 'This doctor has no open days right now. Please go back and choose another doctor.',
                                  bn: 'এই ডাক্তারের বর্তমানে কোনো চেম্বারের দিন নেই। পিছনে গিয়ে অন্য ডাক্তার বেছে নিন।',
                                })}
                              </AlertDescription>
                            </Alert>
                          </div>
                        )}

                        <div className="mt-5">
                          <SlotPicker
                            days={days}
                            schedules={doctor?.schedules ?? null}
                            date={date}
                            time={time}
                            onDateChange={(iso) => {
                              setDate(iso)
                              setTime(null)
                            }}
                            onTimeChange={(s) => setTime(s)}
                            availability={availability}
                            loading={slotsLoading}
                            error={availabilityError}
                            onRetry={refreshAvailability}
                          />
                        </div>

                        <WizardFooter
                          onBack={() => setStep(2)}
                          onNext={() => setStep(4)}
                          nextDisabled={!doctor || !date || !time}
                          nextLabel={t({ en: 'Next', bn: 'পরবর্তী' })}
                        />
                      </div>
                    )}

                    {step === 4 && (
                      <div>
                        <h2 className="font-display text-xl font-bold">{t({ en: 'Patient details', bn: 'রোগীর তথ্য' })}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {t({ en: 'Fields marked with * are required.', bn: '* চিহ্নিত ঘরগুলো আবশ্যক।' })}
                        </p>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label htmlFor="patientName">{t({ en: 'Full name', bn: 'পূর্ণ নাম' })} *</Label>
                            <Input
                              id="patientName"
                              value={form.patientName}
                              onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                              placeholder={t({ en: 'e.g. Rahim Uddin', bn: 'যেমন: রহিম উদ্দিন' })}
                              autoComplete="name"
                            />
                            {errors.patientName && <p className="text-xs text-destructive">{errors.patientName}</p>}
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="phone">{t({ en: 'Phone number', bn: 'ফোন নম্বর' })} *</Label>
                            <Input
                              id="phone"
                              type="tel"
                              inputMode="tel"
                              value={form.phone}
                              onChange={(e) => setForm({ ...form, phone: e.target.value })}
                              placeholder="+880 1XXX-XXXXXX"
                              autoComplete="tel"
                            />
                            {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="email">{t({ en: 'Email (optional)', bn: 'ইমেইল (ঐচ্ছিক)' })}</Label>
                            <Input
                              id="email"
                              type="email"
                              value={form.email}
                              onChange={(e) => setForm({ ...form, email: e.target.value })}
                              placeholder="name@example.com"
                              autoComplete="email"
                            />
                            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="age">{t({ en: 'Age', bn: 'বয়স' })}</Label>
                            <Input
                              id="age"
                              type="number"
                              min={1}
                              max={120}
                              inputMode="numeric"
                              value={form.age}
                              onChange={(e) => setForm({ ...form, age: e.target.value })}
                              placeholder={t({ en: 'Years', bn: 'বছর' })}
                            />
                            {errors.age && <p className="text-xs text-destructive">{errors.age}</p>}
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="gender">{t({ en: 'Gender', bn: 'লিঙ্গ' })}</Label>
                            <Select value={form.gender || undefined} onValueChange={(v) => setForm({ ...form, gender: v })}>
                              <SelectTrigger id="gender" className="w-full">
                                <SelectValue placeholder={t({ en: 'Select gender', bn: 'লিঙ্গ বেছে নিন' })} />
                              </SelectTrigger>
                              <SelectContent>
                                {GENDER_OPTIONS.map((g) => (
                                  <SelectItem key={g.value} value={g.value}>
                                    {t(g.label)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-1.5 sm:col-span-2">
                            <Label>{t({ en: 'Appointment type', bn: 'অ্যাপয়েন্টমেন্টের ধরন' })}</Label>
                            <RadioGroup
                              value={type}
                              onValueChange={(v) => setType(v as TypeValue)}
                              className="grid gap-2 sm:grid-cols-3"
                            >
                              {TYPE_OPTIONS.map((o) => (
                                <Label
                                  key={o.value}
                                  htmlFor={`type-${o.value}`}
                                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 font-normal transition-colors ${
                                    type === o.value ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/50'
                                  }`}
                                >
                                  <RadioGroupItem id={`type-${o.value}`} value={o.value} className="mt-0.5" />
                                  <span>
                                    <span className="block text-sm font-medium">{t(o.label)}</span>
                                    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{t(o.helper)}</span>
                                  </span>
                                </Label>
                              ))}
                            </RadioGroup>
                          </div>

                          <div className="space-y-1.5 sm:col-span-2">
                            <Label htmlFor="message">{t({ en: 'Message (optional)', bn: 'বার্তা (ঐচ্ছিক)' })}</Label>
                            <Textarea
                              id="message"
                              rows={3}
                              maxLength={500}
                              value={form.message}
                              onChange={(e) => setForm({ ...form, message: e.target.value })}
                              placeholder={t({ en: 'Describe your symptoms or reason for the visit…', bn: 'আপনার উপসর্গ বা ভিজিটের কারণ লিখুন…' })}
                            />
                            <p className="text-right text-[11px] text-muted-foreground">{form.message.length}/500</p>
                          </div>
                        </div>

                        <WizardFooter
                          onBack={() => setStep(3)}
                          onNext={() => {
                            if (validateForm()) setStep(5)
                          }}
                          nextLabel={t({ en: 'Next', bn: 'পরবর্তী' })}
                        />
                      </div>
                    )}

                    {step === 5 && doctor && date && time && (
                      <div>
                        <h2 className="font-display text-xl font-bold">{t({ en: 'Review & confirm', bn: 'পর্যালোচনা ও নিশ্চিতকরণ' })}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {t({ en: 'Please double-check everything before confirming.', bn: 'নিশ্চিত করার আগে সবকিছু একবার দেখে নিন।' })}
                        </p>

                        <div className="mt-5 rounded-xl border p-4">
                          <div className="flex items-center gap-3">
                            <DocAvatar src={doctor.photo} alt={doctorName} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold">{doctorName}</p>
                              <p className="truncate text-sm text-muted-foreground">{t({ en: doctor.specialtyEn, bn: doctor.specialtyBn })}</p>
                            </div>
                          </div>

                          <div className="mt-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                              {t({ en: 'Appointment', bn: 'অ্যাপয়েন্টমেন্ট' })}
                            </p>
                            <div className="mt-1">
                              <ReviewRow label={t({ en: 'Department', bn: 'বিভাগ' })} value={deptName || doctor.departmentId} />
                              <ReviewRow label={t({ en: 'Date', bn: 'তারিখ' })} value={formatDate(date, lang)} />
                              <ReviewRow label={t({ en: 'Time', bn: 'সময়' })} value={formatTime12(time)} />
                              <ReviewRow label={t({ en: 'Type', bn: 'ধরন' })} value={t(typeLabel)} />
                              <ReviewRow
                                label={t({ en: 'Fee', bn: 'ফি' })}
                                value={formatCurrency(Number(doctor.consultationFee ?? 0), lang)}
                              />
                            </div>
                          </div>

                          <div className="mt-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                              {t({ en: 'Patient', bn: 'রোগী' })}
                            </p>
                            <div className="mt-1">
                              <ReviewRow label={t({ en: 'Name', bn: 'নাম' })} value={form.patientName.trim()} />
                              <ReviewRow label={t({ en: 'Phone', bn: 'ফোন' })} value={form.phone.trim()} />
                              <ReviewRow label={t({ en: 'Email', bn: 'ইমেইল' })} value={form.email.trim() || '—'} />
                              <ReviewRow label={t({ en: 'Age', bn: 'বয়স' })} value={form.age.trim() || '—'} />
                              <ReviewRow label={t({ en: 'Gender', bn: 'লিঙ্গ' })} value={genderLabel ? t(genderLabel) : '—'} />
                            </div>
                            {form.message.trim() && (
                              <div className="mt-3 rounded-lg bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
                                <span className="mb-0.5 block text-[11px] font-medium uppercase tracking-wide">{t({ en: 'Message', bn: 'বার্তা' })}</span>
                                {form.message.trim()}
                              </div>
                            )}
                          </div>
                        </div>

                        <Label
                          htmlFor="terms"
                          className="mt-5 flex cursor-pointer items-start gap-2.5 font-normal leading-relaxed"
                        >
                          <Checkbox
                            id="terms"
                            checked={terms}
                            onCheckedChange={(v) => setTerms(v === true)}
                            className="mt-0.5"
                          />
                          <span className="text-sm">
                            {t({
                              en: 'I confirm the information above is correct and I understand the appointment is finalized after hospital confirmation.',
                              bn: 'উপরের তথ্যগুলো সঠিক — এতে আমি নিশ্চিত, এবং জানি যে হাসপাতালের নিশ্চিতকরণের পর অ্যাপয়েন্টমেন্ট চূড়ান্ত হবে।',
                            })}
                          </span>
                        </Label>

                        <WizardFooter
                          onBack={() => setStep(4)}
                          onNext={submitBooking}
                          nextDisabled={!terms}
                          busy={submitting}
                          nextLabel={t({ en: 'Confirm Booking', bn: 'বুকিং নিশ্চিত করুন' })}
                        />
                      </div>
                    )}

                    {step === 'success' && booked && (
                      <div className="py-4 text-center">
                        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                          <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-emerald-500/25" />
                          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
                            <CheckCircle2 className="h-11 w-11 text-emerald-500" aria-hidden="true" />
                          </span>
                        </div>

                        <h2 className="mt-6 font-display text-2xl font-bold sm:text-3xl">
                          {t({ en: 'Appointment Booked!', bn: 'অ্যাপয়েন্টমেন্ট বুক হয়েছে!' })}
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                          {t({
                            en: 'Your request has been received. Keep the reference below to track or manage this visit.',
                            bn: 'আপনার অনুরোধ গ্রহণ করা হয়েছে। এই ভিজিট ট্র্যাক বা পরিচালনা করতে নিচের রেফারেন্সটি সংরক্ষণ করুন।',
                          })}
                        </p>
                        <p className="mt-2 text-sm font-medium text-foreground">
                          {[booked.doctorName, formatDate(booked.date, lang), formatTime12(booked.time)].filter(Boolean).join(' · ')}
                        </p>

                        <div className="mt-6 inline-flex max-w-full items-center gap-2 rounded-xl border bg-muted px-4 py-3">
                          <span className="truncate font-mono text-base font-semibold tracking-wider sm:text-lg">{booked.reference}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={copyReference}
                            aria-label={t({ en: 'Copy reference', bn: 'রেফারেন্স কপি করুন' })}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="mx-auto mt-6 grid max-w-lg gap-3 text-left">
                          <Alert>
                            <Info className="h-4 w-4 text-accent" />
                            <AlertTitle>{t({ en: 'Save this reference', bn: 'রেফারেন্স সংরক্ষণ করুন' })}</AlertTitle>
                            <AlertDescription>
                              {t({ en: 'Save this reference to track your appointment.', bn: 'অ্যাপয়েন্টমেন্ট ট্র্যাক করতে এই রেফারেন্সটি সংরক্ষণ করুন।' })}
                            </AlertDescription>
                          </Alert>
                          <Alert>
                            <Clock3 className="h-4 w-4 text-accent" />
                            <AlertTitle>{t({ en: 'Arrive early', bn: 'আগে পৌঁছান' })}</AlertTitle>
                            <AlertDescription>
                              {t({ en: 'Arrive 15 minutes early with your phone number.', bn: 'আপনার ফোন নম্বর নিয়ে ১৫ মিনিট আগে পৌঁছান।' })}
                            </AlertDescription>
                          </Alert>
                        </div>

                        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                          <Button asChild variant="outline" className="gap-2">
                            <A href="/track">
                              <CalendarDays className="h-4 w-4" />
                              {t({ en: 'Track Appointment', bn: 'অ্যাপয়েন্টমেন্ট ট্র্যাক করুন' })}
                            </A>
                          </Button>
                          <Button asChild variant="ghost" onClick={resetAll}>
                            <A href="/appointment">{t({ en: 'Book another', bn: 'আরেকটি বুক করুন' })}</A>
                          </Button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
