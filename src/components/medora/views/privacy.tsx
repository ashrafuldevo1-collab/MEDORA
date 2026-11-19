'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck } from 'lucide-react'
import { useLanguage } from '@/lib/i18n'
import { IMG } from '@/lib/images'
import { PageHero, RenderParagraphs } from '@/components/medora/ui'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div {...fadeUp} className="border-l-2 border-accent/40 pl-6">
      <h2 className="font-display text-2xl font-bold text-foreground">{title}</h2>
      <div className="mt-3 text-muted-foreground">{children}</div>
    </motion.div>
  )
}

export default function PrivacyView() {
  const { t } = useLanguage()

  return (
    <div>
      <PageHero
        image={IMG.ctaBand}
        badge="MEDORA Privacy"
        title={t({ en: 'Privacy Policy', bn: 'গোপনীয়তা নীতি' })}
        subtitle={t({
          en: 'What we collect, what we never collect, and how your information is protected.',
          bn: 'আমরা কী সংগ্রহ করি, কী কখনোই সংগ্রহ করি না, এবং আপনার তথ্য কীভাবে সুরক্ষিত থাকে।',
        })}
      />

      <section className="py-14 md:py-20">
        <div className="container-x max-w-3xl space-y-12">
          <motion.div {...fadeUp} className="flex items-start gap-3.5">
            <span className="h-11 w-11 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'MEDORA respects your privacy. This policy explains, in plain language, how the MEDORA website handles the information you choose to share with us.\n\nMEDORA is a fictional portfolio hospital, and this website is a demonstration platform — the practices described here reflect how the demo operates.',
                bn: 'মেডোরা আপনার গোপনীয়তাকে মর্যাদা দেয়। এই নীতিটি সহজ ভাষায় ব্যাখ্যা করে মেডোরা ওয়েবসাইট আপনার শেয়ার করা তথ্য কীভাবে ব্যবহার করে।\n\nমেডোরা একটি কাল্পনিক পোর্টফোলিও হাসপাতাল এবং এই ওয়েবসাইট একটি ডেমনস্ট্রেশন প্ল্যাটফর্ম — এখানে বর্ণিত নিয়মগুলো ডেমোর প্রকৃত আচরণকেই প্রতিফলিত করে।',
              })}
            />
          </motion.div>

          <Section title={t({ en: 'Information we collect', bn: 'আমরা যা তথ্য সংগ্রহ করি' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'We collect only what you type into a form yourself: your name, phone number, email address and any message or appointment details you submit.\n\nWe do not ask for, verify or store any identity documents, and registration is not required to browse the website or book an appointment.',
                bn: 'আমরা কেবল সেই তথ্যই সংগ্রহ করি যা আপনি নিজে ফর্মে লিখেন: আপনার নাম, ফোন নম্বর, ইমেইল ঠিকানা এবং আপনার জমা দেওয়া বার্তা বা অ্যাপয়েন্টমেন্টের বিবরণ।\n\nআমরা কোনো পরিচয়পত্র চাই, যাচাই করি বা সংরক্ষণ করি না, এবং ওয়েবসাইট দেখা বা অ্যাপয়েন্টমেন্ট বুক করার জন্য রেজিস্ট্রেশনের প্রয়োজন নেই।',
              })}
            />
          </Section>

          <Section title={t({ en: 'What we never collect', bn: 'যা আমরা কখনোই সংগ্রহ করি না' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'No clinical records are stored on this demo platform. Diagnoses, prescriptions, lab reports, images and payment card details are never submitted through or kept by this website.\n\nClinical care and its documentation happen offline, at the hospital, under medical supervision.',
                bn: 'এই ডেমো প্ল্যাটফর্মে কোনো ক্লিনিক্যাল রেকর্ড সংরক্ষণ করা হয় না। রোগ নির্ণয়, প্রেসক্রিপশন, ল্যাব রিপোর্ট, ইমেজ বা পেমেন্ট কার্ডের তথ্য কখনো এই ওয়েবসাইটের মাধ্যমে জমা নেওয়া হয় না বা রাখা হয় না।\n\nক্লিনিক্যাল চিকিৎসা ও তার ডকুমেন্টেশন ঘটে হাসপাতালে, চিকিৎসকের তত্ত্বাবধানে, অফলাইনে।',
              })}
            />
          </Section>

          <Section title={t({ en: 'How your data is used', bn: 'আপনার তথ্য যেভাবে ব্যবহার হয়' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'Information you submit is used for three purposes only: scheduling and confirming your appointments, replying to your inquiries, and sending you service notifications related to your own bookings.\n\nYour details are never sold, rented or shared with advertisers, and no automated profiling or advertising tracking takes place on this platform.',
                bn: 'আপনার জমা দেওয়া তথ্য শুধু তিনটি কাজে ব্যবহৃত হয়: অ্যাপয়েন্টমেন্ট নির্ধারণ ও নিশ্চিত করা, আপনার জিজ্ঞাসার উত্তর দেওয়া, এবং আপনার নিজের বুকিং সংক্রান্ত সেবা বার্তা পাঠানো।\n\nআপনার তথ্য কখনো বিক্রি, ভাড়া দেওয়া বা বিজ্ঞাপনদাতাদের সাথে শেয়ার করা হয় না, এবং এই প্ল্যাটফর্মে কোনো অটোমেটেড প্রোফাইলিং বা বিজ্ঞাপন ট্র্যাকিং হয় না।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Cookies & local storage', bn: 'কুকি ও লোকাল স্টোরেজ' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'This website uses only the minimum browser storage needed to work: your language preference, your display theme, and a short session token for the patient portal.\n\nNo advertising cookies, analytics fingerprints or cross-site trackers are used anywhere on the site.',
                bn: 'এই ওয়েবসাইট চলার জন্য প্রয়োজনীয় সর্বনিম্ন ব্রাউজার স্টোরেজ ব্যবহার করে: আপনার ভাষা পছন্দ, প্রদর্শনের থিম এবং পেশেন্ট পোর্টালের জন্য একটি স্বল্পস্থায়ী সেশন টোকেন।\n\nসাইটের কোথাও বিজ্ঞাপন কুকি, অ্যানালিটিক্স ফিঙ্গারপ্রিন্ট বা ক্রস-সাইট ট্র্যাকার ব্যবহার করা হয় না।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Your rights', bn: 'আপনার অধিকার' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'You may ask us at any time to show, correct or delete the contact details you have submitted. Send your request through the contact form or the email listed below, and we will respond within one business day.\n\nYou may also ask for a copy of every appointment record linked to your phone number.',
                bn: 'আপনি যেকোনো সময় আপনার জমা দেওয়া যোগাযোগ তথ্য দেখতে, সংশোধন করতে বা মুছে ফেলতে আমাদের অনুরোধ করতে পারেন। যোগাযোগ ফর্ম বা নিচের ইমেইলে অনুরোধ পাঠান, আমরা এক কর্মদিবসের মধ্যে সাড়া দেব।\n\nআপনার ফোন নম্বরের সাথে সংযুক্ত প্রতিটি অ্যাপয়েন্টমেন্ট রেকর্ডের একটি কপিও চাইতে পারেন।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Data retention', bn: 'তথ্য সংরক্ষণ' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'Contact messages and appointment records are kept only as long as needed to serve you, and demo data is periodically reset.\n\nWhen you request deletion, your details are removed from the demo database without undue delay.',
                bn: 'যোগাযোগ বার্তা ও অ্যাপয়েন্টমেন্ট রেকর্ড কেবল প্রয়োজনের সময়কাল পর্যন্ত রাখা হয় এবং ডেমো ডেটা নিয়মিত রিসেট করা হয়।\n\nমুছে ফেলার অনুরোধ করলে অনাকাক্সিপ্ত বিলম্ব ছাড়াই আপনার তথ্য ডেমো ডেটাবেস থেকে মুছে ফেলা হয়।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Contact', bn: 'যোগাযোগ' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'For any privacy question or request, write to care@medora.health or use the contact page on this website.\n\nMEDORA — 77 Gulshan Avenue, Gulshan 2, Dhaka 1212, Bangladesh.',
                bn: 'গোপনীয়তা সংক্রান্ত যেকোনো প্রশ্ন বা অনুরোধে care@medora.health ঠিকানায় লিখুন অথবা এই ওয়েবসাইটের যোগাযোগ পেজ ব্যবহার করুন।\n\nমেডোরা — ৭৭ গুলশান এভিনিউ, গুলশান ২, ঢাকা ১২১২, বাংলাদেশ।',
              })}
            />
          </Section>

          <motion.p {...fadeUp} className="text-sm text-muted-foreground border-t border-border pt-6">
            {t({ en: 'Last updated: January 15, 2025.', bn: 'সর্বশেষ হালনাগাদ: ১৫ জানুয়ারি ২০২৫।' })}
          </motion.p>
        </div>
      </section>
    </div>
  )
}
