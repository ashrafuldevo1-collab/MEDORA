'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  MapPin, Phone, Siren, Mail, Clock3, Facebook, Instagram, Twitter, Youtube, Linkedin,
  Send, CheckCircle2, Loader2, ArrowRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { A } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'
import { useApiData, apiPost, ApiError } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import { PageHero, SectionHeading, MedIcon } from '@/components/medora/ui'
import type { SiteSettings, Department, Bilingual } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const SOCIALS = [
  { key: 'socialFacebook', icon: Facebook, label: 'Facebook' },
  { key: 'socialInstagram', icon: Instagram, label: 'Instagram' },
  { key: 'socialTwitter', icon: Twitter, label: 'Twitter / X' },
  { key: 'socialYoutube', icon: Youtube, label: 'YouTube' },
  { key: 'socialLinkedin', icon: Linkedin, label: 'LinkedIn' },
] as const

type FormState = { name: string; phone: string; email: string; subject: string; message: string }
type FormErrors = Partial<Record<keyof FormState, string>>

const EMPTY_FORM: FormState = { name: '', phone: '', email: '', subject: '', message: '' }

const bi = (en?: string, bn?: string): Bilingual => ({ en: en || '', bn: bn || '' })

export default function ContactView() {
  const { t } = useLanguage()
  const { data: settings } = useApiData<SiteSettings>('/api/settings')
  const { data: departments } = useApiData<Department[]>('/api/departments')

  const [form, setForm] = React.useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [successMsg, setSuccessMsg] = React.useState('')

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: undefined }))
    setSuccessMsg('')
  }

  const validate = (): FormErrors => {
    const er: FormErrors = {}
    if (form.name.trim().length < 2) er.name = t({ en: 'Please enter your name (at least 2 characters).', bn: 'অনুগ্রহ করে আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।' })
    if (form.message.trim().length < 10) er.message = t({ en: 'Please write your message (at least 10 characters).', bn: 'অনুগ্রহ করে আপনার বার্তা লিখুন (কমপক্ষে ১০ অক্ষর)।' })
    if (!form.email.trim() && !form.phone.trim()) {
      er.phone = t({ en: 'Provide an email or phone so we can reply.', bn: 'উত্তর দিতে পারার জন্য ইমেইল বা ফোন নম্বর দিন।' })
      er.email = ' '
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      er.email = t({ en: 'Invalid email address.', bn: 'ইমেইল ঠিকানাটি সঠিক নয়।' })
    }
    return er
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.values(er).some(Boolean)) return
    setSubmitting(true)
    try {
      const res = await apiPost<{ message: string }>('/api/contact', {
        name: form.name.trim(),
        phone: form.phone.trim() || undefined,
        email: form.email.trim() || undefined,
        subject: form.subject.trim() || undefined,
        message: form.message.trim(),
      })
      setSuccessMsg(res.message || t({ en: 'Thank you for contacting MEDORA.', bn: 'মেডোরায় যোগাযোগ করার জন্য ধন্যবাদ।' }))
      setForm(EMPTY_FORM)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : t({ en: 'Failed to send message. Please try again.', bn: 'বার্তা পাঠানো ব্যর্থ হয়েছে। আবার চেষ্টা করুন।' })
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const address = t(bi(settings?.addressEn, settings?.addressBn)) || t({ en: '77 Gulshan Avenue, Gulshan 2, Dhaka 1212, Bangladesh', bn: '৭৭ গুলশান এভিনিউ, গুলশান ২, ঢাকা ১২১২, বাংলাদেশ' })
  const contactPhone = settings?.contactPhone || '+880 2 5500 1234'
  const emergencyPhone = settings?.emergencyPhone || '+880 1811 633 672'
  const contactEmail = settings?.contactEmail || 'care@medora.health'
  const hours = t(bi(settings?.openingHoursEn, settings?.openingHoursBn)) || t({ en: 'Outpatient: 8:00 AM – 9:00 PM daily. Emergency: 24/7.', bn: 'আউটপেশেন্ট: প্রতিদিন সকাল ৮টা – রাত ৯টা। ইমার্জেন্সি: ২৪/৭।' })
  const quickDepts = (departments || []).slice(0, 6)

  return (
    <div>
      <PageHero
        image={IMG.contactHero}
        badge={t({ en: 'We Reply Within One Business Day', bn: 'এক কর্মদিবসেই উত্তর দিই' })}
        title={t({ en: 'Contact Us', bn: 'যোগাযোগ করুন' })}
        subtitle={t({
          en: 'Questions about appointments, billing or facilities — our team is one message away.',
          bn: 'অ্যাপয়েন্টমেন্ট, বিলিং বা সুবিধা নিয়ে প্রশ্ন — আমাদের দল মাত্র এক বার্তা দূরে।',
        })}
      />

      {/* Info cards */}
      <section className="py-14 md:py-20">
        <div className="container-x grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <motion.div {...fadeUp} className="h-full">
            <Card className="card-lift h-full p-6">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <MapPin className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{t({ en: 'Visit Us', bn: 'আমাদের ঠিকানা' })}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{address}</p>
            </Card>
          </motion.div>
          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.08 }} className="h-full">
            <Card className="card-lift h-full p-6">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Phone className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{t({ en: 'Call Us', bn: 'ফোন করুন' })}</h3>
              <p className="mt-2 flex items-center gap-2 text-[14px] text-muted-foreground">
                <Phone className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <a href={`tel:${contactPhone.replace(/[^+\d]/g, '')}`} className="hover:text-accent transition-colors">{contactPhone}</a>
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-[14px] text-muted-foreground">
                <Siren className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                <span>{t({ en: 'Emergency', bn: 'ইমার্জেন্সি' })}: <a href={`tel:${emergencyPhone.replace(/[^+\d]/g, '')}`} className="font-medium text-rose-600 hover:underline">{emergencyPhone}</a></span>
              </p>
            </Card>
          </motion.div>
          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.16 }} className="h-full sm:col-span-2 lg:col-span-1">
            <Card className="card-lift h-full p-6">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Mail className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{t({ en: 'Email & Hours', bn: 'ইমেইল ও সময়সূচি' })}</h3>
              <p className="mt-2 flex items-center gap-2 text-[14px] text-muted-foreground">
                <Mail className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <a href={`mailto:${contactEmail}`} className="hover:text-accent transition-colors break-all">{contactEmail}</a>
              </p>
              <p className="mt-1.5 flex items-start gap-2 text-[14px] leading-relaxed text-muted-foreground">
                <Clock3 className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                {hours}
              </p>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Form + quick links */}
      <section className="pb-14 md:pb-20 bg-muted/40">
        <div className="container-x grid lg:grid-cols-[7fr_5fr] gap-8 items-start">
          {/* Form */}
          <motion.div {...fadeUp}>
            <Card className="p-7 md:p-9 rounded-3xl">
              <SectionHeading
                eyebrow={t({ en: 'Send a Message', bn: 'বার্তা পাঠান' })}
                title={t({ en: 'How can we help?', bn: 'আমরা কীভাবে সাহায্য করতে পারি?' })}
                subtitle={t({ en: 'Fill in the form and our care coordinators will reply within one business day.', bn: 'ফর্মটি পূরণ করুন — আমাদের কেয়ার কোঅর্ডিনেটররা এক কর্মদিবসের মধ্যে উত্তর দেবেন।' })}
              />
              {successMsg && (
                <Alert className="mt-6 rounded-xl border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-5 h-5" />
                  <AlertTitle>{t({ en: 'Message sent', bn: 'বার্তা পাঠানো হয়েছে' })}</AlertTitle>
                  <AlertDescription>{successMsg}</AlertDescription>
                </Alert>
              )}
              <form className="mt-7 space-y-5" onSubmit={onSubmit} noValidate>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="c-name">{t({ en: 'Full name', bn: 'পূর্ণ নাম' })} <span className="text-destructive">*</span></Label>
                    <Input id="c-name" value={form.name} onChange={set('name')} placeholder={t({ en: 'e.g. Nasir Uddin', bn: 'যেমন: নাসির উদ্দিন' })} aria-invalid={!!errors.name} />
                    {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="c-phone">{t({ en: 'Phone', bn: 'ফোন' })}</Label>
                    <Input id="c-phone" value={form.phone} onChange={set('phone')} placeholder="+880 1XXX XXXXXX" aria-invalid={!!errors.phone} />
                    {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="c-email">{t({ en: 'Email', bn: 'ইমেইল' })}</Label>
                    <Input id="c-email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" aria-invalid={!!errors.email} />
                    {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="c-subject">{t({ en: 'Subject', bn: 'বিষয়' })}</Label>
                    <Input id="c-subject" value={form.subject} onChange={set('subject')} placeholder={t({ en: 'e.g. Insurance question', bn: 'যেমন: ইনস্যুরেন্স সংক্রান্ত প্রশ্ন' })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-message">{t({ en: 'Message', bn: 'বার্তা' })} <span className="text-destructive">*</span></Label>
                  <Textarea id="c-message" rows={5} value={form.message} onChange={set('message')} placeholder={t({ en: 'Tell us how we can help…', bn: 'আমরা কীভাবে সাহায্য করতে পারি লিখুন…' })} aria-invalid={!!errors.message} />
                  {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
                </div>
                <Button type="submit" size="lg" className="gap-2" disabled={submitting}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {submitting ? t({ en: 'Sending…', bn: 'পাঠানো হচ্ছে…' }) : t({ en: 'Send Message', bn: 'বার্তা পাঠান' })}
                </Button>
              </form>
            </Card>
          </motion.div>

          {/* Quick links + socials */}
          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }} className="space-y-6">
            <Card className="p-7 rounded-3xl">
              <h3 className="font-display text-xl font-bold">{t({ en: 'Quick links', bn: 'কুইক লিংক' })}</h3>
              <p className="mt-1.5 text-[13.5px] text-muted-foreground">{t({ en: 'Jump straight to a department page.', bn: 'সরাসরি যেকোনো বিভাগের পেজে যান।' })}</p>
              <div className="mt-4 space-y-1">
                {quickDepts.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-3">{t({ en: 'Loading departments…', bn: 'বিভাগসমূহ লোড হচ্ছে…' })}</p>
                ) : (
                  quickDepts.map((d) => (
                    <A
                      key={d.id}
                      href={`/departments/${d.slug}`}
                      className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-accent/5 transition-colors"
                    >
                      <span className="h-9 w-9 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
                        <MedIcon name={d.icon} className="w-5 h-5" />
                      </span>
                      <span className="flex-1 text-[14px] font-medium">{t({ en: d.nameEn, bn: d.nameBn })}</span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-accent group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                    </A>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-7 rounded-3xl">
              <h3 className="font-display text-xl font-bold">{t({ en: 'Follow MEDORA', bn: 'মেডোরাকে ফলো করুন' })}</h3>
              <Separator className="my-4" />
              <div className="flex flex-wrap gap-2.5">
                {SOCIALS.map((s) => {
                  const href = (settings?.[s.key] || '').trim()
                  return (
                    <a
                      key={s.key}
                      href={href || '#'}
                      target={href ? '_blank' : undefined}
                      rel={href ? 'noopener noreferrer' : undefined}
                      aria-label={s.label}
                      className="h-11 w-11 rounded-xl border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-accent hover:border-accent/50 hover:bg-accent/5 transition-colors"
                    >
                      <s.icon className="w-5 h-5" aria-hidden="true" />
                    </a>
                  )
                })}
              </div>
              <p className="mt-4 text-[12.5px] leading-relaxed text-muted-foreground">
                {t({ en: 'Health tips, new specialties and hospital updates — every week.', bn: 'স্বাস্থ্য পরামর্শ, নতুন বিশেষত্ব ও হাসপাতালের খবর — প্রতি সপ্তাহে।' })}
              </p>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
