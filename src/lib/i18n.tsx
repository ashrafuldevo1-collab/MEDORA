'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { Lang, Bilingual } from '@/lib/types'

interface LanguageContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (b: Bilingual | undefined | null) => string
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (b) => b?.en ?? '',
})

const STORAGE_KEY = 'medora_lang'

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    const saved = (typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY)) as Lang | null
    if (saved === 'bn' || saved === 'en') setLangState(saved)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-lang', lang)
    root.setAttribute('lang', lang === 'bn' ? 'bn' : 'en')
  }, [lang])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try { window.localStorage.setItem(STORAGE_KEY, l) } catch {}
  }, [])

  const t = useCallback(
    (b: Bilingual | undefined | null): string => {
      if (!b) return ''
      return lang === 'bn' ? (b.bn || b.en || '') : (b.en || b.bn || '')
    },
    [lang]
  )

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}

// Weekday names, 0=Sunday
export const DAY_NAMES: Record<Lang, string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
}

export const DAY_SHORT: Record<Lang, string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
}

// Human date formatting that works for both languages
export function formatDate(dateStr: string, lang: Lang): string {
  try {
    const d = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''))
    if (isNaN(d.getTime())) return dateStr
    const day = d.getDate()
    const month = (lang === 'bn'
      ? ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর']
      : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'])[d.getMonth()]
    const weekday = DAY_NAMES[lang][d.getDay()]
    return `${weekday}, ${month} ${day}, ${d.getFullYear()}`
  } catch {
    return dateStr
  }
}

export function formatDateTime(iso: string, lang: Lang): string {
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return iso
    const date = formatDate(d.toISOString().slice(0, 10), lang)
    const time = d.toLocaleTimeString(lang === 'bn' ? 'bn-BD' : 'en-US', { hour: '2-digit', minute: '2-digit' })
    return `${date}, ${time}`
  } catch {
    return iso
  }
}

export function formatTime12(time: string): string {
  try {
    const [h, m] = time.split(':').map(Number)
    const ampm = h >= 12 ? 'PM' : 'AM'
    const hh = h % 12 === 0 ? 12 : h % 12
    return `${hh}:${String(m).padStart(2, '0')} ${ampm}`
  } catch {
    return time
  }
}

export function formatCurrency(amount: number, lang: Lang): string {
  const prefix = '৳'
  const formatted = amount.toLocaleString('en-US')
  return lang === 'bn' ? `${prefix}${formatted}` : `${prefix}${formatted}`
}
