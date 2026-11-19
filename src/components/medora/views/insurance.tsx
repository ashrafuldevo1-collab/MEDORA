'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ShieldCheck, Banknote, CreditCard, Smartphone, Building2, AlertTriangle, BadgeCheck } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useLanguage } from '@/lib/i18n'
import { IMG } from '@/lib/images'
import { PageHero, SectionHeading } from '@/components/medora/ui'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const INSURERS = [
  { name: 'Green Shield Life', desc: { en: 'Cashless network partner', bn: 'ক্যাশলেস নেটওয়ার্ক পার্টনার' } },
  { name: 'Delta Insurance', desc: { en: 'Inpatient & surgical cover', bn: 'ইনপেশেন্ট ও সার্জিক্যাল কভার' } },
  { name: 'Pragati Life', desc: { en: 'Health rider accepted', bn: 'হেলথ রাইডার গ্রহণযোগ্য' } },
  { name: 'MetLife', desc: { en: 'Group medical policies', bn: 'গ্রুপ মেডিকেল পলিসি' } },
  { name: 'BlueCross International', desc: { en: 'International & expat plans', bn: 'আন্তর্জাতিক ও এক্সপ্যাট প্ল্যান' } },
  { name: 'TravelMed Global', desc: { en: 'Travel & medical evacuation', bn: 'ট্রাভেল ও মেডিকেল ইভাকুয়েশন' } },
  { name: 'Corporate Health Partners', desc: { en: 'Employee panel billing', bn: 'এমপ্লয়ি প্যানেল বিলিং' } },
  { name: 'MedSave TPA', desc: { en: 'Third-party administration', bn: 'থার্ড-পার্টি অ্যাডমিনিস্ট্রেশন' } },
]

const PAYMENTS = [
  {
    icon: Banknote,
    title: { en: 'Cash', bn: 'নগদ টাকা' },
    body: { en: 'Accepted at all billing counters with instant receipts.', bn: 'সব বিলিং কাউন্টারে গ্রহণযোগ্য, সাথে সাথেই রসিদ।' },
  },
  {
    icon: CreditCard,
    title: { en: 'Cards', bn: 'কার্ড' },
    body: { en: 'Visa, Mastercard and Amex accepted across the campus.', bn: 'ক্যাম্পাস জুড়ে ভিসা, মাস্টারকার্ড ও অ্যামেক্স গ্রহণযোগ্য।' },
  },
  {
    icon: Smartphone,
    title: { en: 'bKash & Nagad', bn: 'বিকাশ ও নগদ' },
    body: { en: 'Mobile wallets supported at counters and for online billing.', bn: 'কাউন্টার ও অনলাইন বিলিংয়ে মোবাইল ওয়ালেট সমর্থিত।' },
  },
  {
    icon: Building2,
    title: { en: 'Corporate billing', bn: 'কর্পোরেট বিলিং' },
    body: { en: 'Monthly panel billing for partner employers and their families.', bn: 'পার্টনার প্রতিষ্ঠান ও তাদের পরিবারের জন্য মাসিক প্যানেল বিলিং।' },
  },
]

const CLAIM_STEPS = [
  {
    title: { en: 'Present your insurance card', bn: 'ইনস্যুরেন্স কার্ড জমা দিন' },
    body: { en: 'Show your card and policy details at the admission desk.', bn: 'অ্যাডমিশন ডেস্কে কার্ড ও পলিসির তথ্য দেখান।' },
  },
  {
    title: { en: 'We verify eligibility', bn: 'আমরা এলিজিবিলিটি যাচাই করি' },
    body: { en: 'Our billing desk confirms coverage directly with the insurer.', bn: 'আমাদের বিলিং ডেস্ক ইনস্যুরারের সাথে সরাসরি কভারেজ নিশ্চিত করে।' },
  },
  {
    title: { en: 'Pre-authorization approved', bn: 'প্রি-অথরাইজেশন অনুমোদন' },
    body: { en: 'Most authorizations are cleared within hours for inpatient care.', bn: 'ইনপেশেন্ট সেবার জন্য বেশিরভাগ অনুমোদন কয়েক ঘণ্টায় সম্পন্ন হয়।' },
  },
  {
    title: { en: 'Pay only uncovered items', bn: 'শুধু অনাবৃত খাত পরিশোধ করুন' },
    body: { en: 'At discharge you settle only copays and non-covered services.', bn: 'ডিসচার্জে শুধু কো-পে ও অনাবৃত সেবার বিল পরিশোধ করেন।' },
  },
]

const FAQ_ITEMS = [
  {
    q: { en: 'Do you accept cashless for emergency care?', bn: 'ইমার্জেন্সিতে ক্যাশলেস গ্রহণ করা হয়?' },
    a: {
      en: 'Yes. Emergency treatment begins first; our billing desk starts the cashless approval with your insurer in parallel, within policy rules.',
      bn: 'জি। ইমার্জেন্সি চিকিৎসা প্রথমেই শুরু হয়; আমাদের বিলিং ডেস্ক পলিসির নিয়ম মেনে সমান্তরালে ইনস্যুরারের কাছে ক্যাশলেস অনুমোদন শুরু করে।',
    },
  },
  {
    q: { en: 'What documents do I need for a cashless claim?', bn: 'ক্যাশলেস দাবির জন্য কোন ডকুমেন্ট প্রয়োজন?' },
    a: {
      en: 'Your insurance card, a photo ID, the policy number and any employer referral letter if the policy is corporate.',
      bn: 'আপনার ইনস্যুরেন্স কার্ড, একটি ছবিযুক্ত পরিচয়পত্র, পলিসি নম্বর এবং কর্পোরেট পলিসি হলে প্রতিষ্ঠানের রেফারেল চিঠি।',
    },
  },
  {
    q: { en: 'Are consultation fees covered by insurance?', bn: 'পরামর্শ ফি কি ইনস্যুরেন্সে কভার হয়?' },
    a: {
      en: 'It depends on your policy. Outpatient consultation is usually a covered outpatient benefit or a self-pay item — our desk will confirm before billing.',
      bn: 'এটি আপনার পলিসির উপর নির্ভরশীল। আউটপেশেন্ট পরামর্শ সাধারণত কভার করা হয় অথবা স্ব-পরিশোধযোগ্য — বিলিংয়ের আগে আমাদের ডেস্ক নিশ্চিত করবে।',
    },
  },
]

export default function InsuranceView() {
  const { t } = useLanguage()

  return (
    <div>
      <PageHero
        image={IMG.insuranceMain}
        badge={t({ en: 'Billing & Coverage', bn: 'বিলিং ও কভারেজ' })} 
        title={t({ en: 'Insurance Information', bn: 'ইনস্যুরেন্স তথ্য' })}
        subtitle={t({
          en: 'Cashless facilities, payment options and a claims process designed to stay out of your way.',
          bn: 'ক্যাশলেস সুবিধা, পেমেন্ট অপশন এবং এমন দাবি প্রক্রিয়া যা আপনার চিকিৎসায় বাধা হয়ে দাঁড়ায় না।',
        })}
      />

      {/* Accepted coverage */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Network Partners', bn: 'নেটওয়ার্ক পার্টনার' })}
              title={t({ en: 'Accepted coverage', bn: 'গ্রহণযোগ্য কভারেজ' })}
              subtitle={t({ en: 'Cashless and reimbursement support is available with the following partner programs.', bn: 'নিম্নোক্ত পার্টনার প্রোগ্রামের সাথে ক্যাশলেস ও রিইম্বার্সমেন্ট সহায়তা পাওয়া যায়।' })}
            />
          </motion.div>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {INSURERS.map((ins, i) => (
              <motion.div key={ins.name} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 4) * 0.05 }} className="h-full">
                <Card className="card-lift h-full p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="h-10 w-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-600 px-2 py-0.5">
                      {t({ en: 'Demo', bn: 'ডেমো' })}
                    </span>
                  </div>
                  <h3 className="mt-3.5 font-semibold text-[15px]">{ins.name}</h3>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">{t(ins.desc)}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment modes */}
      <section className="py-14 md:py-20 bg-muted/40">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Payment Modes', bn: 'পেমেন্ট মাধ্যম' })}
              title={t({ en: 'Pay the way that suits you', bn: 'যেভাবে সুবিধা, সেভাবেই পরিশোধ করুন' })}
            />
          </motion.div>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PAYMENTS.map((p, i) => (
              <motion.div key={i} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 4) * 0.06 }} className="h-full">
                <Card className="card-lift h-full p-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/5 text-primary">
                    <p.icon className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-semibold">{t(p.title)}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{t(p.body)}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Cashless claims timeline */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Cashless Claims', bn: 'ক্যাশলেস দাবি' })}
              title={t({ en: 'How cashless claims work', bn: 'ক্যাশলেস দাবি কীভাবে কাজ করে' })}
              subtitle={t({ en: 'Four steps, handled mostly by our billing desk — not by you.', bn: 'চার ধাপ — যার বেশিরভাগই আমাদের বিলিং ডেস্ক সামলায়, আপনাকে নয়।' })}
            />
          </motion.div>
          <div className="mt-10 max-w-3xl border-l-2 border-accent/40 pl-8 space-y-8">
            {CLAIM_STEPS.map((s, i) => (
              <motion.div key={i} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} className="relative">
                <span className="absolute -left-[43px] top-0 h-8 w-8 rounded-full bg-accent text-accent-foreground text-[13px] font-bold flex items-center justify-center shadow" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="font-semibold text-[15px]">{t(s.title)}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground max-w-xl">{t(s.body)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage FAQ */}
      <section className="py-14 md:py-20 bg-muted/40">
        <div className="container-x max-w-3xl">
          <motion.div {...fadeUp}>
            <SectionHeading
              center
              eyebrow={t({ en: 'Coverage FAQ', bn: 'কভারেজ সম্পর্কিত প্রশ্ন' })}
              title={t({ en: 'Billing questions, answered', bn: 'বিলিং সংক্রান্ত প্রশ্নের উত্তর' })}
            />
          </motion.div>
          <motion.div {...fadeUp} className="mt-9">
            <Card className="p-2 rounded-2xl">
              <Accordion type="single" collapsible className="px-3">
                {FAQ_ITEMS.map((item, i) => (
                  <AccordionItem key={i} value={`ins-${i}`}>
                    <AccordionTrigger className="text-[15px] font-medium">{t(item.q)}</AccordionTrigger>
                    <AccordionContent className="text-[14px] leading-relaxed text-muted-foreground">{t(item.a)}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Demo disclaimer */}
      <section className="pb-14 md:pb-20">
        <div className="container-x max-w-4xl">
          <motion.div {...fadeUp}>
            <Alert className="rounded-2xl border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-5 h-5" />
              <AlertTitle>{t({ en: 'Demo disclaimer', bn: 'ডেমো সতর্কতা' })}</AlertTitle>
              <AlertDescription>
                {t({
                  en: 'MEDORA is a fictional portfolio hospital; the insurance names above are illustrative and no real agreements exist.',
                  bn: 'মেডোরা একটি কাল্পনিক পোর্টফোলিও হাসপাতাল; উপরের ইনস্যুরেন্স প্রতিষ্ঠানের নামগুলো চিত্রণমাত্র এবং বাস্তব কোনো চুক্তি নেই।',
                })}
              </AlertDescription>
            </Alert>
            <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
              <BadgeCheck className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              {t({ en: 'Our billing desk is happy to verify your actual policy over the phone.', bn: 'আমাদের বিলিং ডেস্ক ফোনেই আপনার প্রকৃত পলিসি যাচাই করতে প্রস্তুত।' })}
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
