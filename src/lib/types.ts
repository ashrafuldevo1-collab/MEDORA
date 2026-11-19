// MEDORA — Shared TypeScript types (client & server contracts)

export type Lang = 'en' | 'bn'
export interface Bilingual { en: string; bn: string }

export const APPOINTMENT_STATUSES = [
  'PENDING', 'CONFIRMED', 'REJECTED', 'CANCEL_REQUESTED',
  'CANCELLED', 'RESCHEDULE_REQUESTED', 'COMPLETED',
] as const
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number]

export const APPOINTMENT_TYPES = ['IN_PERSON', 'VIDEO', 'FOLLOW_UP'] as const
export type AppointmentType = (typeof APPOINTMENT_TYPES)[number]

// ---------- Entities ----------

export interface Department {
  id: string
  slug: string
  nameEn: string
  nameBn: string
  taglineEn: string
  taglineBn: string
  descEn: string
  descBn: string
  icon: string
  image: string
  servicesEn: string[]
  servicesBn: string[]
  highlightsEn: string[]
  highlightsBn: string[]
  order: number
  isActive: boolean
  doctorCount?: number
}

export interface ScheduleDay {
  day: number // 0=Sunday..6=Saturday
  slots: string[] // ["09:00","09:30"]
  isAvailable: boolean
}

export interface Doctor {
  id: string
  slug: string
  nameEn: string
  nameBn: string
  specialtyEn: string
  specialtyBn: string
  designationEn: string
  designationBn: string
  qualificationsEn: string[]
  qualificationsBn: string[]
  bioEn: string
  bioBn: string
  photo: string
  departmentId: string
  department?: { id: string; slug: string; nameEn: string; nameBn: string }
  experienceYears: number
  consultationFee: number
  languages: string[]
  locationEn: string
  locationBn: string
  rating: number
  reviewCount: number
  isFeatured: boolean
  isActive: boolean
  schedules?: ScheduleDay[]
}

export interface StatusHistoryEntry {
  status: string
  note?: string | null
  actor: string
  createdAt: string
}

export interface Appointment {
  id: string
  reference: string
  patientName: string
  phone: string
  email?: string | null
  age?: number | null
  gender?: string | null
  doctorId: string
  doctorName: string
  doctorPhoto?: string
  doctorSpecialty?: string
  departmentId: string
  departmentName: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  type: string
  message?: string | null
  status: AppointmentStatus | string
  cancelReason?: string | null
  rescheduleDate?: string | null
  rescheduleTime?: string | null
  consultationFee?: number
  createdAt: string
  updatedAt: string
  history?: StatusHistoryEntry[]
}

export interface HealthcareService {
  id: string
  titleEn: string
  titleBn: string
  descEn: string
  descBn: string
  icon: string
  image?: string | null
  category: string
  order: number
  isActive: boolean
}

export interface HealthPackage {
  id: string
  nameEn: string
  nameBn: string
  descEn: string
  descBn: string
  price: number
  originalPrice?: number | null
  featuresEn: string[]
  featuresBn: string[]
  image: string
  isPopular: boolean
  isActive: boolean
  order: number
}

export interface Testimonial {
  id: string
  patientName: string
  locationEn: string
  locationBn: string
  contentEn: string
  contentBn: string
  rating: number
  photo?: string | null
  isActive: boolean
  order: number
}

export interface MedicalArticle {
  id: string
  slug: string
  titleEn: string
  titleBn: string
  excerptEn: string
  excerptBn: string
  contentEn: string
  contentBn: string
  categoryEn: string
  categoryBn: string
  image: string
  author: string
  readMinutes: number
  publishedAt: string
  isFeatured: boolean
  isActive: boolean
}

export interface GalleryItem {
  id: string
  titleEn: string
  titleBn: string
  categoryEn: string
  categoryBn: string
  image: string
  order: number
  isActive: boolean
}

export interface SiteNotification {
  id: string
  appointmentId?: string | null
  audience: string
  titleEn: string
  titleBn: string
  bodyEn: string
  bodyBn: string
  type: string
  isRead: boolean
  createdAt: string
}

export interface ActivityLogEntry {
  id: string
  actor: string
  action: string
  entity: string
  entityId?: string | null
  details?: string | null
  createdAt: string
}

export interface SiteSettings {
  [key: string]: string | undefined
}

// ---------- Admin ----------

export interface AdminStats {
  totalDoctors: number
  totalDepartments: number
  totalPatients: number
  totalAppointments: number
  todayAppointments: number
  pending: number
  confirmed: number
  cancelled: number
  completed: number
  rejected: number
  requests: number // cancel + reschedule requests
  weekly: { date: string; count: number }[]
  recentActivity: ActivityLogEntry[]
  recentAppointments: Appointment[]
}

export interface PatientProfile {
  id: string
  name: string
  phone: string
  email?: string | null
  createdAt: string
}

export interface PatientPortalData {
  patient: PatientProfile
  appointments: Appointment[]
  notifications: SiteNotification[]
}

// ---------- API envelope ----------

export interface ApiEnvelope<T> {
  success: boolean
  data: T
  error?: string
}

// ---------- Helpers ----------

export function statusTone(status: string): string {
  switch (status) {
    case 'PENDING': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
    case 'CONFIRMED': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
    case 'COMPLETED': return 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30'
    case 'REJECTED': return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
    case 'CANCELLED': return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/30'
    case 'CANCEL_REQUESTED':
    case 'RESCHEDULE_REQUESTED': return 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30'
    default: return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/30'
  }
}

export function formatReference(ref: string): string {
  return ref
}
