'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  ArrowRight, CalendarPlus, Check, Clock3, HeartHandshake, Languages, MapPin, Phone,
  PhoneCall, Search, ShieldCheck, ShieldPlus, Siren, type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { A, useRoute } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import { MedIcon, SectionHeading, CardSkeletonGrid } from '@/components/medora/ui'
import {
  DepartmentCard, DoctorCard, ArticleCard, PackageCard, TestimonialCard, GalleryCard,
} from '@/components/medora/cards'
import type {
  Bilingual, SiteSettings, Department, Doctor, HealthcareService, HealthPackage,
  Testimonial, MedicalArticle, GalleryItem,
} from '@/lib/types'

const EASE = [0.22, 1, 0.36, 1] as const

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: EASE },
}

const heroIn = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE },
}

const FALLBACK_PHONE = '+880 9612-300300'
const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

const HERO_FALLBACK = {
  badge: { en: 'Gulshan, Dhaka — Trusted since 2000', bn: 'গুলশান, ঢাকা — ২০০০ সাল থেকে আপনার পাশে' },
  title: { en: 'Care Beyond Expectations.', bn: 'প্রত্যাশার বাইরে যত্ন।' },
  subtitle: {
    en: 'MEDORA brings internationally benchmarked specialists, advanced diagnostics and five-star hospitality to Gulshan, Dhaka — so world-class care is never far from home.',
    bn: 'গুলশান, ঢাকায় আন্তর্জাতিক মানের বিশেষজ্ঞ চিকিৎসক, অত্যাধুনিক ডায়াগনস্টিকস ও পাঁচ তারকা মানের আপ্যায়ন — বিশ্বমানের চিকিৎসা এখন আপনার হাতের নাগালে।',
  },
}

const HERO_STATS: { key: string; fallback: string; label: Bilingual }[] = [
  { key: 'statsYears', fallback: '25+', label: { en: 'Years of Excellence', bn: 'গৌরবময় বছর' } },
  { key: 'statsDoctors', fallback: '120+', label: { en: 'Specialists', bn: 'বিশেষজ্ঞ চিকিৎসক' } },
  { key: 'statsDepartments', fallback: '25+', label: { en: 'Departments', bn: 'বিভাগসমূহ' } },
  { key: 'statsPatients', fallback: '250K+', label: { en: 'Patients Served', bn: 'সেবাপ্রাপ্ত রোগী' } },
]

const ABOUT_P1: Bilingual = {
  en: 'For more than two decades, MEDORA has stood at the forefront of private healthcare in Dhaka — a premium multispeciality hospital in Gulshan where internationally benchmarked medicine meets genuine human warmth. Our consultants, many trained at leading institutions in the United Kingdom, the United States and Australia, practise evidence-based care across twenty-five clinical disciplines.',
  bn: 'পঁচিশ বছরেরও বেশি সময় ধরে ঢাকার গুলশানে মেডোরা একটি প্রিমিয়াম মাল্টিস্পেশালিটি হাসপাতাল হিসেবে আন্তর্জাতিক মানদণ্ডের চিকিৎসাসেবা দিয়ে আসছে। যুক্তরাজ্য, যুক্তরাষ্ট্র ও অস্ট্রেলিয়ার শীর্ষ প্রতিষ্ঠানে প্রশিক্ষিত আমাদের কনসালট্যান্টরা পঁচিশটি ক্লিনিক্যাল বিভাগে প্রমাণভিত্তিক চিকিৎসা প্রদান করেন।',
}

const ABOUT_P2: Bilingual = {
  en: 'From robotic-assisted surgery to 24/7 critical care, every floor of MEDORA is designed around one promise: care beyond expectations. JCI-aligned protocols, transparent pricing and English- and Bangla-speaking care teams bring world-class treatment within reach of every family.',
  bn: 'রোবট-সহায়ক সার্জারি থেকে ২৪ ঘণ্টার ক্রিটিক্যাল কেয়ার — মেডোরার প্রতিটি তলার একটাই প্রতিশ্রুতি: প্রত্যাশার বাইরে যত্ন। আন্তর্জাতিক প্রোটোকল, স্বচ্ছ মূল্যনির্ধারণ এবং ইংরেজি ও বাংলা ভাষায় সেবাদানকারী টিম প্রতিটি পরিবারের হাতের নাগালে বিশ্বমানের চিকিৎসা পৌঁছে দেয়।',
}

const ABOUT_POINTS: Bilingual[] = [
  { en: 'Internationally benchmarked clinical protocols', bn: 'আন্তর্জাতিক মানের ক্লিনিক্যাল প্রোটোকল' },
  { en: 'Consultants trained in the UK, US and Australia', bn: 'যুক্তরাজ্য, যুক্তরাষ্ট্র ও অস্ট্রেলিয়ায় প্রশিক্ষিত কনসালট্যান্ট' },
  { en: 'Transparent, package-based pricing', bn: 'স্বচ্ছ ও প্যাকেজভিত্তিক মূল্য' },
  { en: 'Paperless journey from booking to discharge', bn: 'বুকিং থেকে ছাড়তি — কাগজবিহীন সেবা যাত্রা' },
]

const DIAG_FEATURES: Bilingual[] = [
  { en: '3-Tesla MRI for neuro, spine and oncology imaging', bn: 'স্নায়ু, মেরুদণ্ড ও অনকোলজি ইমেজিংয়ে ৩ টেসলা এমআরআই' },
  { en: '128-slice CT with ultra-low radiation dose', bn: 'অতি-নিম্ন রেডিয়েশন ডোজে ১২৮-স্লাইস সিটি স্ক্যান' },
  { en: 'Fully automated laboratory with 60-minute routine reporting', bn: 'সম্পূর্ণ স্বয়ংক্রিয় ল্যাব — রুটিন রিপোর্ট মাত্র ৬০ মিনিটে' },
  { en: '4D ultrasound and fetal medicine suite', bn: '৪ডি আল্ট্রাসনোগ্রাফি ও ফিটাল মেডিসিন স্যুট' },
]

const EMERGENCY_POINTS: Bilingual[] = [
  { en: 'Door-to-doctor in under 10 minutes, guaranteed by triage', bn: 'ট্রায়াজ গ্যারান্টিতে ১০ মিনিটের মধ্যে ডর-টু-ডক্টর' },
  { en: 'GPS-tracked advanced life-support ambulances', bn: 'জিপিএস-ট্র্যাকড অ্যাডভান্স লাইফ-সাপোর্ট অ্যাম্বুলেন্স' },
  { en: 'Dedicated stroke and STEMI rapid-response pathways', bn: 'স্ট্রোক ও STEMI-র জন্য বিশেষ দ্রুত পথওয়ে' },
]

const WHY_CARDS: { icon: LucideIcon; title: Bilingual; desc: Bilingual }[] = [
  { icon: ShieldCheck, title: { en: 'International protocols', bn: 'আন্তর্জাতিক প্রোটোকল' }, desc: { en: 'Treatment pathways modelled on NICE and JCI standards, audited twice a year.', bn: 'NICE ও JCI মানদণ্ড অনুযায়ী চিকিৎসা প্রক্রিয়া, বছরে দুইবার নিরীক্ষিত।' } },
  { icon: Clock3, title: { en: 'Ten-minute door-to-doctor', bn: 'দশ মিনিটে ডর-টু-ডক্টর' }, desc: { en: 'A physician sees every emergency arrival within ten minutes — every single time.', bn: 'ইমার্জেন্সিতে আসা প্রত্যেক রোগীকে দশ মিনিটের মধ্যেই চিকিৎসক দেখেন — প্রতিবারই।' } },
  { icon: Languages, title: { en: 'English & Bangla care teams', bn: 'ইংরেজি ও বাংলা কেয়ার টিম' }, desc: { en: 'Every unit is staffed to care for you in your language, with interpreters on call.', bn: 'প্রতিটি ইউনিটে আপনার ভাষায় সেবা; প্রয়োজনে দোভাষীর ব্যবস্থাও আছে।' } },
  { icon: HeartHandshake, title: { en: 'Transparent pricing', bn: 'স্বচ্ছ মূল্যনির্ধারণ' }, desc: { en: 'Written estimates before admission and one consolidated bill at discharge.', bn: 'ভর্তির আগে লিখিত খরচের হিসাব এবং ছাড়তি সময়ে একটি সমন্বিত বিল।' } },
]

// Decorative animated ECG heartbeat line (hero bottom)
function EcgLine() {
  return (
    <svg className="h-14 w-full md:h-20" viewBox="0 0 1200 72" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <polyline
        points="0,46 100,46 120,46 130,38 140,46 175,46 185,12 195,64 205,20 213,46 330,46 355,46 365,38 375,46 420,46 430,10 440,66 450,18 458,46 590,46 615,46 625,38 635,46 668,46 678,12 688,64 698,20 706,46 850,46 875,46 885,38 895,46 940,46 950,10 960,66 970,18 978,46 1090,46 1130,46 1140,38 1150,46 1200,46"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        className="ecg-line text-accent"
      />
    </svg>
  )
}

// 1. Cinematic hero
function HeroSection({ settings }: { settings?: SiteSettings | null }) {
  const { t } = useLanguage()
  const badge = t({ en: settings?.heroBadgeEn || HERO_FALLBACK.badge.en, bn: settings?.heroBadgeBn || HERO_FALLBACK.badge.bn })
  const title = t({ en: settings?.heroTitleEn || HERO_FALLBACK.title.en, bn: settings?.heroTitleBn || HERO_FALLBACK.title.bn })
  const subtitle = t({ en: settings?.heroSubtitleEn || HERO_FALLBACK.subtitle.en, bn: settings?.heroSubtitleBn || HERO_FALLBACK.subtitle.bn })
  return (
    <section className="relative flex min-h-[560px] items-center overflow-hidden bg-[#0b2545] md:min-h-[640px]">
      <Image
        src={IMG.heroMain}
        alt={t({ en: 'MEDORA multispeciality hospital, Gulshan, Dhaka', bn: 'মেডোরা মাল্টিস্পেশালিটি হাসপাতাল, গুলশান, ঢাকা' })}
        fill priority sizes="100vw"
        className="object-cover kenburns"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b2545]/95 via-[#0b2545]/75 to-[#0b2545]/40" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 opacity-60" aria-hidden="true"><EcgLine /></div>
      <div className="relative w-full container-x py-16 md:py-20">
        <motion.div {...heroIn}>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur">
            <span className="pulse-ring h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {badge}
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/75 md:text-base">{subtitle}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-11 bg-accent text-accent-foreground shadow-lg shadow-accent/25 hover:bg-accent/90">
              <A href="/appointment"><CalendarPlus className="w-4 h-4" />{t({ en: 'Book Appointment', bn: 'অ্যাপয়েন্টমেন্ট নিন' })}</A>
            </Button>
            <Button asChild size="lg" className="h-11 border border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white">
              <A href="/doctors"><Search className="w-4 h-4" />{t({ en: 'Find a Doctor', bn: 'ডাক্তার খুঁজুন' })}</A>
            </Button>
          </div>
          <div className="mt-10 grid max-w-3xl grid-cols-2 gap-3 md:mt-12 md:gap-4 lg:grid-cols-4">
            {HERO_STATS.map((s) => (
              <div key={s.key} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md md:px-5 md:py-4">
                <p className="font-display text-2xl font-bold text-white md:text-[28px]">{settings?.[s.key] || s.fallback}</p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-white/60 md:text-xs">{t(s.label)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// 2. Emergency strip
function EmergencyStrip({ emergencyPhone }: { emergencyPhone?: string }) {
  const { t } = useLanguage()
  const phone = emergencyPhone || FALLBACK_PHONE
  return (
    <section className="container-x pt-5 md:pt-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-rose-500/30 bg-rose-600/10 px-4 py-3 md:px-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-white">
          <Siren className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 text-sm font-medium text-rose-700 dark:text-rose-300">
          {t({ en: `24/7 Emergency & Trauma Center — Call ${phone}`, bn: `২৪/৭ ইমার্জেন্সি ও ট্রমা সেন্টার — কল করুন ${phone}` })}
        </p>
        <Button asChild size="sm" className="shrink-0 bg-rose-600 text-white hover:bg-rose-700">
          <a href={telHref(phone)}><PhoneCall className="h-4 w-4" aria-hidden="true" />{t({ en: 'Call now', bn: 'এখনই কল করুন' })}</a>
        </Button>
      </div>
    </section>
  )
}

// 3. Find-a-doctor quick search band
function DoctorSearchBand({ departments }: { departments?: Department[] | null }) {
  const { t } = useLanguage()
  const { navigate } = useRoute()
  const [q, setQ] = useState('')
  const chips = (departments ?? []).slice(0, 3)
  const go = () => navigate(q.trim() ? `/find-doctor?q=${encodeURIComponent(q.trim())}` : '/find-doctor')
  return (
    <section className="container-x pb-14 pt-6 md:pb-20 md:pt-8">
      <Card className="flex-col gap-5 p-5 shadow-md md:p-6 lg:flex-row lg:items-center lg:gap-8">
        <form className="flex flex-1 flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); go() }}>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={q} onChange={(e) => setQ(e.target.value)}
              className="h-11 bg-background pl-9"
              placeholder={t({ en: 'Search doctors, specialties or conditions', bn: 'ডাক্তার, বিশেষত্ব বা রোগ লিখে খুঁজুন' })}
              aria-label={t({ en: 'Search doctors', bn: 'ডাক্তার খুঁজুন' })}
            />
          </div>
          <Button type="submit" size="lg" className="h-11 bg-accent hover:bg-accent/90">
            {t({ en: 'Find a Doctor', bn: 'ডাক্তার খুঁজুন' })}
          </Button>
        </form>
        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 lg:border-l lg:border-border lg:pl-8">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t({ en: 'Popular', bn: 'জনপ্রিয়' })}</span>
            {chips.map((d) => (
              <A key={d.id} href={`/departments/${d.slug}`} className="rounded-full border border-border bg-background px-3.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:border-accent hover:text-accent">
                {t({ en: d.nameEn, bn: d.nameBn })}
              </A>
            ))}
          </div>
        )}
      </Card>
    </section>
  )
}

// 4. Hospital introduction (About teaser)
function AboutSection() {
  const { t } = useLanguage()
  return (
    <section className="bg-muted/40 py-14 md:py-20">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div {...fadeUp} className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-xl">
            <Image src={IMG.aboutMain} alt={t({ en: 'MEDORA hospital campus exterior', bn: 'মেডোরা হাসপাতাল ক্যাম্পাস' })} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-8 -right-4 hidden aspect-[4/3] w-44 overflow-hidden rounded-xl border-4 border-background shadow-2xl sm:block lg:-right-8 lg:w-52">
            <Image src={IMG.aboutInterior} alt={t({ en: 'MEDORA reception interior', bn: 'মেডোরা রিসেপশনের অভ্যন্তর' })} fill sizes="220px" className="object-cover" />
          </div>
          <div className="absolute -top-5 left-0 flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 shadow-lg lg:-left-5">
            <span className="pulse-ring h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            <div>
              <p className="font-display text-xl font-bold leading-none text-primary">25+</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{t({ en: 'Years of trusted care', bn: 'বিশ্বস্ত সেবার বছর' })}</p>
            </div>
          </div>
        </motion.div>
        <motion.div {...fadeUp}>
          <SectionHeading
            eyebrow={t({ en: 'About MEDORA', bn: 'মেডোরা সম্পর্কে' })}
            title={t({ en: 'International standards, delivered with a human touch', bn: 'আন্তর্জাতিক মান, মানবিক স্পর্শে' })}
          />
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{t(ABOUT_P1)}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{t(ABOUT_P2)}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {ABOUT_POINTS.map((p) => (
              <li key={p.en} className="flex items-start gap-2.5 rounded-xl border border-border bg-background p-3.5">
                <ShieldPlus className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <span className="text-sm font-medium leading-snug">{t(p)}</span>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" size="lg" className="mt-7">
            <A href="/about">{t({ en: 'More about us', bn: 'আমাদের সম্পর্কে বিস্তারিত' })}<ArrowRight className="h-4 w-4" aria-hidden="true" /></A>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}

// Reusable card-grid section (departments, doctors, packages, testimonials, gallery, articles)
function CardGridSection<T>({
  data, loading, limit, bg = false, eyebrow, title, subtitle, ctaHref, ctaLabel,
  ctaVariant = 'button', skeletonCount = 6, skeletonHeight = 'h-64', gridClass, renderItem,
}: {
  data?: T[] | null; loading: boolean; limit?: number; bg?: boolean
  eyebrow?: Bilingual; title: Bilingual; subtitle?: Bilingual
  ctaHref?: string; ctaLabel?: Bilingual; ctaVariant?: 'button' | 'link'
  skeletonCount?: number; skeletonHeight?: string; gridClass: string
  renderItem: (item: T, index: number) => React.ReactNode
}) {
  const { t } = useLanguage()
  const list = (data ?? []).slice(0, limit)
  if (!loading && list.length === 0) return null
  return (
    <section className={bg ? 'bg-muted/40 py-14 md:py-20' : 'py-14 md:py-20'}>
      <div className="container-x">
        <SectionHeading
          center
          eyebrow={eyebrow ? t(eyebrow) : undefined}
          title={t(title)}
          subtitle={subtitle ? t(subtitle) : undefined}
          className="mb-10"
        />
        {loading && !data ? (
          <CardSkeletonGrid count={skeletonCount} height={skeletonHeight} />
        ) : (
          <div className={gridClass}>{list.map((item, i) => renderItem(item, i))}</div>
        )}
        {ctaHref && ctaLabel && !loading && (
          <div className="mt-10 text-center">
            {ctaVariant === 'button' ? (
              <Button asChild variant="outline" size="lg">
                <A href={ctaHref}>{t(ctaLabel)}<ArrowRight className="h-4 w-4" aria-hidden="true" /></A>
              </Button>
            ) : (
              <A href={ctaHref} className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline">
                {t(ctaLabel)}<ArrowRight className="h-4 w-4" aria-hidden="true" />
              </A>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function GalleryTile({ item }: { item: GalleryItem }) {
  const { navigate } = useRoute()
  return <GalleryCard item={item} onClick={() => navigate('/gallery')} />
}

// 7. Advanced medical services
function ServicesSection({ data, loading }: { data?: HealthcareService[]; loading: boolean }) {
  const { t } = useLanguage()
  const all = data ?? []
  const general = all.filter((s) => s.category === 'GENERAL')
  const list = (general.length >= 3 ? general : all).slice(0, 6)
  if (!loading && list.length === 0) return null
  return (
    <section className="py-14 md:py-20">
      <div className="container-x">
        <SectionHeading
          center
          eyebrow={t({ en: 'Advanced Medical Services', bn: 'অত্যাধুনিক মেডিকেল সার্ভিস' })}
          title={t({ en: 'Everything your care may need, under one roof', bn: 'আপনার সব চিকিৎসা প্রয়োজন, এক ছাদের নিচে' })}
          subtitle={t({ en: 'From day-case surgery to rehabilitation, our service lines are built around your convenience.', bn: 'ডে-কেস সার্জারি থেকে রিহ্যাবিলিটেশন — আপনার সুবিধা মাথায় রেখে সাজানো আমাদের সেবা।' })}
          className="mb-10"
        />
        {loading && !data ? (
          <CardSkeletonGrid count={6} height="h-52" />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s, i) => (
              <motion.div key={s.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 3) * 0.06 }} className="h-full">
                <A href="/services" className="block h-full">
                  <div className="card-lift group h-full rounded-xl border border-border bg-card p-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <MedIcon name={s.icon} className="h-6 w-6" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-semibold leading-snug">{t({ en: s.titleEn, bn: s.titleBn })}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{t({ en: s.descEn, bn: s.descBn })}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-all group-hover:gap-2.5">
                      {t({ en: 'Learn more', bn: 'বিস্তারিত জানুন' })}<ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </A>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

// 8. Diagnostics showcase
function DiagnosticsSection() {
  const { t } = useLanguage()
  const mosaic: { src: string; alt: Bilingual }[] = [
    { src: IMG.diagnosticsMri, alt: { en: '3-Tesla MRI scanner suite', bn: '৩ টেসলা এমআরআই স্যুট' } },
    { src: IMG.diagnosticsCt, alt: { en: '128-slice CT scanner', bn: '১২৮-স্লাইস সিটি স্ক্যানার' } },
    { src: IMG.diagnosticsLab, alt: { en: 'Fully automated laboratory line', bn: 'সম্পূর্ণ স্বয়ংক্রিয় ল্যাবরেটরি' } },
    { src: IMG.diagnosticsUltrasound, alt: { en: '4D ultrasound suite', bn: '৪ডি আল্ট্রাসনোগ্রাফি স্যুট' } },
  ]
  return (
    <section className="bg-muted/40 py-14 md:py-20">
      <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <motion.div {...fadeUp}>
          <SectionHeading
            eyebrow={t({ en: 'Diagnostics & Imaging', bn: 'ডায়াগনস্টিকস ও ইমেজিং' })}
            title={t({ en: 'Precision diagnostics, faster answers', bn: 'নিখুঁত রোগনির্ণয়, দ্রুত উত্তর' })}
            subtitle={t({ en: 'Our imaging and laboratory platform pairs world-class machines with senior radiologists and pathologists — so your diagnosis, and your treatment, start sooner.', bn: 'আমাদের ইমেজিং ও ল্যাবরেটরি প্ল্যাটফর্ম বিশ্বমানের যন্ত্রপাতি এবং অভিজ্ঞ রেডিওলজিস্ট ও প্যাথলজিস্টের সমন্বয়ে দ্রুত ও নির্ভুল রোগনির্ণয় নিশ্চিত করে।' })}
          />
          <ul className="mt-6 space-y-3">
            {DIAG_FEATURES.map((f) => (
              <li key={f.en} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-[15px] text-foreground/85">{t(f)}</span>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-7">
            <A href="/diagnostics">{t({ en: 'Explore diagnostics', bn: 'ডায়াগনস্টিকস দেখুন' })}<ArrowRight className="h-4 w-4" aria-hidden="true" /></A>
          </Button>
        </motion.div>
        <motion.div {...fadeUp} className="grid grid-cols-2 gap-3 md:gap-4">
          {mosaic.map((im) => (
            <div key={im.src} className="relative aspect-square overflow-hidden rounded-xl">
              <Image src={im.src} alt={t(im.alt)} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// 9. Emergency care
function EmergencyCareSection({ emergencyPhone }: { emergencyPhone?: string }) {
  const { t } = useLanguage()
  const phone = emergencyPhone || FALLBACK_PHONE
  return (
    <section className="py-14 md:py-20">
      <div className="container-x">
        <div className="overflow-hidden rounded-3xl bg-[#0b2545]">
          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:gap-12 lg:p-12">
            <motion.div {...fadeUp} className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image src={IMG.emergencyHero} alt={t({ en: 'MEDORA emergency and trauma center', bn: 'মেডোরা ইমার্জেন্সি ও ট্রমা সেন্টার' })} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b2545]/60 to-transparent" aria-hidden="true" />
            </motion.div>
            <motion.div {...fadeUp}>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                <span className="h-px w-6 bg-accent" aria-hidden="true" />
                {t({ en: 'Emergency & Trauma', bn: 'ইমার্জেন্সি ও ট্রমা' })}
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                {t({ en: 'Emergency? We are ready.', bn: 'জরুরি অবস্থা? আমরা প্রস্তুত।' })}
              </h2>
              <ul className="mt-5 space-y-2.5">
                {EMERGENCY_POINTS.map((p) => (
                  <li key={p.en} className="flex items-start gap-2.5 text-[15px] text-white/75">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    {t(p)}
                  </li>
                ))}
              </ul>
              <p className="mt-7 font-display text-4xl font-bold tracking-tight text-white lg:text-5xl">{phone}</p>
              <p className="mt-1 text-sm text-white/55">{t({ en: 'Rescue line — open every second of the year', bn: 'রেসকিউ লাইন — বছরের প্রতিটি মুহূর্ত খোলা' })}</p>
              <Button asChild className="mt-6 h-11 bg-rose-600 px-6 text-[15px] text-white hover:bg-rose-700">
                <a href={telHref(phone)}>
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  {t({ en: 'Call Emergency Now', bn: 'ইমার্জেন্সিতে এখনই কল করুন' })}
                </a>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

// 11. Why choose MEDORA
function WhyChooseSection() {
  const { t } = useLanguage()
  return (
    <section className="py-14 md:py-20">
      <div className="container-x">
        <SectionHeading
          eyebrow={t({ en: 'Why Choose MEDORA', bn: 'কেন মেডোরা' })}
          title={t({ en: 'The MEDORA difference, felt at every step', bn: 'প্রতিটি ধাপে মেডোরার স্বকীয়তা' })}
          subtitle={t({ en: 'Four promises we make to every patient who walks through our doors.', bn: 'আমাদের দরজায় আসা প্রতিটি রোগীর কাছে আমরা চারটি প্রতিশ্রুতি দিই।' })}
          className="mb-10"
        />
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <motion.div {...fadeUp} className="relative aspect-square w-full overflow-hidden rounded-2xl shadow-xl">
            <Image src={IMG.team2} alt={t({ en: 'MEDORA clinical care team', bn: 'মেডোরা ক্লিনিক্যাল কেয়ার টিম' })} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b2545]/85 via-[#0b2545]/30 to-transparent p-5 pt-16">
              <p className="font-display text-lg font-semibold text-white">
                {t({ en: 'One team, from first consult to full recovery', bn: 'প্রথম পরামর্শ থেকে পূর্ণ সুস্থতা — একটিই টিম' })}
              </p>
            </div>
          </motion.div>
          <div className="grid gap-5 sm:grid-cols-2">
            {WHY_CARDS.map((c, i) => (
              <motion.div key={c.title.en} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} className="h-full">
                <div className="h-full rounded-xl border border-border bg-card p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10 text-accent"><c.icon className="h-5 w-5" aria-hidden="true" /></span>
                  <h3 className="mt-4 font-semibold leading-snug">{t(c.title)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(c.desc)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// 15. Location & contact strip
function ContactSection({ settings }: { settings?: SiteSettings | null }) {
  const { t } = useLanguage()
  const phone = settings?.contactPhone || FALLBACK_PHONE
  const email = settings?.contactEmail || 'care@medora.com.bd'
  const address = t({
    en: settings?.addressEn || 'Plot 15, Road 41, Gulshan 2, Dhaka 1212',
    bn: settings?.addressBn || 'প্লট ১৫, রোড ৪১, গুলশান ২, ঢাকা ১২১২',
  })
  const hours = t({
    en: settings?.openingHoursEn || 'OPD: 8:00 AM to 10:00 PM daily. Emergency and Pharmacy: 24/7.',
    bn: settings?.openingHoursBn || 'আউটডোর: প্রতিদিন সকাল ৮টা থেকে রাত ১০টা। ইমার্জেন্সি ও ফার্মেসি: ২৪/৭।',
  })
  const cards: { icon: LucideIcon; label: Bilingual; content: React.ReactNode }[] = [
    {
      icon: MapPin, label: { en: 'Visit Us', bn: 'ঠিকানা' },
      content: <p className="text-[15px] leading-relaxed">{address}</p>,
    },
    {
      icon: Phone, label: { en: 'Call or Email', bn: 'ফোন ও ইমেইল' },
      content: (
        <div className="space-y-1 text-[15px] leading-relaxed">
          <a href={telHref(phone)} className="block font-medium transition-colors hover:text-accent">{phone}</a>
          <a href={`mailto:${email}`} className="block break-all text-muted-foreground transition-colors hover:text-accent">{email}</a>
        </div>
      ),
    },
    {
      icon: Clock3, label: { en: 'Opening Hours', bn: 'খোলার সময়' },
      content: <p className="text-[15px] leading-relaxed">{hours}</p>,
    },
  ]
  return (
    <section className="py-14 md:py-20">
      <div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div key={c.label.en} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.05 }} className="h-full">
            <div className="h-full rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent"><c.icon className="h-5 w-5" aria-hidden="true" /></span>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t(c.label)}</p>
              </div>
              <div className="mt-3">{c.content}</div>
            </div>
          </motion.div>
        ))}
        <motion.div {...fadeUp} className="h-full">
          <div className="flex h-full flex-col justify-center rounded-xl bg-[#0b2545] p-6 text-center sm:text-left">
            <h3 className="font-display text-2xl font-bold leading-snug text-white">
              {t({ en: 'Ready to prioritize your health?', bn: 'আপনার স্বাস্থ্যকে অগ্রাধিকার দিতে প্রস্তুত?' })}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/65">
              {t({ en: 'Book online in under two minutes — no queue, no phone tag.', bn: 'দুই মিনিটের কম সময়ে অনলাইনে বুক করুন — লাইনে দাঁড়াতে বা ফোন করতে হবে না।' })}
            </p>
            <Button asChild className="mx-auto mt-5 w-fit bg-accent hover:bg-accent/90 sm:mx-0">
              <A href="/appointment"><CalendarPlus className="h-4 w-4" aria-hidden="true" />{t({ en: 'Book Appointment', bn: 'অ্যাপয়েন্টমেন্ট নিন' })}</A>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// Homepage assembly
export default function HomeView() {
  const { data: settings } = useApiData<SiteSettings>('/api/settings')
  const { data: departments, loading: departmentsLoading } = useApiData<Department[]>('/api/departments')
  const { data: doctors, loading: doctorsLoading } = useApiData<Doctor[]>('/api/doctors?featured=1')
  const { data: services, loading: servicesLoading } = useApiData<HealthcareService[]>('/api/services')
  const { data: packages, loading: packagesLoading } = useApiData<HealthPackage[]>('/api/packages')
  const { data: testimonials, loading: testimonialsLoading } = useApiData<Testimonial[]>('/api/testimonials')
  const { data: articles, loading: articlesLoading } = useApiData<MedicalArticle[]>('/api/articles?limit=3')
  const { data: gallery, loading: galleryLoading } = useApiData<GalleryItem[]>('/api/gallery')
  return (
    <div className="overflow-x-clip">
      {/* 1. Cinematic hero */}
      <HeroSection settings={settings} />
      {/* 2. Emergency strip */}
      <EmergencyStrip emergencyPhone={settings?.emergencyPhone} />
      {/* 3. Find-a-doctor quick search band */}
      <DoctorSearchBand departments={departments} />
      {/* 4. Hospital introduction */}
      <AboutSection />
      {/* 5. Departments */}
      <CardGridSection
        data={departments} loading={departmentsLoading} limit={8}
        eyebrow={{ en: 'Centers of Excellence', bn: 'সেরা চিকিৎসা কেন্দ্র' }}
        title={{ en: 'Specialised departments for every need', bn: 'প্রতিটি চাহিদার জন্য বিশেষায়িত বিভাগ' }}
        subtitle={{ en: 'Twenty-five clinical disciplines led by consultants trained at the finest institutions at home and abroad.', bn: 'দেশ-বিদেশের সেরা প্রতিষ্ঠানে প্রশিক্ষিত কনসালট্যান্টদের নেতৃত্বে পঁচিশটি ক্লিনিক্যাল বিভাগ।' }}
        ctaHref="/departments" ctaLabel={{ en: 'View all departments', bn: 'সব বিভাগ দেখুন' }}
        skeletonCount={8} skeletonHeight="h-60"
        gridClass="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        renderItem={(d, i) => <DepartmentCard key={d.id} department={d} index={i} />}
      />
      {/* 6. Featured specialists */}
      <CardGridSection
        bg
        data={doctors} loading={doctorsLoading} limit={4}
        eyebrow={{ en: 'Featured Specialists', bn: 'খ্যাতিমান বিশেষজ্ঞরা' }}
        title={{ en: 'Meet the specialists patients trust most', bn: 'রোগীদের আস্থার বিশেষজ্ঞরা' }}
        subtitle={{ en: 'Hand-picked consultants across our flagship departments — each one vetted, published and patient-rated.', bn: 'আমাদের শীর্ষ বিভাগগুলো থেকে নির্বাচিত কনসালট্যান্ট — প্রত্যেকেই অভিজ্ঞ, গবেষণাসম্পন্ন ও রোগী-প্রশংসিত।' }}
        ctaHref="/doctors" ctaLabel={{ en: 'View all specialists', bn: 'সব বিশেষজ্ঞ দেখুন' }}
        skeletonCount={4} skeletonHeight="h-72"
        gridClass="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        renderItem={(d, i) => <DoctorCard key={d.id} doctor={d} index={i} />}
      />
      {/* 7. Advanced medical services */}
      <ServicesSection data={services} loading={servicesLoading} />
      {/* 8. Diagnostics showcase */}
      <DiagnosticsSection />
      {/* 9. Emergency care */}
      <EmergencyCareSection emergencyPhone={settings?.emergencyPhone} />
      {/* 10. Health packages */}
      <CardGridSection
        bg
        data={packages} loading={packagesLoading} limit={3}
        eyebrow={{ en: 'Health Packages', bn: 'হেলথ প্যাকেজ' }}
        title={{ en: 'Preventive care, thoughtfully priced', bn: 'প্রতিরোধমূলক সেবা, সাশ্রয়ী মূল্যে' }}
        subtitle={{ en: 'Comprehensive check-up bundles designed by our physicians — one flat price, no surprises.', bn: 'আমাদের চিকিৎসকদের ডিজাইন করা পূর্ণাঙ্গ স্বাস্থ্য পরীক্ষা প্যাকেজ — নির্দিষ্ট মূল্য, কোনো লুকানো খরচ নেই।' }}
        ctaHref="/packages" ctaLabel={{ en: 'View all packages', bn: 'সব প্যাকেজ দেখুন' }}
        skeletonCount={3} skeletonHeight="h-80"
        gridClass="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        renderItem={(p, i) => <PackageCard key={p.id} pkg={p} index={i} />}
      />
      {/* 11. Why choose MEDORA */}
      <WhyChooseSection />
      {/* 12. Testimonials */}
      <CardGridSection
        bg
        data={testimonials} loading={testimonialsLoading} limit={3}
        eyebrow={{ en: 'Patient Voices', bn: 'রোগীদের কণ্ঠস্বর' }}
        title={{ en: 'Stories from the people we serve', bn: 'যাঁদের সেবা করেছি, তাঁদের গল্প' }}
        subtitle={{ en: 'Verified feedback from patients treated across our departments.', bn: 'আমাদের বিভাগগুলোতে চিকিৎসাধীন রোগীদের যাচাইকৃত মতামত।' }}
        ctaHref="/about" ctaVariant="link"
        ctaLabel={{ en: 'Read patient stories', bn: 'রোগীদের গল্প পড়ুন' }}
        skeletonCount={3} skeletonHeight="h-56"
        gridClass="grid grid-cols-1 gap-5 md:grid-cols-3"
        renderItem={(ts, i) => <TestimonialCard key={ts.id} testimonial={ts} index={i} />}
      />
      {/* 13. Gallery preview */}
      <CardGridSection
        data={gallery} loading={galleryLoading} limit={6}
        eyebrow={{ en: 'Life at MEDORA', bn: 'মেডোরার প্রাণবন্ত দিনগুলো' }}
        title={{ en: 'A look inside our campus', bn: 'আমাদের ক্যাম্পাসের এক ঝলক' }}
        subtitle={{ en: 'From laminar-flow operating theatres to sunlit family lounges — step inside before you visit.', bn: 'ল্যামিনার-ফ্লো অপারেশন থিয়েটার থেকে রোদেলা ফ্যামিলি লাউঞ্জ — আসার আগেই দেখে নিন।' }}
        ctaHref="/gallery" ctaLabel={{ en: 'Visit full gallery', bn: 'সম্পূর্ণ গ্যালারি দেখুন' }}
        skeletonCount={6} skeletonHeight="h-52"
        gridClass="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5"
        renderItem={(g) => <GalleryTile key={g.id} item={g} />}
      />
      {/* 14. Latest medical articles */}
      <CardGridSection
        bg
        data={articles} loading={articlesLoading} limit={3}
        eyebrow={{ en: 'Health Library', bn: 'স্বাস্থ্য লাইব্রেরি' }}
        title={{ en: 'Latest medical articles', bn: 'সাম্প্রতিক মেডিকেল আর্টিকেল' }}
        subtitle={{ en: 'Practical, physician-reviewed guidance written for everyday families.', bn: 'প্রতিদিনের পরিবারের জন্য চিকিৎসক-পর্যালোচিত বাস্তব পরামর্শ।' }}
        ctaHref="/articles" ctaLabel={{ en: 'Browse all articles', bn: 'সব আর্টিকেল পড়ুন' }}
        skeletonCount={3} skeletonHeight="h-72"
        gridClass="grid grid-cols-1 gap-6 md:grid-cols-3"
        renderItem={(a, i) => <ArticleCard key={a.id} article={a} index={i} />}
      />
      {/* 15. Location & contact strip */}
      <ContactSection settings={settings} />
    </div>
  )
}
