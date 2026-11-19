'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Target, Telescope, HeartHandshake, Quote, BadgeCheck, CalendarPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { A } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import { PageHero, SectionHeading } from '@/components/medora/ui'
import type { SiteSettings } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const VALUES = [
  {
    icon: Target,
    title: { en: 'Our Mission', bn: 'আমাদের মিশন' },
    body: {
      en: 'To combine advanced medical technology with genuine human warmth, so every patient leaves healthier and better cared for than they arrived.',
      bn: 'উন্নত চিকিৎসা প্রযুক্তি ও মানবিক উষ্ণতাকে একাত্ম করা, যেন প্রতিটি রোগী আসার চেয়ে সুস্থ ও যত্নে মুখর হয়ে ফিরে যান।',
    },
  },
  {
    icon: Telescope,
    title: { en: 'Our Vision', bn: 'আমাদের ভিশন' },
    body: {
      en: 'To be the region\u2019s benchmark for premium healthcare — trusted by families, admired by peers, and replicated by no one.',
      bn: 'অঞ্চলের প্রিমিয়াম স্বাস্থ্যসেবার মানদণ্ড হয়ে ওঠা — পরিবারগুলোর আস্থায়, সমীকক্ষের শ্রদ্ধায়, কারও প্রতিলিপিতে নয়।',
    },
  },
  {
    icon: HeartHandshake,
    title: { en: 'Our Values', bn: 'আমাদের মূল্যবোধ' },
    body: {
      en: 'Dignity, transparency, clinical rigor and kindness — practiced in every corridor, every shift, every decision.',
      bn: 'মর্যাদা, স্বচ্ছতা, ক্লিনিক্যাল কঠোরতা ও দয়া — প্রতিটি করিডোরে, প্রতিটি শিফটে, প্রতিটি সিদ্ধান্তে।',
    },
  },
]

const TIMELINE = [
  {
    year: '2001',
    title: { en: 'The first chapter', bn: 'প্রথম অধ্যায়' },
    body: {
      en: 'MEDORA opens as a 60-bed boutique hospital on Gulshan Avenue with outpatient, internal medicine and emergency care.',
      bn: 'গুলশান এভিনিউয়ে ৬০ শয্যার বুটিক হাসপাতাল হিসেবে মেডোরার যাত্রা — আউটপেশেন্ট, ইন্টারনাল মেডিসিন ও ইমার্জেন্সি সেবা নিয়ে।',
    },
  },
  {
    year: '2010',
    title: { en: 'Specialty expansion', bn: 'বিশেষত্বের সম্প্রসারণ' },
    body: {
      en: 'Cardiac care, a modular operating theatre complex and a fully automated laboratory go live.',
      bn: 'কার্ডিয়াক সেবা, মডুলার অপারেটিং থিয়েটার কমপ্লেক্স ও সম্পূর্ণ অটোমেটেড ল্যাবরেটরি চালু হয়।',
    },
  },
  {
    year: '2018',
    title: { en: 'International standards', bn: 'আন্তর্জাতিক মান' },
    body: {
      en: 'Protocols aligned with JCI and ISO 9001; a new inpatient tower and digital health records arrive.',
      bn: 'JCI ও ISO 9001 সামঞ্জস্যপূর্ণ প্রটোকল; নতুন ইনপেশেন্ট টাওয়ার ও ডিজিটাল হেলথ রেকর্ড যুক্ত হয়।',
    },
  },
  {
    year: '2025',
    title: { en: 'Care beyond expectations', bn: 'প্রত্যাশার বাইরে যত্ন' },
    body: {
      en: '40+ specialties, telemedicine, an expanded ICU and a 24/7 ALS ambulance fleet now serve greater Dhaka.',
      bn: '৪০+ বিশেষত্ব, টেলিমেডিসিন, সম্প্রসারিত আইসিইউ এবং ২৪/৭ এএলএস অ্যাম্বুলেন্স বহর এখন সারা ঢাকায় সেবা দিচ্ছে।',
    },
  },
]

const CHIPS: { label: { en: string; bn: string } }[] = [
  { label: { en: 'JCI-aligned protocols', bn: 'JCI-সামঞ্জস্যপূর্ণ প্রটোকল' } },
  { label: { en: 'ISO 9001', bn: 'ISO 9001' } },
  { label: { en: 'NABH-aligned practices', bn: 'NABH-সামঞ্জস্যপূর্ণ প্রচলন' } },
]

function StatItem({ value, label, index }: { value: string; label: string; index: number }) {
  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: index * 0.08 }} className="text-center px-4">
      <p className="font-display text-4xl sm:text-5xl font-bold text-white">{value}</p>
      <p className="mt-2 text-[13px] uppercase tracking-[0.14em] text-white/60">{label}</p>
    </motion.div>
  )
}

export default function AboutView() {
  const { t } = useLanguage()
  const { data: settings } = useApiData<SiteSettings>('/api/settings')
  const stat = (key: string, fallback: string) => settings?.[key] || fallback

  const stats = [
    { value: stat('statsYears', '25'), label: t({ en: 'Years of Care', bn: 'বছরের সেবাযাত্রা' }) },
    { value: stat('statsDoctors', '120'), label: t({ en: 'Doctors & Specialists', bn: 'চিকিৎসক ও বিশেষজ্ঞ' }) },
    { value: stat('statsPatients', '500K'), label: t({ en: 'Patient Visits', bn: 'রোগীর ভিজিট' }) },
    { value: stat('statsDepartments', '40'), label: t({ en: 'Clinical Specialties', bn: 'ক্লিনিক্যাল বিশেষত্ব' }) },
  ]

  return (
    <div>
      <PageHero
        image={IMG.aboutHero}
        badge="Since 2001"
        title={t({ en: 'About MEDORA', bn: 'মেডোরা সম্পর্কে' })}
        subtitle={t({
          en: 'A two-decade journey of internationally benchmarked medicine, delivered with Bangladeshi warmth in the heart of Gulshan, Dhaka.',
          bn: 'গুলশান, ঢাকার প্রাণকেন্দ্রে দুই দশক ধরে আন্তর্জাতিক মানের চিকিৎসা — বাংলাদেশি উষ্ণতায়।',
        })}
      />

      {/* Story */}
      <section className="py-14 md:py-20">
        <div className="container-x grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <motion.div {...fadeUp} className="relative">
            <div className="relative img-zoom rounded-3xl overflow-hidden aspect-[4/3] bg-muted">
              <Image src={IMG.aboutMain} alt={t({ en: 'Inside MEDORA', bn: 'মেডোরার অভ্যন্তরে' })} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 right-4 sm:right-8 rounded-2xl bg-primary text-primary-foreground px-5 py-4 shadow-xl">
              <p className="font-display text-3xl font-bold">{stat('statsYears', '25')}+</p>
              <p className="text-[12px] text-white/70">{t({ en: 'years of trusted care', bn: 'বছরের বিশ্বাসযোগ্য সেবা' })}</p>
            </div>
          </motion.div>
          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
            <SectionHeading
              eyebrow={t({ en: 'Our Story', bn: 'আমাদের গল্প' })}
              title={t({ en: 'Built on trust, driven by medicine', bn: 'আস্থায় গড়া, চিকিৎসাবিজ্ঞানে অনুপ্রাণিত' })}
            />
            <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
              {t({
                en: 'MEDORA opened its doors in 2001 as a 60-bed boutique hospital on Gulshan Avenue with one conviction — world-class treatment should feel personal. From a single outpatient floor we have grown into a multi-specialty medical center with 40+ specialties under one roof.',
                bn: '২০০১ সালে গুলশান এভিনিউয়ে ৬০ শয্যার বুটিক হাসপাতাল হিসেবে যাত্রা শুরু করে মেডোরা। আমাদের বিশ্বাস ছিল একটাই — বিশ্বমানের চিকিৎসা যেন ব্যক্তিগত উষ্ণতা নিয়ে পৌঁছায়। একটি আউটপেশেন্ট ফ্লোর থেকে আজ আমরা এক ছাদের নিচে ৪০+ বিশেষত্বের মাল্টি-স্পেশালিটি মেডিকেল সেন্টার।',
              })}
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              {t({
                en: 'Every protocol is benchmarked against leading international hospitals, every nurse and physician trains continuously, and every decision is measured against a single question — what is best for this patient?',
                bn: 'প্রতিটি প্রটোকল আন্তর্জাতিক খ্যাতনামা হাসপাতালের মানদণ্ডে যাচাই করা হয়, প্রতিটি নার্স ও চিকিৎসক নিয়মিত প্রশিক্ষণ নেন, আর প্রতিটি সিদ্ধান্তের একটাই মাপকাঠি — এই রোগীর জন্য সবচেয়ে ভালো কী?',
              })}
            </p>
            <div className="mt-6 rounded-2xl border-l-4 border-accent bg-muted/60 px-5 py-4">
              <p className="text-[15px] font-medium leading-relaxed text-foreground">
                {t({
                  en: 'Our vision: to be South Asia\u2019s most trusted destination for premium, compassionate healthcare.',
                  bn: 'আমাদের লক্ষ্য: দক্ষিণ এশিয়ার সবচেয়ে আস্থাভাজন প্রিমিয়াম ও সহানুভূতিশীল স্বাস্থ্যসেবার ঠিকানা হয়ে ওঠা।',
                })}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission / Vision / Values */}
      <section className="py-14 md:py-20 bg-muted/40">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              center
              eyebrow={t({ en: 'What Guides Us', bn: 'আমাদের পথনির্দেশ' })}
              title={t({ en: 'Mission, Vision & Values', bn: 'মিশন, ভিশন ও মূল্যবোধ' })}
              subtitle={t({ en: 'Three commitments that shape every ward round, lab report and handshake.', bn: 'তিনটি অঙ্গীকার, যা প্রতিটি ওয়ার্ড রাউন্ড, ল্যাব রিপোর্ট ও হ্যান্ডশেককে রূপ দেয়।' })}
            />
          </motion.div>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VALUES.map((v, i) => (
              <motion.div key={i} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 3) * 0.08 }} className="h-full">
                <Card className="card-lift h-full p-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <v.icon className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold">{t(v.title)}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{t(v.body)}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="py-14 md:py-16 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-15" aria-hidden="true">
          <Image src={IMG.ctaBand} alt="" fill sizes="100vw" className="object-cover" />
        </div>
        <div className="relative container-x grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <StatItem key={s.label} value={s.value} label={s.label} index={i} />
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Milestones', bn: 'মাইলফলক' })}
              title={t({ en: 'A quarter century in motion', bn: 'চলমান এক চতুর্থাংশ শতাব্দী' })}
              subtitle={t({ en: 'From a single outpatient floor to one of Dhaka\u2019s most complete medical campuses.', bn: 'একটি আউটপেশেন্ট ফ্লোর থেকে ঢাকার অন্যতম পূর্ণাঙ্গ মেডিকেল ক্যাম্পাসে।' })}
            />
          </motion.div>
          <div className="mt-10 max-w-3xl border-l-2 border-accent/40 pl-8 space-y-10">
            {TIMELINE.map((m, i) => (
              <motion.div key={m.year} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} className="relative">
                <span className="absolute -left-[43px] top-1 h-4 w-4 rounded-full border-4 border-background bg-accent shadow" aria-hidden="true" />
                <span className="font-display text-2xl font-bold text-accent">{m.year}</span>
                <h3 className="mt-1 font-semibold text-lg">{t(m.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground max-w-xl">{t(m.body)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership message */}
      <section className="py-14 md:py-20 bg-muted/40">
        <div className="container-x max-w-5xl">
          <motion.div {...fadeUp}>
            <Card className="overflow-hidden p-0 gap-0 rounded-3xl">
              <div className="grid md:grid-cols-[2fr_3fr]">
                <div className="relative min-h-[260px] bg-muted">
                  <Image src={IMG.aboutTeam} alt={t({ en: 'MEDORA leadership', bn: 'মেডোরা নেতৃত্ব' })} fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
                </div>
                <CardContent className="p-8 md:p-10 flex flex-col justify-center">
                  <Quote className="w-9 h-9 text-accent/40" aria-hidden="true" />
                  <blockquote className="mt-3 text-lg md:text-xl leading-relaxed text-foreground/90 font-medium">
                    {t({
                      en: 'Hospitals are not buildings; they are promises. At MEDORA our promise is simple — the finest medicine, delivered with warmth, every single day.',
                      bn: 'হাসপাতাল মানে শুধু ভবন নয়; এটি এক অঙ্গীকার। মেডোরায় আমাদের অঙ্গীকার সহজ — সর্বোচ্চ মানের চিকিৎসা, প্রতিদিন, উষ্ণতা নিয়ে।',
                    })}
                  </blockquote>
                  <div className="mt-5">
                    <p className="font-semibold">{t({ en: 'Farhan Ahmed', bn: 'ফারহান আহমেদ' })}</p>
                    <p className="text-sm text-muted-foreground">{t({ en: 'Managing Director, MEDORA Group', bn: 'ব্যবস্থাপনা পরিচালক, মেডোরা গ্রুপ' })}</p>
                  </div>
                </CardContent>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Accreditations */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              center
              eyebrow={t({ en: 'Quality & Safety', bn: 'মান ও নিরাপত্তা' })}
              title={t({ en: 'Benchmarked, aligned, audited', bn: 'মানদণ্ডে প্রতিষ্ঠিত, সামঞ্জস্যপূর্ণ, পরিদর্শিত' })}
            />
          </motion.div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {CHIPS.map((c, i) => (
              <span key={i} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium shadow-sm">
                <BadgeCheck className="w-4 h-4 text-accent" aria-hidden="true" />
                {t(c.label)}
              </span>
            ))}
          </div>
          <p className="mt-5 text-center text-xs text-muted-foreground max-w-xl mx-auto">
            {t({
              en: 'MEDORA is a fictional portfolio hospital; the accreditations shown are standards-aligned (fictional demo).',
              bn: 'মেডোরা একটি কাল্পনিক পোর্টফোলিও হাসপাতাল; দেখানো স্বীকৃতিগুলো মান-সামঞ্জস্যভিত্তিক (কাল্পনিক ডেমো)।',
            })}
          </p>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <Image src={IMG.ctaBand} alt="" fill sizes="100vw" className="object-cover" aria-hidden="true" />
        <div className="absolute inset-0 bg-[#0b2545]/85" />
        <div className="relative container-x text-center">
          <motion.h2 {...fadeUp} className="font-display text-3xl sm:text-4xl font-bold text-white max-w-2xl mx-auto leading-tight">
            {t({ en: 'Care Beyond Expectations.', bn: 'প্রত্যাশার বাইরে যত্ন।' })}
          </motion.h2>
          <motion.p {...fadeUp} className="mt-3 text-white/70 max-w-xl mx-auto">
            {t({ en: 'Meet the team that makes it real — book your visit today.', bn: 'যে দল এটি বাস্তবে রূপ দেয়, তাদের সাথে দেখা করুন — আজই ভিজিট বুক করুন।' })}
          </motion.p>
          <motion.div {...fadeUp} className="mt-7">
            <Button asChild size="lg" className="gap-2 text-white">
              <A href="/appointment"><CalendarPlus className="w-5 h-5" />{t({ en: 'Book Appointment', bn: 'অ্যাপয়েন্টমেন্ট বুক করুন' })}</A>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
