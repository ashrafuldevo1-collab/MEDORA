// Serialization: convert DB rows (JSON-string fields) to API shapes

import type { Doctor, Department, Appointment, ScheduleDay, HealthcareService, HealthPackage, Testimonial, MedicalArticle, GalleryItem, SiteNotification, ActivityLogEntry } from '@/lib/types'



function parseArr(v: any): string[] {
  if (Array.isArray(v)) return v.map(String)
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v)
      return Array.isArray(parsed) ? parsed.map(String) : []
    } catch {
      return []
    }
  }
  return []
}

export function serializeDepartment(d: any, doctorCount?: number): Department {
  return {
    id: d.id, slug: d.slug,
    nameEn: d.nameEn, nameBn: d.nameBn,
    taglineEn: d.taglineEn || '', taglineBn: d.taglineBn || '',
    descEn: d.descEn, descBn: d.descBn,
    icon: d.icon, image: d.image,
    servicesEn: parseArr(d.servicesEn), servicesBn: parseArr(d.servicesBn),
    highlightsEn: parseArr(d.highlightsEn), highlightsBn: parseArr(d.highlightsBn),
    order: d.order, isActive: d.isActive,
    ...(doctorCount !== undefined ? { doctorCount } : {}),
  }
}

export function serializeDoctor(d: any, includeSchedules = false): Doctor {
  const schedules: ScheduleDay[] = includeSchedules
    ? (d.schedules || [])
        .filter((s: any) => s.isAvailable)
        .map((s: any) => ({ day: s.day, slots: parseArr(s.slots), isAvailable: s.isAvailable }))
        .sort((a: ScheduleDay, b: ScheduleDay) => a.day - b.day)
    : undefined
  return {
    id: d.id, slug: d.slug,
    nameEn: d.nameEn, nameBn: d.nameBn,
    specialtyEn: d.specialtyEn, specialtyBn: d.specialtyBn,
    designationEn: d.designationEn, designationBn: d.designationBn,
    qualificationsEn: parseArr(d.qualificationsEn), qualificationsBn: parseArr(d.qualificationsBn),
    bioEn: d.bioEn, bioBn: d.bioBn,
    photo: d.photo,
    departmentId: d.departmentId,
    department: d.department ? { id: d.department.id, slug: d.department.slug, nameEn: d.department.nameEn, nameBn: d.department.nameBn } : undefined,
    experienceYears: d.experienceYears, consultationFee: d.consultationFee,
    languages: parseArr(d.languages),
    locationEn: d.locationEn || '', locationBn: d.locationBn || '',
    rating: d.rating, reviewCount: d.reviewCount,
    isFeatured: d.isFeatured, isActive: d.isActive,
    ...(schedules ? { schedules } : {}),
  }
}

export function serializeAppointment(a: any, includeHistory = false): Appointment {
  return {
    id: a.id, reference: a.reference,
    patientName: a.patientName, phone: a.phone,
    email: a.email, age: a.age, gender: a.gender,
    doctorId: a.doctorId,
    doctorName: a.doctor ? `${a.doctor.nameEn}` : '',
    doctorPhoto: a.doctor?.photo,
    doctorSpecialty: a.doctor?.specialtyEn,
    departmentId: a.departmentId,
    departmentName: a.department?.nameEn || '',
    date: a.date, time: a.time, type: a.type,
    message: a.message, status: a.status,
    cancelReason: a.cancelReason,
    rescheduleDate: a.rescheduleDate, rescheduleTime: a.rescheduleTime,
    consultationFee: a.doctor?.consultationFee,
    createdAt: a.createdAt, updatedAt: a.updatedAt,
    ...(includeHistory ? { history: (a.statusHistory || []).map((h: any) => ({ status: h.status, note: h.note, actor: h.actor, createdAt: h.createdAt })) } : {}),
  }
}

export function serializeService(s: any): HealthcareService {
  return { id: s.id, titleEn: s.titleEn, titleBn: s.titleBn, descEn: s.descEn, descBn: s.descBn, icon: s.icon, image: s.image, category: s.category, order: s.order, isActive: s.isActive }
}

export function serializePackage(p: any): HealthPackage {
  return { id: p.id, nameEn: p.nameEn, nameBn: p.nameBn, descEn: p.descEn, descBn: p.descBn, price: p.price, originalPrice: p.originalPrice, featuresEn: parseArr(p.featuresEn), featuresBn: parseArr(p.featuresBn), image: p.image, isPopular: p.isPopular, isActive: p.isActive, order: p.order }
}

export function serializeTestimonial(t: any): Testimonial {
  return { id: t.id, patientName: t.patientName, locationEn: t.locationEn, locationBn: t.locationBn, contentEn: t.contentEn, contentBn: t.contentBn, rating: t.rating, photo: t.photo, isActive: t.isActive, order: t.order }
}

export function serializeArticle(a: any): MedicalArticle {
  return { id: a.id, slug: a.slug, titleEn: a.titleEn, titleBn: a.titleBn, excerptEn: a.excerptEn, excerptBn: a.excerptBn, contentEn: a.contentEn, contentBn: a.contentBn, categoryEn: a.categoryEn, categoryBn: a.categoryBn, image: a.image, author: a.author, readMinutes: a.readMinutes, publishedAt: a.publishedAt, isFeatured: a.isFeatured, isActive: a.isActive }
}

export function serializeGalleryItem(g: any): GalleryItem {
  return { id: g.id, titleEn: g.titleEn, titleBn: g.titleBn, categoryEn: g.categoryEn, categoryBn: g.categoryBn, image: g.image, order: g.order, isActive: g.isActive }
}

export function serializeNotification(n: any): SiteNotification {
  return { id: n.id, appointmentId: n.appointmentId, audience: n.audience, titleEn: n.titleEn, titleBn: n.titleBn, bodyEn: n.bodyEn, bodyBn: n.bodyBn, type: n.type, isRead: n.isRead, createdAt: n.createdAt }
}

export function serializeActivityLog(l: any): ActivityLogEntry {
  return { id: l.id, actor: l.actor, action: l.action, entity: l.entity, entityId: l.entityId, details: l.details, createdAt: l.createdAt }
}
