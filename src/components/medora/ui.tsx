'use client'

import React from 'react'
import {
  Stethoscope, HeartPulse, Brain, Bone, Baby, Activity, Pill, Eye, Ear, ScanLine,
  FlaskConical, Syringe, Microscope, ShieldPlus, Ambulance, BedDouble, Dna, Droplet,
  HandHeart, Radiation, Waves, Sparkles, ClipboardPlus,
  UserRoundPlus, CircuitBoard, Apple, Dumbbell, Leaf, Ribbon, Thermometer, Cross,
  Bandage, Smile, CircleDot, TestTubes, HeartHandshake, ScanFace,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  Stethoscope, HeartPulse, Brain, Bone, Baby, Activity, Pill, Eye, Ear, ScanLine,
  FlaskConical, Syringe, Microscope, ShieldPlus, Ambulance, BedDouble, Dna, Droplet,
  HandHeart, Radiation, Waves, Sparkles, ClipboardPlus, UserRoundPlus, CircuitBoard,
  Apple, Dumbbell, Leaf, Ribbon, Thermometer, Cross, Bandage, Smile, CircleDot,
  TestTubes, HeartHandshake, ScanFace,
}

/** Render a lucide icon by string name (from DB), with safe fallback */
export function MedIcon({ name, className, strokeWidth = 1.8 }: { name?: string; className?: string; strokeWidth?: number }) {
  const Icon = (name && ICONS[name]) || Stethoscope
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  center = false,
  light = false,
  className = '',
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  center?: boolean
  light?: boolean
  className?: string
}) {
  return (
    <div className={`${center ? 'text-center mx-auto' : ''} max-w-2xl ${className}`}>
      {eyebrow && (
        <span className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] ${light ? 'text-accent' : 'text-accent'}`}>
          <span className="h-px w-6 bg-accent inline-block" aria-hidden="true" />
          {eyebrow}
          {center && <span className="h-px w-6 bg-accent inline-block" aria-hidden="true" />}
        </span>
      )}
      <h2 className={`font-display text-3xl sm:text-4xl font-bold mt-3 leading-tight ${light ? 'text-white' : 'text-foreground'}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-3 text-[15px] leading-relaxed ${light ? 'text-white/70' : 'text-muted-foreground'}`}>{subtitle}</p>
      )}
    </div>
  )
}

export function PageHero({
  image,
  title,
  subtitle,
  badge,
}: {
  image: string
  title: string
  subtitle?: string
  badge?: string
}) {
  return (
    <section className="relative h-[280px] md:h-[360px] overflow-hidden">
      <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover kenburns" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b2545]/90 via-[#0b2545]/70 to-[#0b2545]/30" />
      <div className="relative h-full container-x flex flex-col justify-center">
        {badge && (
          <span className="inline-flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90 border border-white/25 bg-white/10 backdrop-blur px-3 py-1.5 rounded-full">
            {badge}
          </span>
        )}
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-4 max-w-2xl leading-tight">{title}</h1>
        {subtitle && <p className="mt-3 text-white/75 text-[15px] max-w-xl leading-relaxed">{subtitle}</p>}
      </div>
    </section>
  )
}

export function Loader({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground" role="status" aria-live="polite">
      <span className="h-8 w-8 rounded-full border-2 border-accent/30 border-t-accent animate-spin" aria-hidden="true" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  )
}

export function CardSkeletonGrid({ count = 8, height = 'h-64' }: { count?: number; height?: string }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`rounded-xl border bg-card ${height} overflow-hidden`}>
          <div className="h-3/5 bg-muted animate-pulse" />
          <div className="p-4 space-y-2.5">
            <div className="h-4 w-2/3 bg-muted rounded animate-pulse" />
            <div className="h-3 w-1/2 bg-muted rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon?: React.ReactNode
  title: string
  message?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-2xl border border-dashed bg-muted/30">
      {icon && <div className="mb-4 text-muted-foreground/60">{icon}</div>}
      <h3 className="font-semibold text-foreground">{title}</h3>
      {message && <p className="mt-1.5 text-sm text-muted-foreground max-w-sm">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function RenderParagraphs({ text, className = '' }: { text: string; className?: string }) {
  const parts = (text || '').split(/\n\s*\n/).filter(Boolean)
  return (
    <div className={`article-body ${className}`}>
      {parts.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  )
}

export function Stars({ rating, className = '' }: { rating: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`Rating ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`w-3.5 h-3.5 ${i < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-muted text-muted'}`}
          aria-hidden="true"
        >
          <path d="M12 2l2.9 6.26 6.6.57-5 4.44 1.5 6.45L12 16.9l-5.99 2.82 1.5-6.45-5-4.44 6.61-.57L12 2z" />
        </svg>
      ))}
    </span>
  )
}
