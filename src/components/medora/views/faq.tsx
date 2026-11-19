'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { CalendarPlus, Receipt, HelpCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { IMG } from '@/lib/images'
import { useLanguage } from '@/lib/i18n'
import { PageHero } from '@/components/medora/ui'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const APPOINTMENT_FAQS = [
  {
    q: { en: 'Do I need to register to book an appointment?', bn: 'অ্যাপয়েন্টমেন্ট বুক করতে রেজিস্ট্রেশন লাগবে?' },
    a: {
      en: 'No registration is required. Search for a doctor, pick an open slot, and confirm with just your name and phone number — a booking reference is issued instantly.',
      bn: 'রেজিস্ট্রেশনের প্রয়োজন নেই। ডাক্তার খুঁজে খালি স্লট বেছে নিন এবং শুধু নাম ও ফোন নম্বর দিয়ে নিশ্চিত করুন — সাথে সাথেই একটি বুকিং রেফারেন্স তৈরি হয়ে যাবে।',
    },
  },
  {
    q: { en: 'How do I find my booking reference?', bn: 'আমার বুকিং রেফারেন্স কোথায় পাব?' },
    a: {
      en: 'Your reference (for example MDR-20250421-AB12) is shown on the confirmation screen and repeated in the confirmation message. You can also look it up any time on the Track Booking page with your phone number.',
      bn: 'আপনার রেফারেন্স (যেমন MDR-20250421-AB12) কনফার্মেশন স্ক্রিনে দেখানো হয় এবং কনফার্মেশন বার্তায়ও আসে। ট্র্যাক বুকিং পেজে ফোন নম্বর দিয়ে যেকোনো সময় খুঁজে নিতে পারেন।',
    },
  },
  {
    q: { en: 'Can I reschedule my appointment?', bn: 'অ্যাপয়েন্টমেন্টের সময় পরিবর্তন করা যাবে?' },
    a: {
      en: 'Yes. Open Track Booking, enter your reference and choose Reschedule. New dates and times depend on the doctor\u2019s availability, and the hospital confirms within a few hours.',
      bn: 'জি। ট্র্যাক বুকিং পেজে রেফারেন্স দিয়ে রিশিডিউল বেছে নিন। নতুন তারিখ ও সময় ডাক্তারের প্রাপ্যতার উপর নির্ভর করে এবং হাসপাতাল কয়েক ঘণ্টার মধ্যে নিশ্চিত করে।',
    },
  },
  {
    q: { en: 'What is the cancellation policy?', bn: 'বাতিলের নিয়ম কী?' },
    a: {
      en: 'Cancel free of charge up to 6 hours before your slot from the Track Booking page. Emergency departments never charge for cancelled bookings, and refundable package payments return to the original payment method within 5 business days.',
      bn: 'ট্র্যাক বুকিং পেজ থেকে সময়ের ৬ ঘণ্টা আগে পর্যন্ত বিনামূল্যে বাতিল করা যায়। ইমার্জেন্সি বিভাগে বাতিলে কোনো চার্জ নেই, আর প্যাকেজের ফেরতযোগ্য পেমেন্ট ৫ কর্মদিবসে মূল মাধ্যমে ফেরত যায়।',
    },
  },
  {
    q: { en: 'How does telemedicine work?', bn: 'টেলিমেডিসিন কীভাবে কাজ করে?' },
    a: {
      en: 'Choose a doctor offering video consultations and pick a VIDEO slot. A secure consultation link is shared before your appointment, and prescriptions are delivered digitally to your patient portal.',
      bn: 'ভিডিও কনসালটেশন দেন এমন ডাক্তার বেছে নিয়ে VIDEO স্লট নিন। অ্যাপয়েন্টমেন্টের আগে নিরাপদ লিংক শেয়ার করা হয় এবং প্রেসক্রিপশন ডিজিটালভাবে পেশেন্ট পোর্টালে পৌঁছে যায়।',
    },
  },
]

const HOSPITAL_FAQS = [
  {
    q: { en: 'What are the visiting hours?', bn: 'ভিজিটিং আওয়ার কখন?' },
    a: {
      en: 'Outpatient services run 8:00 AM to 9:00 PM daily. ICU visiting follows each unit\u2019s policy, and general wards allow one attendant per patient after 8 PM. Emergency, pharmacy and laboratory are open 24/7.',
      bn: 'আউটপেশেন্ট সেবা প্রতিদিন সকাল ৮টা থেকে রাত ৯টা পর্যন্ত। আইসিইউ ভিজিট প্রতিটি ইউনিটের নীতি মেনে চলে এবং সাধারণ ওয়ার্ডে রাত ৮টার পর প্রতি রোগীর একজন এটেনডেন্ট থাকতে পারেন। ইমার্জেন্সি, ফার্মেসি ও ল্যাব ২৪/৭ খোলা।',
    },
  },
  {
    q: { en: 'Which payment methods do you accept?', bn: 'কোন কোন পেমেন্ট মাধ্যম গ্রহণ করেন?' },
    a: {
      en: 'Cash, all major cards (Visa, Mastercard, Amex), bKash, Nagad and corporate panel billing for partner employers. Insurance pre-authorization is handled for you at the admission desk.',
      bn: 'নগদ, সব প্রধান কার্ড (ভিসা, মাস্টারকার্ড, অ্যামেক্স), বিকাশ, নগদ এবং পার্টনার প্রতিষ্ঠানের জন্য কর্পোরেট প্যানেল বিলিং। ইনস্যুরেন্স প্রি-অথরাইজেশন অ্যাডমিশন ডেস্ক আপনার হয়ে সামলায়।',
    },
  },
  {
    q: { en: 'Do you accept health insurance?', bn: 'হেলথ ইনস্যুরেন্স গ্রহণ করা হয়?' },
    a: {
      en: 'Yes. Cashless facilities are available with our network partners subject to your policy terms — see the Insurance page for the partner list and the full cashless claim process.',
      bn: 'জি। নেটওয়ার্ক পার্টনারদের সাথে পলিসির শর্ত অনুযায়ী ক্যাশলেস সুবিধা পাওয়া যায় — পার্টনার তালিকা ও সম্পূর্ণ ক্যাশলেস দাবি প্রক্রিয়ার জন্য ইনস্যুরেন্স পেজ দেখুন।',
    },
  },
  {
    q: { en: 'What should I do in an emergency?', bn: 'ইমার্জেন্সিতে কী করব?' },
    a: {
      en: 'Call the 24/7 emergency hotline immediately. An ALS ambulance with paramedics is dispatched within minutes, and the resuscitation bay is prepared before you arrive.',
      bn: 'সাথে সাথেই ২৪/৭ ইমার্জেন্সি হটলাইনে কল করুন। প্যারামেডিকসহ এএলএস অ্যাম্বুলেন্স কয়েক মিনিটেই রওনা হয় এবং আপনি পৌঁছানোর আগেই রিসাসিটেশন বে প্রস্তুত করা হয়।',
    },
  },
  {
    q: { en: 'Where can I see my medical records?', bn: 'আমার মেডিকেল রেকর্ড কোথায় দেখব?' },
    a: {
      en: 'In this demo portal, your appointment history is available in the Patient Portal. Clinical records, prescriptions and reports remain with the hospital and are handed over during your visits — the demo portal does not store clinical documents.',
      bn: 'এই ডেমো পোর্টালে অ্যাপয়েন্টমেন্ট ইতিহাস পেশেন্ট পোর্টালে পাওয়া যায়। ক্লিনিক্যাল রেকর্ড, প্রেসক্রিপশন ও রিপোর্ট হাসপাতালের কাছে থাকে এবং ভিজিটের সময় বুঝিয়ে দেওয়া হয় — ডেমো পোর্টাল ক্লিনিক্যাল ডকুমেন্ট সংরক্ষণ করে না।',
    },
  },
]

function FaqGroup({
  icon: Icon,
  title,
  items,
  prefix,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  items: { q: { en: string; bn: string }; a: { en: string; bn: string } }[]
  prefix: string
}) {
  const { t } = useLanguage()
  return (
    <Card className="rounded-3xl overflow-hidden p-0 gap-0">
      <div className="flex items-center gap-3 px-6 py-5 bg-primary text-primary-foreground">
        <span className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </span>
        <h2 className="font-display text-xl font-bold text-white">{title}</h2>
      </div>
      <CardContent className="p-4 md:p-6">
        <Accordion type="single" collapsible>
          {items.map((item, i) => (
            <AccordionItem key={i} value={`${prefix}-${i}`}>
              <AccordionTrigger className="text-[15px] font-medium leading-snug">{t(item.q)}</AccordionTrigger>
              <AccordionContent className="text-[14px] leading-relaxed text-muted-foreground">{t(item.a)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  )
}

export default function FaqView() {
  const { t } = useLanguage()

  return (
    <div>
      <PageHero
        image={IMG.aboutInterior}
        badge="MEDORA FAQ"
        title={t({ en: 'Frequently Asked Questions', bn: 'সাধারণ জিজ্ঞাসা' })}
        subtitle={t({
          en: 'Short answers to the questions we hear most — from booking to billing.',
          bn: 'বুকিং থেকে বিলিং — যেসব প্রশ্ন আমরা সবচেয়ে বেশি শুনি, তার সংক্ষিপ্ত উত্তর।',
        })}
      />

      <section className="py-14 md:py-20">
        <div className="container-x max-w-4xl space-y-8">
          <motion.div {...fadeUp} className="flex items-center gap-3 text-muted-foreground">
            <HelpCircle className="w-5 h-5 text-accent" aria-hidden="true" />
            <p className="text-[14.5px]">
              {t({ en: 'Still unsure? Our care coordinators are one call away.', bn: 'এখনো দ্বিধায় আছেন? আমাদের কেয়ার কোঅর্ডিনেটররা মাত্র এক কল দূরে।' })}
            </p>
          </motion.div>
          <motion.div {...fadeUp}>
            <FaqGroup
              icon={CalendarPlus}
              title={t({ en: 'Appointments', bn: 'অ্যাপয়েন্টমেন্ট' })}
              items={APPOINTMENT_FAQS}
              prefix="apt"
            />
          </motion.div>
          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.08 }}>
            <FaqGroup
              icon={Receipt}
              title={t({ en: 'Hospital & Billing', bn: 'হাসপাতাল ও বিলিং' })}
              items={HOSPITAL_FAQS}
              prefix="hosp"
            />
          </motion.div>
        </div>
      </section>
    </div>
  )
}
