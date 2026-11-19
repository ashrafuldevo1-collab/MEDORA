'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Siren, PhoneCall, HeartPulse, AlertTriangle, BadgeCheck, SearchX, Phone } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { A } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import { PageHero, SectionHeading, Loader, EmptyState } from '@/components/medora/ui'
import type { HealthcareService, SiteSettings } from '@/lib/types'
import { ServiceCard } from './services'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const RED_FLAGS = [
  {
    icon: HeartPulse,
    title: { en: 'Chest pain or pressure', bn: 'বুকে ব্যথা বা চাপ' },
    body: { en: 'Especially spreading to the arm, jaw or back with sweating.', bn: 'বিশেষত যা হাত, চোয়াল বা পিঠে ছড়িয়ে পড়ে এবং ঘামের সাথে থাকে।' },
  },
  {
    icon: AlertTriangle,
    title: { en: 'Stroke — act F.A.S.T.', bn: 'স্ট্রোক — দ্রুত চিনুন' },
    body: { en: 'Face drooping, Arm weakness, Speech difficulty, Time to call.', bn: 'মুখ বাঁকা হওয়া, হাত দুর্বলতা, কথা ঝাপসা — সাথে সাথেই কল করুন।' },
  },
  {
    icon: AlertTriangle,
    title: { en: 'Severe bleeding', bn: 'প্রবল রক্তক্ষরণ' },
    body: { en: 'Bleeding that does not stop with firm direct pressure.', bn: 'চাপ দিলেও যা বন্ধ হয় না এমন রক্তক্ষরণ।' },
  },
  {
    icon: HeartPulse,
    title: { en: 'Difficulty breathing', bn: 'শ্বাসকষ্ট' },
    body: { en: 'Shortness of breath at rest, gasping, or blue lips.', bn: 'বিশ্রামেও শ্বাস সংকট, হাঁপানি বা ঠোঁট নীলচে হওয়া।' },
  },
  {
    icon: AlertTriangle,
    title: { en: 'Unconsciousness', bn: 'অচেতন অবস্থা' },
    body: { en: 'No response to voice or touch after fainting or injury.', bn: 'অজ্ঞান হওয়া বা আঘাতের পর ডাকলে বা ছুঁয়ে কোনো প্রতিক্রিয়া না পাওয়া।' },
  },
  {
    icon: HeartPulse,
    title: { en: 'Seizures', bn: 'খিঁচুনি' },
    body: { en: 'A first seizure, or one lasting longer than five minutes.', bn: 'প্রথমবার খিঁচুনি, অথবা পাঁচ মিনিটের বেশি স্থায়ী খিঁচুনি।' },
  },
]

const FLOW = [
  {
    title: { en: 'Call the hotline', bn: 'হটলাইনে কল করুন' },
    body: { en: 'Our emergency coordinator captures the address and condition in under a minute.', bn: 'ইমার্জেন্সি কোঅর্ডিনেটর এক মিনিটের মধ্যে ঠিকানা ও অবস্থা নোট করেন।' },
  },
  {
    title: { en: 'ALS ambulance dispatched', bn: 'এএলএস অ্যাম্বুলেন্স ছুটে যায়' },
    body: { en: 'A GPS-tracked advanced life support unit with a paramedic crew leaves immediately.', bn: 'জিপিএস-ট্র্যাকড অ্যাডভান্সড লাইফ সাপোর্ট ইউনিট প্যারামেডিক ক্রুসহ তৎক্ষণাৎ রওনা হয়।' },
  },
  {
    title: { en: 'Resuscitation bay prepared', bn: 'রিসাসিটেশন বে প্রস্তুত' },
    body: { en: 'Emergency physicians are briefed en route and the bay is ready before arrival.', bn: 'যাত্রাপথে ইমার্জেন্সি চিকিৎসকদের ব্রিফ করা হয়, পৌঁছানোর আগেই বে প্রস্তুত থাকে।' },
  },
  {
    title: { en: 'Direct OT & ICU access', bn: 'সরাসরি ওটি ও আইসিইউ' },
    body: { en: 'Trauma, cardiac and stroke pathways bypass the queue straight to theatre or ICU.', bn: 'ট্র্রমা, কার্ডিয়াক ও স্ট্রোক পথে সারি এড়িয়ে সরাসরি থিয়েটার বা আইসিইউতে যাওয়া যায়।' },
  },
]

const FLEET = [
  { en: 'GPS-tracked ambulances with live ETAs', bn: 'জিপিএস-ট্র্যাকড অ্যাম্বুলেন্স, লাইভ সময়সূচিসহ' },
  { en: 'Tele-linked to emergency physicians throughout transport', bn: 'পরিবহনের পুরো সময় ইমার্জেন্সি চিকিৎসকদের সাথে টেলিমেডিসিন-সংযুক্ত' },
  { en: 'Onboard ventilator, defibrillator and monitoring', bn: 'অনবোর্ড ভেন্টিলেটর, ডিফিব্রিলেটর ও মনিটরিং' },
  { en: 'Trained paramedic crews on every unit', bn: 'প্রতিটি ইউনিটে প্রশিক্ষিত প্যারামেডিক ক্রু' },
]

export default function EmergencyView() {
  const { t } = useLanguage()
  const { data: settings } = useApiData<SiteSettings>('/api/settings')
  const { data: services, loading, error } = useApiData<HealthcareService[]>('/api/services')
  const emergencyPhone = settings?.emergencyPhone || '+880 1811 633 672'
  const tel = emergencyPhone.replace(/[^+\d]/g, '')
  const emergency = (services || []).filter((s) => s.isActive !== false && s.category === 'EMERGENCY')

  return (
    <div>
      <PageHero
        image={IMG.emergencyHero}
        badge={t({ en: 'Open 24/7', bn: '২৪/৭ খোলা' })}
        title={t({ en: 'Emergency Services', bn: 'ইমার্জেন্সি সেবা' })}
        subtitle={t({
          en: 'A resuscitation-ready team around the clock — door-to-doctor in under ten minutes.',
          bn: 'সারা রাত-দিন প্রস্তুত রিসাসিটেশন টিম — দরজা থেকে ডাক্তার, দশ মিনিটের কমে।',
        })}
      />

      {/* Alert band */}
      <section className="bg-rose-600 text-white">
        <div className="container-x py-8 flex flex-col md:flex-row items-start md:items-center gap-5">
          <div className="flex-1">
            <p className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.14em] text-[12px] text-white/85">
              <Siren className="w-4 h-4" aria-hidden="true" />{t({ en: 'Medical emergency?', bn: 'মেডিকেল ইমার্জেন্সি?' })}
            </p>
            <p className="mt-1.5 text-lg font-medium">
              {t({ en: 'Call now — door-to-doctor under 10 minutes.', bn: 'এখনই কল করুন — দরজা থেকে ডাক্তার, ১০ মিনিটের কম।' })}
            </p>
          </div>
          <a
            href={`tel:${tel}`}
            className="inline-flex items-center gap-3 rounded-2xl bg-white text-rose-700 px-6 py-3.5 font-display text-xl font-bold shadow-lg hover:bg-rose-50 transition-colors"
          >
            <PhoneCall className="w-6 h-6" aria-hidden="true" />
            {emergencyPhone}
          </a>
        </div>
      </section>

      {/* Red flags */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Red Flags', bn: 'সতর্ক লক্ষণ' })}
              title={t({ en: 'When to call immediately', bn: 'যখন সাথে সাথেই কল করবেন' })}
              subtitle={t({ en: 'If any of these appear, do not wait — every minute matters.', bn: 'এর কোনোটি দেখা দিলে অপেক্ষা নয় — প্রতিটি মিনিট গুরুত্বপূর্ণ।' })}
            />
          </motion.div>
          <div className="mt-10 grid sm:grid-cols-2 gap-4">
            {RED_FLAGS.map((f, i) => (
              <motion.div key={i} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 2) * 0.06 }} className="h-full">
                <Card className="card-lift h-full p-5 border-rose-200/70 bg-rose-500/[0.04]">
                  <div className="flex items-start gap-3.5">
                    <span className="shrink-0 h-10 w-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
                      <f.icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-semibold">{t(f.title)}</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{t(f.body)}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Response flow */}
      <section className="py-14 md:py-20 bg-muted/40">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Response Flow', bn: 'প্রতিক্রিয়া ধারা' })}
              title={t({ en: 'Four steps from call to care', bn: 'কল থেকে চিকিৎসা, চার ধাপে' })}
            />
          </motion.div>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FLOW.map((s, i) => (
              <motion.div key={i} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 4) * 0.07 }} className="h-full">
                <Card className="card-lift h-full p-6 relative">
                  <span className="font-display text-5xl font-bold text-accent/15" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-1 font-semibold text-[15px]">{t(s.title)}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t(s.body)}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Fleet */}
      <section className="py-14 md:py-20">
        <div className="container-x grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <motion.div {...fadeUp} className="relative img-zoom rounded-3xl overflow-hidden aspect-[16/11] bg-muted">
            <Image src={IMG.emergencyAmbulance} alt={t({ en: 'MEDORA ALS ambulance fleet', bn: 'মেডোরা এএলএস অ্যাম্বুলেন্স বহর' })} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </motion.div>
          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
            <SectionHeading
              eyebrow={t({ en: 'The Fleet', bn: 'অ্যাম্বুলেন্স বহর' })}
              title={t({ en: 'The hospital that arrives first', bn: 'যে হাসপাতাল সবার আগে পৌঁছায়' })}
              subtitle={t({ en: 'Advanced life support units stationed across Dhaka around the clock.', bn: 'সারা ঢাকায় ২৪ ঘণ্টা মোতায়েন অ্যাডভান্সড লাইফ সাপোর্ট ইউনিট।' })}
            />
            <ul className="mt-6 space-y-3">
              {FLEET.map((f, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[14.5px] text-foreground/85">
                  <BadgeCheck className="w-5 h-5 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                  {t(f)}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* EMERGENCY services grid */}
      <section className="py-14 md:py-20 bg-muted/40">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Emergency Capabilities', bn: 'ইমার্জেন্সি সক্ষমতা' })}
              title={t({ en: 'Emergency services we provide', bn: 'আমাদের ইমার্জেন্সি সেবাসমূহ' })}
            />
          </motion.div>
          <div className="mt-10">
            {loading ? (
              <Loader label={t({ en: 'Loading services…', bn: 'সেবাসমূহ লোড হচ্ছে…' })} />
            ) : error ? (
              <EmptyState
                icon={<SearchX className="w-8 h-8" />}
                title={t({ en: 'Could not load services', bn: 'সেবাসমূহ লোড করা যায়নি' })}
                message={error}
              />
            ) : emergency.length === 0 ? (
              <EmptyState
                title={t({ en: 'No emergency services listed yet', bn: 'এখনো কোনো ইমার্জেন্সি সেবা তালিকাভুক্ত নয়' })}
                message={t({ en: 'For immediate help, always call the emergency hotline.', bn: 'তাৎক্ষণিক সাহায্যের জন্য সর্বদা ইমার্জেন্সি হটলাইনে কল করুন।' })}
                action={
                  <Button asChild className="gap-2">
                    <a href={`tel:${tel}`}><Phone className="w-4 h-4" />{emergencyPhone}</a>
                  </Button>
                }
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {emergency.map((s, i) => (
                  <ServiceCard key={s.id} service={s} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Closing band */}
      <section className="bg-primary py-16 md:py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" aria-hidden="true">
          <Image src={IMG.emergencyTeam} alt="" fill sizes="100vw" className="object-cover" />
        </div>
        <div className="relative container-x">
          <motion.div {...fadeUp}>
            <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">
              <Siren className="w-4 h-4" aria-hidden="true" />{t({ en: '24/7 Emergency Hotline', bn: '২৪/৭ ইমার্জেন্সি হটলাইন' })}
            </span>
            <a href={`tel:${tel}`} className="mt-4 block font-display text-4xl sm:text-6xl font-bold text-white hover:text-accent transition-colors">
              {emergencyPhone}
            </a>
            <p className="mt-4 text-white/65 max-w-lg mx-auto text-[15px]">
              {t({ en: 'Save this number. In an emergency, minutes decide outcomes.', bn: 'এই নম্বরটি সংরক্ষণ করুন। ইমার্জেন্সিতে মিনিটই ফলাফল ঠিক করে।' })}
            </p>
            <div className="mt-7 flex justify-center gap-3">
              <Button asChild size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:text-white gap-2">
                <a href={`tel:${tel}`}><PhoneCall className="w-5 h-5" />{t({ en: 'Call Now', bn: 'এখনই কল করুন' })}</a>
              </Button>
              <Button asChild size="lg" className="gap-2">
                <A href="/contact">{t({ en: 'Find Us', bn: 'আমাদের খুঁজুন' })}</A>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
