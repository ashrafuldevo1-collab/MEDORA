'use client'

import React from 'react'
import { HeartPulse } from 'lucide-react'
import { A } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'

export function LogoMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <HeartPulse style={{ width: size * 0.52, height: size * 0.52 }} strokeWidth={2.2} />
    </span>
  )
}

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  const { t } = useLanguage()
  return (
    <A href="/" className="flex items-center gap-2.5 group" aria-label="MEDORA home">
      <LogoMark size={compact ? 36 : 42} className="transition-transform group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-[0.18em] text-lg ${light ? 'text-white' : 'text-primary dark:text-foreground'}`}>
          MEDORA
        </span>
        {!compact && (
          <span className={`text-[10px] tracking-[0.22em] uppercase mt-1 ${light ? 'text-white/60' : 'text-muted-foreground'}`}>
            {t({ en: 'Advanced Medical Center', bn: 'অ্যাডভান্সড মেডিকেল সেন্টার' })}
          </span>
        )}
      </span>
    </A>
  )
}
