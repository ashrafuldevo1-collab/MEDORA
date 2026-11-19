'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  MapPin, Clock3, GraduationCap, BadgeCheck, CalendarPlus, ArrowRight, Quote, UserRound, Briefcase,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { A } from '@/lib/router'
import { useLanguage, formatCurrency, DAY_SHORT } from '@/lib/i18n'
import { MedIcon, Stars } from '@/components/medora/ui'
import type { Doctor, Department, MedicalArticle, HealthPackage, Testimonial, GalleryItem, Appointment } from '@/lib/types'
import { statusTone } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

export function DoctorCard({ doctor, index = 0 }: { doctor: Doctor; index?: number }) {
  const { t, lang } = useLanguage()
  const days = doctor.schedules?.filter((s) => s.isAvailable).map((s) => s.day) ?? []

  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: (index % 4) * 0.06 }}>
      <Card className="card-lift overflow-hidden group h-full p-0 gap-0">
        <div className="relative img-zoom aspect-[4/3.4] bg-muted">
          <Image src={doctor.photo} alt={t({ en: doctor.nameEn, bn: doctor.nameBn })} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover object-top" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" />
          <Badge className="absolute top-3 left-3 bg-accent/95 text-accent-foreground hover:bg-accent/95 border-0">
            {t({ en: doctor.specialtyEn, bn: doctor.specialtyBn })}
          </Badge>
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white text-xs font-medium">
            <Stars rating={doctor.rating} />
            <span>{doctor.rating.toFixed(1)}</span>
            <span className="text-white/60">({doctor.reviewCount})</span>
          </div>
        </div>
        <CardContent className="p-5 flex flex-col flex-1">
          <A href={`/doctors/${doctor.slug}`} className="block">
            <h3 className="font-semibold text-lg leading-snug hover:text-accent transition-colors">{t({ en: doctor.nameEn, bn: doctor.nameBn })}</h3>
          </A>
          <p className="text-sm text-muted-foreground mt-0.5">{t({ en: doctor.designationEn, bn: doctor.designationBn })}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5 text-accent" />{doctor.experienceYears}+ {t({ en: 'yrs exp.', bn: 'বছর অভিজ্ঞতা' })}</span>
            <span className="inline-flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5 text-accent" />{(lang === 'bn' ? doctor.qualificationsBn : doctor.qualificationsEn)[0]}</span>
          </div>

          {days.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {days.map((d) => (
                <span key={d} className="text-[11px] px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground">{DAY_SHORT[lang][d]}</span>
              ))}
            </div>
          )}

          <div className="mt-auto pt-4 flex items-center justify-between border-t mt-4 border-border">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{t({ en: 'Consultation', bn: 'পরামর্শ ফি' })}</p>
              <p className="font-semibold text-foreground">{formatCurrency(doctor.consultationFee, lang)}</p>
            </div>
            <Button asChild size="sm" className="gap-1.5">
              <A href={`/appointment?doctor=${doctor.slug}`}><CalendarPlus className="w-4 h-4" />{t({ en: 'Book', bn: 'বুক' })}</A>
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function DepartmentCard({ department, index = 0 }: { department: Department; index?: number }) {
  const { t } = useLanguage()
  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: (index % 4) * 0.06 }}>
      <A href={`/departments/${department.slug}`} className="block h-full">
        <Card className="card-lift overflow-hidden h-full p-0 gap-0 group">
          <div className="relative img-zoom aspect-[16/9] bg-muted">
            <Image src={department.image} alt={t({ en: department.nameEn, bn: department.nameBn })} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b2545]/85 via-[#0b2545]/25 to-transparent" />
            <span className="absolute top-3 right-3 h-11 w-11 rounded-xl bg-white/95 dark:bg-[#101b2d]/95 text-accent shadow-lg flex items-center justify-center">
              <MedIcon name={department.icon} className="w-5 h-5" />
            </span>
            <div className="absolute bottom-3 left-4 right-4">
              <h3 className="font-display font-semibold text-white text-lg leading-tight">{t({ en: department.nameEn, bn: department.nameBn })}</h3>
            </div>
          </div>
          <CardContent className="p-4">
            <p className="text-[13px] text-muted-foreground line-clamp-2 leading-relaxed">{t({ en: department.taglineEn, bn: department.taglineBn }) || t({ en: department.descEn, bn: department.descBn })}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{department.doctorCount ?? 0} {t({ en: 'Specialists', bn: 'বিশেষজ্ঞ' })}</span>
              <span className="inline-flex items-center gap-1 text-accent text-sm font-medium group-hover:gap-2 transition-all">
                {t({ en: 'Explore', bn: 'বিস্তারিত' })} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </CardContent>
        </Card>
      </A>
    </motion.div>
  )
}

export function ArticleCard({ article, index = 0 }: { article: MedicalArticle; index?: number }) {
  const { t, lang } = useLanguage()
  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: (index % 3) * 0.06 }}>
      <A href={`/articles/${article.slug}`} className="block h-full">
        <Card className="card-lift overflow-hidden h-full p-0 gap-0 group">
          <div className="relative img-zoom aspect-[16/10] bg-muted">
            <Image src={article.image} alt={t({ en: article.titleEn, bn: article.titleBn })} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
            <Badge className="absolute top-3 left-3 bg-white/95 dark:bg-[#101b2d]/95 text-primary border-0 hover:bg-white/95">
              {t({ en: article.categoryEn, bn: article.categoryBn })}
            </Badge>
          </div>
          <CardContent className="p-5 flex flex-col flex-1">
            <h3 className="font-semibold text-[17px] leading-snug group-hover:text-accent transition-colors line-clamp-2">
              {t({ en: article.titleEn, bn: article.titleBn })}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2 leading-relaxed">{t({ en: article.excerptEn, bn: article.excerptBn })}</p>
            <div className="mt-auto pt-4 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="font-medium text-foreground/80">{article.author}</span>
              <span aria-hidden="true">·</span>
              <span>{new Date(article.publishedAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readMinutes} {t({ en: 'min read', bn: 'মিনিট পড়া' })}</span>
            </div>
          </CardContent>
        </Card>
      </A>
    </motion.div>
  )
}

export function PackageCard({ pkg, index = 0 }: { pkg: HealthPackage; index?: number }) {
  const { t, lang } = useLanguage()
  const features = lang === 'bn' ? pkg.featuresBn : pkg.featuresEn
  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: (index % 3) * 0.06 }} className="h-full">
      <Card className={`card-lift relative h-full overflow-hidden p-0 gap-0 ${pkg.isPopular ? 'border-accent shadow-[0_0_0_1px_rgba(20,121,191,0.35)]' : ''}`}>
        {pkg.isPopular && (
          <div className="absolute top-0 right-0 z-10">
            <span className="bg-accent text-accent-foreground text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-bl-lg">
              {t({ en: 'Most Popular', bn: 'সর্বাধিক জনপ্রিয়' })}
            </span>
          </div>
        )}
        <div className="relative img-zoom aspect-[16/8] bg-muted">
          <Image src={pkg.image} alt={t({ en: pkg.nameEn, bn: pkg.nameBn })} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b2545]/80 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <h3 className="font-display font-semibold text-white text-lg">{t({ en: pkg.nameEn, bn: pkg.nameBn })}</h3>
          </div>
        </div>
        <CardContent className="p-5 flex flex-col flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-primary dark:text-foreground">{formatCurrency(pkg.price, lang)}</span>
            {pkg.originalPrice ? (
              <span className="text-sm text-muted-foreground line-through">{formatCurrency(pkg.originalPrice, lang)}</span>
            ) : null}
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">{t({ en: pkg.descEn, bn: pkg.descBn })}</p>
          <ul className="mt-4 space-y-2">
            {features.slice(0, 6).map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] text-foreground/85">
                <BadgeCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" />{f}
              </li>
            ))}
          </ul>
          <Button asChild className="mt-5 w-full mt-auto" variant={pkg.isPopular ? 'default' : 'outline'}>
            <A href="/appointment">{t({ en: 'Book This Package', bn: 'প্যাকেজ বুক করুন' })}</A>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function TestimonialCard({ testimonial, index = 0 }: { testimonial: Testimonial; index?: number }) {
  const { t } = useLanguage()
  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: (index % 3) * 0.06 }} className="h-full">
      <Card className="h-full p-6 relative overflow-hidden">
        <Quote className="absolute -top-2 -right-2 w-20 h-20 text-accent/10" aria-hidden="true" />
        <Stars rating={testimonial.rating} />
        <p className="mt-3.5 text-[15px] leading-relaxed text-foreground/85 italic">
          &ldquo;{t({ en: testimonial.contentEn, bn: testimonial.contentBn })}&rdquo;
        </p>
        <div className="mt-5 flex items-center gap-3">
          {testimonial.photo ? (
            <Image src={testimonial.photo} alt={testimonial.patientName} width={44} height={44} className="rounded-full object-cover h-11 w-11" />
          ) : (
            <span className="h-11 w-11 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center"><UserRound className="w-5 h-5" /></span>
          )}
          <div>
            <p className="font-semibold text-sm">{testimonial.patientName}</p>
            <p className="text-xs text-muted-foreground">{t({ en: testimonial.locationEn, bn: testimonial.locationBn })}</p>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

export function GalleryCard({ item, onClick }: { item: GalleryItem; onClick?: () => void }) {
  const { t } = useLanguage()
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative img-zoom rounded-xl overflow-hidden w-full text-left focus-visible:outline-2 focus-visible:outline-accent group"
    >
      <Image src={item.image} alt={t({ en: item.titleEn, bn: item.titleBn })} width={640} height={480} className="object-cover w-full aspect-[4/3]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b2545]/80 via-transparent to-transparent opacity-90 group-hover:opacity-100 transition-opacity" />
      <div className="absolute bottom-3 left-3 right-3">
        <p className="text-[11px] uppercase tracking-wider text-accent font-semibold">{t({ en: item.categoryEn, bn: item.categoryBn })}</p>
        <p className="text-white text-sm font-medium mt-0.5">{t({ en: item.titleEn, bn: item.titleBn })}</p>
      </div>
    </button>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const { t } = useLanguage()
  const labels: Record<string, { en: string; bn: string }> = {
    PENDING: { en: 'Pending', bn: 'অপেক্ষমাণ' },
    CONFIRMED: { en: 'Confirmed', bn: 'নিশ্চিত' },
    REJECTED: { en: 'Rejected', bn: 'প্রত্যাখ্যাত' },
    CANCELLED: { en: 'Cancelled', bn: 'বাতিল' },
    CANCEL_REQUESTED: { en: 'Cancel Requested', bn: 'বাতিলের অনুরোধ' },
    RESCHEDULE_REQUESTED: { en: 'Reschedule Requested', bn: 'সময় পরিবর্তনের অনুরোধ' },
    COMPLETED: { en: 'Completed', bn: 'সম্পন্ন' },
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusTone(status)}`}>
      {t(labels[status] || { en: status, bn: status })}
    </span>
  )
}

export function AppointmentMiniCard({ appointment, onClick, active }: { appointment: Appointment; onClick?: () => void; active?: boolean }) {
  const { t, lang } = useLanguage()
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-xl border p-4 transition-colors hover:border-accent/50 ${active ? 'border-accent bg-accent/5' : 'bg-card'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{t({ en: appointment.doctorName, bn: appointment.doctorName })}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {appointment.departmentName} · {t({ en: 'Ref', bn: 'রেফ' })}: {appointment.reference}
          </p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>
      <div className="mt-2.5 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><CalendarPlus className="w-3.5 h-3.5" />{appointment.date}</span>
        <span className="inline-flex items-center gap-1"><Clock3 className="w-3.5 h-3.5" />{appointment.time}</span>
        {appointment.type === 'VIDEO' && <span className="inline-flex items-center gap-1 text-accent"><MapPin className="w-3.5 h-3.5" />{t({ en: 'Video', bn: 'ভিডিও' })}</span>}
      </div>
    </button>
  )
}
