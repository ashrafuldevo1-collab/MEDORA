'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { FileText } from 'lucide-react'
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

export default function TermsView() {
  const { t } = useLanguage()

  return (
    <div>
      <PageHero
        image={IMG.ctaBand}
        badge="MEDORA Terms"
        title={t({ en: 'Terms of Use', bn: 'ব্যবহারের শর্তাবলি' })}
        subtitle={t({
          en: 'The ground rules for using the MEDORA website and its booking services.',
          bn: 'মেডোরা ওয়েবসাইট ও এর বুকিং সেবা ব্যবহারের মৌলিক নিয়মাবলি।',
        })}
      />

      <section className="py-14 md:py-20">
        <div className="container-x max-w-3xl space-y-12">
          <motion.div {...fadeUp} className="flex items-start gap-3.5">
            <span className="h-11 w-11 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </span>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'By browsing this website or submitting any form on it, you agree to these terms. Please read them once — they are short on purpose.\n\nWhere this document and any hospital staff instruction differ, the instruction given to you in person always takes precedence.',
                bn: 'এই ওয়েবসাইট ব্রাউজ করলে বা এখানে যেকোনো ফর্ম জমা দিলে আপনি এই শর্তাবলিতে সম্মত হচ্ছেন। অনুগ্রহ করে একবার পড়ে নিন — ইচ্ছাকৃতভাবেই এটি সংক্ষিপ্ত।\n\nএই নথি ও হাসপাতাল কর্মীর সরাসরি দেওয়া নির্দেশনার মধ্যে অমিল থাকলে ব্যক্তিগতভাবে দেওয়া নির্দেশনাই সর্বদা প্রাধান্য পাবে।',
              })}
            />
          </motion.div>

          <Section title={t({ en: 'Acceptance of terms', bn: 'শর্তাবলির স্বীকৃতি' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'Using the website means you accept these terms as written. If you do not agree with any part of them, please discontinue use and contact us by phone instead.\n\nWe may revise these terms as the demo evolves; the version published here is always the one that applies.',
                bn: 'এই ওয়েবসাইট ব্যবহারের অর্থ হলো আপনি লেখিত এই শর্তাবলি মেনে নিচ্ছেন। কোনো অংশে দ্বিমত থাকলে ব্যবহার বন্ধ করুন এবং পরিবর্তে ফোনে আমাদের সাথে যোগাযোগ করুন।\n\nডেমোর বিবর্তনের সাথে আমরা শর্তাবলি পরিমার্জন করতে পারি; এখানে প্রকাশিত সংস্করণই সর্বদা প্রযোজ্য।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Nature of this service', bn: 'এই সেবার প্রকৃতি' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'MEDORA is a fictional portfolio hospital, and this website is a demonstration platform. Content, statistics, insurance partners and accreditations are illustrative and must not be read as real medical or commercial claims.\n\nNothing on this site constitutes medical advice. For any health concern, consult a qualified physician in person.',
                bn: 'মেডোরা একটি কাল্পনিক পোর্টফোলিও হাসপাতাল এবং এই ওয়েবসাইট একটি ডেমনস্ট্রেশন প্ল্যাটফর্ম। বিষয়বস্তু, পরিসংখ্যান, ইনস্যুরেন্স পার্টনার ও স্বীকৃতিসমূহ চিত্রণমাত্র — এগুলোকে প্রকৃত চিকিৎসা বা বাণিজ্যিক দাবি হিসেবে নেওয়া যাবে না।\n\nএই সাইটের কোনো কিছুই চিকিৎসা পরামর্শ নয়। যেকোনো স্বাস্থ্য সমস্যায় যোগ্য চিকিৎসকের সাথে সরাসরি পরামর্শ করুন।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Appointment terms', bn: 'অ্যাপয়েন্টমেন্ট সংক্রান্ত শর্ত' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'A booking made online is a request. It becomes an appointment only once the hospital confirms it, and confirmation depends on the doctor\u2019s availability.\n\nPlease arrive 15 minutes early with your reference code. If you cannot attend, cancel or reschedule from the Track Booking page — cancellations are free up to 6 hours before the slot.\n\nRepeated no-shows may lead to the hospital declining future online bookings for the same phone number.',
                bn: 'অনলাইনে করা বুকিং একটি আবেদন মাত্র। হাসপাতাল নিশ্চিত করলেই তা অ্যাপয়েন্টমেন্টে পরিণত হয়, এবং নিশ্চিতকরণ ডাক্তারের প্রাপ্যতার উপর নির্ভরশীল।\n\nঅনুগ্রহ করে রেফারেন্স কোডসহ নির্ধারিত সময়ের ১৫ মিনিট আগে পৌঁছান। উপস্থিত থাকতে না পারলে ট্র্যাক বুকিং পেজ থেকে বাতিল বা রিশিডিউল করুন — সময়ের ৬ ঘণ্টা আগ পর্যন্ত বাতিল সম্পূর্ণ ফ্রি।\n\nবারবার অনুপস্থিত থাকলে একই ফোন নম্বরে ভবিষ্যৎ অনলাইন বুকিং আটকানো হতে পারে।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Limitation of liability', bn: 'দায়সীমা' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'This demo website is provided as-is. We do not guarantee uninterrupted availability, and technical errors in bookings or content may occur.\n\nTo the maximum extent permitted by law, MEDORA\u2019s liability arising from use of this website is limited to correcting the affected booking or information. Nothing here limits liability that cannot lawfully be limited.',
                bn: 'এই ডেমো ওয়েবসাইট যেমন আছে তেমনই দেওয়া হয়েছে। নিরবচ্ছিন্ন প্রাপ্যতার নিশ্চয়তা নেই, এবং বুকিং বা বিষয়বস্তুতে প্রযুক্তিগত ত্রুটি ঘটতে পারে।\n\nআইনের সর্বোচ্চ পরিসরে, এই ওয়েবসাইট ব্যবহারজনিত মেডোরার দায় সীমিত — আক্রান্ত বুকিং বা তথ্য সংশোধন করা পর্যন্ত। এখানে এমন কোনো দায় সীমিত করা হয়নি যা আইনত সীমিত করা যায় না।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Intellectual property', bn: 'মেধাস্বত্ব' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'The MEDORA name, wordmark, layout, copy and imagery on this website belong to their demo creators and may not be reproduced for commercial use without written permission.\n\nMedical illustrations and stock photography are used for demonstration only.',
                bn: 'মেডোরা নাম, ওয়ার্ডমার্ক, লেআউট, লেখা ও চিত্র এই ডেমোর নির্মাতাদের সম্পদ; লিখিত অনুমতি ছাড়া বাণিজ্যিক উদ্দেশ্যে পুনরুৎপাদন করা যাবে না।\n\nমেডিকেল চিত্র ও স্টক ফটোগ্রাফি কেবল প্রদর্শনীর উদ্দেশ্যে ব্যবহৃত।',
              })}
            />
          </Section>

          <Section title={t({ en: 'Governing note', bn: 'শাসন সংক্রান্ত নোট' })}>
            <RenderParagraphs
              className="text-[15px]"
              text={t({
                en: 'These terms are written with Dhaka, Bangladesh in mind and follow common local practice for demonstration purposes.\n\nBecause MEDORA is fictional, this document carries no legal force — it exists to show how a real hospital\u2019s terms page would read.',
                bn: 'এই শর্তাবলি ঢাকা, বাংলাদেশকে মাথায় রেখে লেখা এবং প্রদর্শনীর উদ্দেশ্যে স্থানীয় সাধারণ চর্চা অনুসরণ করে।\n\nমেডোরা কাল্পনিক হওয়ায় এই নথির কোনো আইনি প্রযোজ্যতা নেই — এটি কেবল দেখায় যে একটি বাস্তব হাসপাতালের শর্তাবলির পৃষ্ঠা কেমন হতে পারে।',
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
