'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Info, CalendarPlus, BadgeCheck, SearchX, FlaskConical, Radiation, Waves } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { A } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import { PageHero, SectionHeading, Loader, EmptyState } from '@/components/medora/ui'
import type { HealthcareService } from '@/lib/types'
import { ServiceCard } from './services'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const EQUIPMENT = [
  {
    image: IMG.diagnosticsMri,
    icon: Radiation,
    title: { en: '3-Tesla MRI', bn: '৩ টেসলা এমআরআই' },
    specs: {
      en: [
        'High-resolution neuro, spine and joint imaging',
        'Wide-bore design for a calmer, quieter scan',
        'Same-day radiologist-reviewed reports',
      ],
      bn: [
        'নিউরো, স্পাইন ও জয়েন্টের উচ্চ-রেজোলিউশন ইমেজিং',
        'ওয়াইড-বোর ডিজাইনে শান্ত ও নীরব স্ক্যান',
        'রেডিওলজিস্ট-পর্যালোচিত সমকালীন রিপোর্ট',
      ],
    },
  },
  {
    image: IMG.diagnosticsCt,
    icon: Waves,
    title: { en: '128-slice CT Scanner', bn: '১২৮-স্লাইস সিটি স্ক্যানার' },
    specs: {
      en: [
        'Ultra-fast cardiac and chest scanning',
        'Low-dose protocols for patient safety',
        '3D reconstruction for surgical planning',
      ],
      bn: [
        'অতি-দ্রুত কার্ডিয়াক ও বুকের স্ক্যান',
        'রোগীর নিরাপত্তায় লো-ডোজ প্রটোকল',
        'সার্জিক্যাল পরিকল্পনায় 3D রিকনস্ট্রাকশন',
      ],
    },
  },
  {
    image: IMG.diagnosticsLab,
    icon: FlaskConical,
    title: { en: 'Fully Automated Laboratory', bn: 'সম্পূর্ণ অটোমেটেড ল্যাবরেটরি' },
    specs: {
      en: [
        'Barcoded samples with zero manual handling',
        'Biochemistry, pathology and microbiology wings',
        'Secure online report delivery',
      ],
      bn: [
        'বারকোডেড নমুনা, হাতে-করা হ্যান্ডলিং নেই',
        'বায়োকেমিস্ট্রি, প্যাথলজি ও মাইক্রোবায়োলজি উইং',
        'নিরাপদ অনলাইন রিপোর্ট ডেলিভারি',
      ],
    },
  },
]

export default function DiagnosticsView() {
  const { t, lang } = useLanguage()
  const { data: services, loading, error } = useApiData<HealthcareService[]>('/api/services')
  const diagnostic = (services || []).filter((s) => s.isActive !== false && s.category === 'DIAGNOSTIC')

  return (
    <div>
      <PageHero
        image={IMG.diagnosticsHero}
        badge={t({ en: 'Precision Imaging & Labs', bn: 'নির্ভুল ইমেজিং ও ল্যাব' })}
        title={t({ en: 'Diagnostic Services', bn: 'ডায়াগনস্টিক সেবা' })}
        subtitle={t({
          en: 'Advanced imaging and a fully automated laboratory — accurate answers, faster.',
          bn: 'অত্যাধুনিক ইমেজিং ও সম্পূর্ণ অটোমেটেড ল্যাবরেটরি — নির্ভুল উত্তর, আরও দ্রুত।',
        })}
      />

      {/* Equipment showcase */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Our Technology', bn: 'আমাদের প্রযুক্তি' })}
              title={t({ en: 'Machines that see what symptoms hide', bn: 'যেসব যন্ত্র লক্ষণের আড়ালের কথা দেখে' })}
              subtitle={t({ en: 'Invested once, calibrated daily, reviewed by senior radiologists on every study.', bn: 'একবার বিনিয়োগ, প্রতিদিন ক্যালিব্রেশন, প্রতিটি স্টাডি সিনিয়র রেডিওলজিস্টের পর্যালোচনায়।' })}
            />
          </motion.div>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {EQUIPMENT.map((e, i) => (
              <motion.div key={i} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 3) * 0.08 }} className="h-full">
                <Card className="card-lift overflow-hidden h-full p-0 gap-0 group">
                  <div className="relative img-zoom aspect-[16/10] bg-muted">
                    <Image src={e.image} alt={t(e.title)} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                  </div>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <span className="h-10 w-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                        <e.icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-lg font-bold leading-snug">{t(e.title)}</h3>
                    </div>
                    <ul className="mt-4 space-y-2">
                      {(lang === 'bn' ? e.specs.bn : e.specs.en).map((spec, j) => (
                        <li key={j} className="flex items-start gap-2 text-[13px] text-muted-foreground">
                          <BadgeCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                          {spec}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Ultrasound strip */}
      <section className="pb-14 md:pb-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <Card className="overflow-hidden p-0 gap-0 rounded-3xl">
              <div className="grid md:grid-cols-[3fr_2fr] items-stretch">
                <div className="relative min-h-[220px] md:min-h-[280px] bg-muted img-zoom">
                  <Image src={IMG.diagnosticsUltrasound} alt={t({ en: 'Ultrasound suite', bn: 'আল্ট্রাসাউন্ড সুইট' })} fill sizes="(max-width: 768px) 100vw, 60vw" className="object-cover" />
                </div>
                <CardContent className="p-7 md:p-9 flex flex-col justify-center bg-muted/40">
                  <span className="inline-flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                    <Waves className="w-4 h-4" aria-hidden="true" />{t({ en: 'Ultrasound Suite', bn: 'আল্ট্রাসাউন্ড সুইট' })}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold">{t({ en: '4D Ultrasound & Doppler', bn: '4D আল্ট্রাসাউন্ড ও ডপলার' })}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                    {t({
                      en: 'Obstetric scans, vascular doppler and abdominal imaging in a calm, private suite — with obstetricians on hand to explain every frame.',
                      bn: 'প্রসূতি স্ক্যান, ভাস্কুলার ডপলার ও অ্যাবডমিনাল ইমেজিং — শান্ত, ব্যক্তিগত সুইটে; প্রসূতি বিশেষজ্ঞরা প্রতিটি ছবি ব্যাখ্যা করেন।',
                    })}
                  </p>
                </CardContent>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* DIAGNOSTIC services from API */}
      <section className="py-14 md:py-20 bg-muted/40">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Tests & Scans', bn: 'পরীক্ষা ও স্ক্যান' })}
              title={t({ en: 'Diagnostic services at MEDORA', bn: 'মেডোরার ডায়াগনস্টিক সেবাসমূহ' })}
              subtitle={t({ en: 'Every study below is reviewed by a consultant radiologist before release.', bn: 'নিচের প্রতিটি পরীক্ষা রিপোর্ট প্রকাশের আগে কনসালট্যান্ট রেডিওলজিস্ট পর্যালোচনা করেন।' })}
            />
          </motion.div>
          <div className="mt-10">
            {loading ? (
              <Loader label={t({ en: 'Loading diagnostic services…', bn: 'ডায়াগনস্টিক সেবা লোড হচ্ছে…' })} />
            ) : error ? (
              <EmptyState
                icon={<SearchX className="w-8 h-8" />}
                title={t({ en: 'Could not load services', bn: 'সেবাসমূহ লোড করা যায়নি' })}
                message={error}
              />
            ) : diagnostic.length === 0 ? (
              <EmptyState
                title={t({ en: 'No diagnostic services listed yet', bn: 'এখনো কোনো ডায়াগনস্টিক সেবা তালিকাভুক্ত নয়' })}
                message={t({ en: 'Please check back soon or call our laboratory desk.', bn: 'শীঘ্রই আবার দেখুন অথবা আমাদের ল্যাব ডেস্কে কল করুন।' })}
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {diagnostic.map((s, i) => (
                  <ServiceCard key={s.id} service={s} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Info alert + CTA */}
      <section className="py-14 md:py-20">
        <div className="container-x max-w-4xl">
          <motion.div {...fadeUp}>
            <Alert className="rounded-2xl border-accent/30 bg-accent/5">
              <Info className="w-5 h-5 text-accent" />
              <AlertTitle>{t({ en: 'Fast, reviewed answers', bn: 'দ্রুত ও পর্যালোচিত উত্তর' })}</AlertTitle>
              <AlertDescription>
                {t({
                  en: 'Same-day reports for most tests; every scan is reviewed by a senior radiologist before it reaches you.',
                  bn: 'বেশিরভাগ পরীক্ষার রিপোর্ট একই দিনে; আপনার হাতে পৌঁছানোর আগে প্রতিটি স্ক্যান সিনিয়র রেডিওলজিস্ট পর্যালোচনা করেন।',
                })}
              </AlertDescription>
            </Alert>
            <div className="mt-8 text-center">
              <Button asChild size="lg" className="gap-2">
                <A href="/packages"><CalendarPlus className="w-5 h-5" />{t({ en: 'Book a health check', bn: 'হেলথ চেক বুক করুন' })}</A>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
