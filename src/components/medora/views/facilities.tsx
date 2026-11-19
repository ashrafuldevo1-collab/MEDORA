'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Wifi, SquareParking, MoonStar, Accessibility, Languages, Banknote, Clock3, BadgeCheck } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import { PageHero, SectionHeading } from '@/components/medora/ui'
import type { SiteSettings, Bilingual } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const FEATURES = [
  {
    image: IMG.facilitiesRoom,
    title: { en: 'Private suites', bn: 'প্রাইভেট সুইট' },
    body: { en: 'Hotel-grade comfort with dedicated nursing call points and family space.', bn: 'হোটেল-মানের আরাম, ডেডিকেটেড নার্সিং কল পয়েন্ট ও পরিবারের জন্য আলাদা জায়গা।' },
  },
  {
    image: IMG.facilitiesOt,
    title: { en: 'Modular OTs', bn: 'মডুলার অপারেটিং থিয়েটার' },
    body: { en: 'Laminar-flow theatres with HEPA filtration and integrated imaging.', bn: 'লামিনার-ফ্লো ও এইচইপিএ ফিল্ট্রেশনযুক্ত থিয়েটার, ইন্টিগ্রেটেড ইমেজিংসহ।' },
  },
  {
    image: IMG.facilitiesIcu,
    title: { en: 'ICU & NICU', bn: 'আইসিইউ ও এনআইসিইউ' },
    body: { en: 'Intensivist-led units with 1:1 nursing for the most critical patients.', bn: 'সবচেয়ে ঝুঁকিপূর্ণ রোগীর জন্য ইনটেনসিভিস্ট-নেতৃত্বাধীন ইউনিট ও ১:১ নার্সিং।' },
  },
  {
    image: IMG.facilitiesPharmacy,
    title: { en: '24/7 Pharmacy', bn: '২৪/৭ ফার্মেসি' },
    body: { en: 'Genuine medicines and consumables, stocked and supervised round the clock.', bn: 'সত্যায়িত ওষুধ ও উপকরণ, সারাদিন-রাত স্টকে ও তদারকিতে।' },
  },
  {
    image: IMG.facilitiesNursing,
    title: { en: 'Dedicated nursing', bn: 'ডেডিকেটেড নার্সিং' },
    body: { en: 'Internationally trained nurses on every floor, led by senior charge sisters.', bn: 'প্রতিটি ফ্লোরে আন্তর্জাতিকভাবে প্রশিক্ষিত নার্স, সিনিয়র চার্জ সিস্টারদের নেতৃত্বে।' },
  },
  {
    image: IMG.facilitiesCafeteria,
    title: { en: 'Family lounge & cafeteria', bn: 'ফ্যামিলি লাউঞ্জ ও ক্যান্টিন' },
    body: { en: 'Comfortable waiting spaces with fresh, dietitian-approved meals.', bn: 'আরামদায়ক ওয়েটিং স্পেস ও পুষ্টিবিদ-অনুমোদিত টাটকা খাবার।' },
  },
]

const AMENITIES = [
  { icon: Wifi, label: { en: 'Free high-speed Wi-Fi', bn: 'ফ্রি হাই-স্পিড ওয়াই-ফাই' } },
  { icon: SquareParking, label: { en: 'Ample basement parking', bn: 'বিস্তৃত বেসমেন্ট পার্কিং' } },
  { icon: MoonStar, label: { en: 'Prayer room on campus', bn: 'ক্যাম্পাসে প্রার্থনা কক্ষ' } },
  { icon: Accessibility, label: { en: 'Full wheelchair & lift access', bn: 'পূর্ণ হুইলচেয়ার ও লিফট প্রবেশাধিকার' } },
  { icon: Languages, label: { en: 'Interpreter service on request', bn: 'অনুরোধে দোভাষী সেবা' } },
  { icon: Banknote, label: { en: 'ATM and banking kiosk', bn: 'এটিএম ও ব্যাংকিং কিয়স্ক' } },
]

export default function FacilitiesView() {
  const { t } = useLanguage()
  const { data: settings } = useApiData<SiteSettings>('/api/settings')
  const hours = t({ en: settings?.openingHoursEn || '', bn: settings?.openingHoursBn || '' } as Bilingual)

  return (
    <div>
      <PageHero
        image={IMG.facilitiesLobby}
        badge={t({ en: 'Inside Our Campus', bn: 'আমাদের ক্যাম্পাসে' })}
        title={t({ en: 'Hospital Facilities', bn: 'হাসপাতালের সুবিধাসমূহ' })}
        subtitle={t({
          en: 'Purpose-built spaces for healing — from modular operating theatres to family lounges.',
          bn: 'আরোগ্যের জন্য নির্মিত বিশেষ পরিবেশ — মডুলার অপারেটিং থিয়েটার থেকে ফ্যামিলি লাউঞ্জ পর্যন্ত।',
        })}
      />

      {/* Feature grid */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Facilities', bn: 'সুবিধাসমূহ' })}
              title={t({ en: 'Designed around patients and families', bn: 'রোগী ও পরিবারকে কেন্দ্র করে নকশা করা' })}
              subtitle={t({ en: 'Every space on our Gulshan campus is planned for clinical excellence and human comfort.', bn: 'গুলশান ক্যাম্পাসের প্রতিটি স্পেস ক্লিনিক্যাল দক্ষতা ও মানবিক আরাম মাথায় রেখে পরিকল্পিত।' })}
            />
          </motion.div>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div key={i} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 3) * 0.07 }} className="h-full">
                <Card className="card-lift overflow-hidden h-full p-0 gap-0 group">
                  <div className="relative img-zoom aspect-[16/10] bg-muted">
                    <Image src={f.image} alt={t(f.title)} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-display text-lg font-bold">{t(f.title)}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{t(f.body)}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Amenities + visitor info */}
      <section className="py-14 md:py-20 bg-muted/40">
        <div className="container-x grid lg:grid-cols-[3fr_2fr] gap-8 items-stretch">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Amenities', bn: 'অতিরিক্ত সুবিধা' })}
              title={t({ en: 'Thoughtful touches throughout', bn: 'সর্বত্র যত্নের ছোঁয়া' })}
            />
            <ul className="mt-7 grid sm:grid-cols-2 gap-x-6 gap-y-3.5">
              {AMENITIES.map((a, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
                  <span className="h-9 w-9 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
                    <a.icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="text-[14px] font-medium">{t(a.label)}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }} className="h-full">
            <Card className="card-lift h-full p-7 bg-primary text-primary-foreground border-0 rounded-3xl">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                <Clock3 className="w-4 h-4" aria-hidden="true" />{t({ en: 'Visitor Information', bn: 'ভিজিটর তথ্য' })}
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold text-white">{t({ en: 'Visiting hours', bn: 'ভিজিটিং আওয়ার' })}</h3>
              {hours ? (
                <p className="mt-3 text-[14.5px] leading-relaxed text-white/80">{hours}</p>
              ) : (
                <p className="mt-3 text-[14.5px] leading-relaxed text-white/80">
                  {t({ en: 'Outpatient: 8:00 AM – 9:00 PM daily. Emergency, ICU & Pharmacy: 24/7.', bn: 'আউটপেশেন্ট: প্রতিদিন সকাল ৮টা – রাত ৯টা। ইমার্জেন্সি, আইসিইউ ও ফার্মেসি: ২৪/৭।' })}
                </p>
              )}
              <div className="mt-5 border-t border-white/15 pt-5 space-y-2.5 text-[13.5px] text-white/75">
                <p className="flex items-start gap-2">
                  <BadgeCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                  {t({ en: 'ICU visiting follows each unit\u2019s policy — ask at the unit desk.', bn: 'আইসিইউ ভিজিট প্রতিটি ইউনিটের নীতি মেনে চলে — ইউনিট ডেস্কে জেনে নিন।' })}
                </p>
                <p className="flex items-start gap-2">
                  <BadgeCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                  {t({ en: 'After 8 PM, one attendant per patient in general wards.', bn: 'রাত ৮টার পর সাধারণ ওয়ার্ডে প্রতি রোগীর একজন এটেনডেন্ট।' })}
                </p>
                <p className="flex items-start gap-2">
                  <BadgeCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                  {t({ en: 'Children under 12 are welcome in lounges, not in critical units.', bn: '১২ বছরের নিচে শিশুরা লাউঞ্জে আসতে পারবেন, ক্রিটিক্যাল ইউনিটে নয়।' })}
                </p>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
