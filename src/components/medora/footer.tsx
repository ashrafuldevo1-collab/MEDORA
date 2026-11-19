'use client'

import React from 'react'
import { Facebook, Twitter, Instagram, Youtube, Linkedin, MapPin, Phone, Mail, Clock3, Siren, ArrowRight } from 'lucide-react'
import { Logo } from '@/components/medora/logo'
import { A, useActivePath } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import type { Department, SiteSettings } from '@/lib/types'

export function Footer() {
  const { t } = useLanguage()
  const active = useActivePath()
  const { data: departments } = useApiData<Department[]>('/api/departments')
  const { data: settings } = useApiData<SiteSettings>('/api/settings')

  const address = settings?.addressEn || '77 Gulshan Avenue, Dhaka 1212, Bangladesh'
  const phone = settings?.contactPhone || '+880 2 5500 1234'
  const emergencyPhone = settings?.emergencyPhone || '+880 1811-MEDORA'
  const email = settings?.contactEmail || 'care@medora.health'
  const hours = settings?.openingHoursEn || 'Outpatient: 8:00 AM - 9:00 PM, Daily · Emergency: 24/7'

  const quickLinks = [
    { href: '/', label: { en: 'Home', bn: 'হোম' } },
    { href: '/about', label: { en: 'About Hospital', bn: 'হাসপাতাল সম্পর্কে' } },
    { href: '/doctors', label: { en: 'Our Doctors', bn: 'আমাদের ডাক্তারগণ' } },
    { href: '/appointment', label: { en: 'Book Appointment', bn: 'অ্যাপয়েন্টমেন্ট বুকিং' } },
    { href: '/patient', label: { en: 'Patient Portal', bn: 'পেশেন্ট পোর্টাল' } },
    { href: '/track', label: { en: 'Track Appointment', bn: 'অ্যাপয়েন্টমেন্ট ট্র্যাক' } },
    { href: '/packages', label: { en: 'Health Packages', bn: 'স্বাস্থ্য প্যাকেজ' } },
    { href: '/faq', label: { en: 'FAQ', bn: 'সাধারণ প্রশ্ন' } },
  ]

  const socials = [
    { icon: Facebook, href: settings?.socialFacebook || '#', label: 'Facebook' },
    { icon: Instagram, href: settings?.socialInstagram || '#', label: 'Instagram' },
    { icon: Twitter, href: settings?.socialTwitter || '#', label: 'Twitter' },
    { icon: Youtube, href: settings?.socialYoutube || '#', label: 'YouTube' },
    { icon: Linkedin, href: settings?.socialLinkedin || '#', label: 'LinkedIn' },
  ]

  return (
    <footer className="mt-auto bg-[#0b2545] dark:bg-[#0b1626] text-white/75">
      <div className="container-x py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo light />
            <p className="mt-4 text-sm leading-relaxed text-white/60 max-w-sm">
              {t({
                en: 'MEDORA Advanced Medical Center delivers internationally benchmarked, compassionate healthcare — 40+ specialties, world-class diagnostics and a 24/7 emergency response team.',
                bn: 'মেডোরা অ্যাডভান্সড মেডিকেল সেন্টার আন্তর্জাতিক মানের, সহানুভূতিশীল স্বাস্থ্যসেবা দেয় — ৪০+ বিশেষত্ব, বিশ্বমানের ডায়াগনস্টিকস এবং ২৪/৭ ইমার্জেন্সি টিম।',
              })}
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="h-9 w-9 rounded-lg bg-white/8 hover:bg-accent text-white/80 hover:text-white inline-flex items-center justify-center transition-colors"
                >
                  <s.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">{t({ en: 'Quick Links', bn: 'দ্রুত লিংক' })}</h3>
            <ul className="space-y-2.5">
              {quickLinks.map((l) => (
                <li key={l.href}>
                  <A href={l.href} className={`text-[13.5px] hover:text-white transition-colors inline-flex items-center gap-1.5 ${active === l.href ? 'text-accent' : ''}`}>
                    <ArrowRight className="w-3 h-3 text-accent/70" />{t(l.label)}
                  </A>
                </li>
              ))}
            </ul>
          </div>

          {/* Departments */}
          <div className="lg:col-span-3">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">{t({ en: 'Departments', bn: 'বিভাগসমূহ' })}</h3>
            <ul className="space-y-2.5">
              {(departments || []).slice(0, 7).map((d) => (
                <li key={d.id}>
                  <A href={`/departments/${d.slug}`} className="text-[13.5px] hover:text-white transition-colors inline-flex items-center gap-1.5">
                    <ArrowRight className="w-3 h-3 text-accent/70" />{t({ en: d.nameEn, bn: d.nameBn })}
                  </A>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">{t({ en: 'Contact & Hours', bn: 'যোগাযোগ ও সময়' })}</h3>
            <ul className="space-y-3.5 text-[13.5px]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span>{t({ en: address, bn: settings?.addressBn || address })}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span>{t({ en: phone, bn: phone })}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Siren className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                <span>{t({ en: 'Emergency', bn: 'ইমার্জেন্সি' })}: <span className="text-white font-semibold">{emergencyPhone}</span></span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span>{email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock3 className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span>{t({ en: hours, bn: settings?.openingHoursBn || hours })}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/50">
          <p>© {new Date().getFullYear()} MEDORA {t({ en: '— Advanced Medical Center. All rights reserved.', bn: '— অ্যাডভান্সড মেডিকেল সেন্টার। সর্বস্বত্ব সংরক্ষিত।' })}</p>
          <div className="flex items-center gap-5">
            <A href="/privacy" className="hover:text-white transition-colors">{t({ en: 'Privacy Policy', bn: 'গোপনীয়তা নীতি' })}</A>
            <A href="/terms" className="hover:text-white transition-colors">{t({ en: 'Terms & Conditions', bn: 'শর্তাবলী' })}</A>
            <span className="text-white/35">Crafted by <span className="text-white/60 font-medium">7one Studio</span></span>
          </div>
        </div>
      </div>
    </footer>
  )
}
