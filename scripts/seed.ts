/**
 * MEDORA seed script — rich bilingual demo data.
 * Run: bun scripts/seed.ts
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import fs from 'fs'
import path from 'path'

const db = new PrismaClient()
const IMG_DIR = path.join(process.cwd(), 'scripts', 'img')


function pool(key: string): string[] {
  try {
    const raw = fs.readFileSync(path.join(IMG_DIR, key + '.json'), 'utf8')
    const start = raw.indexOf('{')
    if (start < 0) return []
    const json = JSON.parse(raw.slice(start))
    return (json.results || []).map((r: any) => r.original_url).filter(Boolean)
  } catch {
    return []
  }
}

function pick(key: string, i = 0, fallbacks: string[] = ['medical_team', 'consultation', 'hospital_lobby', 'hospital_building']): string {
  const p = pool(key)
  if (p.length > 0) return p[i % p.length]
  for (const f of fallbacks) {
    const fp = pool(f)
    if (fp.length > 0) return fp[i % fp.length]
  }
  return ''
}

function dayStr(offsetDays: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function main() {
  console.log('Seeding MEDORA...')

  // wipe (order matters for FKs)
  await db.activityLog.deleteMany()
  await db.notification.deleteMany()
  await db.appointmentStatusHistory.deleteMany()
  await db.appointment.deleteMany()
  await db.doctorSchedule.deleteMany()
  await db.doctor.deleteMany()
  await db.department.deleteMany()
  await db.patient.deleteMany()
  await db.healthcareService.deleteMany()
  await db.healthPackage.deleteMany()
  await db.testimonial.deleteMany()
  await db.medicalArticle.deleteMany()
  await db.galleryItem.deleteMany()
  await db.websiteSetting.deleteMany()
  await db.adminUser.deleteMany()

  // ---------- ADMIN ----------
  const passwordHash = await bcrypt.hash('Medora@2025', 12)
  await db.adminUser.create({
    data: { email: 'admin@medora.health', passwordHash, name: 'Medora Administrator', role: 'ADMIN' },
  })
  console.log('✓ Admin user: admin@medora.health / Medora@2025')

  // ---------- DEPARTMENTS ----------
  const deptDefs = [
    {
      slug: 'cardiology', nameEn: 'Cardiology & Heart Institute', nameBn: 'কার্ডিওলজি ও হার্ট ইনস্টিটিউট',
      taglineEn: 'Advanced cardiac care with a world-class cath lab', taglineBn: 'বিশ্বমানের ক্যাথ ল্যাব সহ উন্নত হৃদরোগ চিকিৎসা',
      icon: 'HeartPulse', image: pick('cardiology', 0, ['health_checkup', 'consultation', 'medical_team']),
      descEn: 'The MEDORA Heart Institute brings together interventional cardiologists, cardiac surgeons and critical-care specialists under one roof. From preventive cardiology to complex angioplasty and bypass surgery, our 24/7 chest-pain unit delivers rapid, evidence-based care with outcomes that meet international benchmarks.',
      descBn: 'মেডোরা হার্ট ইনস্টিটিউট ইন্টারভেনশনাল কার্ডিওলজিস্ট, কার্ডিয়াক সার্জন ও ক্রিটিক্যাল কেয়ার বিশেষজ্ঞদের একত্রিত করে। প্রতিরোধমূলক কার্ডিওলজি থেকে জটিল অ্যানজিওপ্লাস্টি ও বাইপাস সার্জারি পর্যন্ত, আমাদের ২৪/৭ চেস্ট-পেইন ইউনিট দ্রুত ও প্রমাণভিত্তিক চিকিৎসা দেয়।',
      servicesEn: ['Coronary angiography & angioplasty', 'Echocardiography & stress testing', '24/7 chest pain unit', 'Cardiac rehabilitation', 'Pacemaker implantation', 'Holter & ECG monitoring'],
      servicesBn: ['করোনারি অ্যানজিওগ্রাফি ও অ্যানজিওপ্লাস্টি', 'ইকোকার্ডিওগ্রাফি ও স্ট্রেস টেস্ট', '২৪/৭ চেস্ট পেইন ইউনিট', 'কার্ডিয়াক রিহ্যাবিলিটেশন', 'পেসমেকার ইমপ্লান্টেশন', 'হোল্টার ও ইসিজি মনিটরিং'],
      highlightsEn: ['Dedicated cardiac ICU', 'Primary angioplasty within 90 minutes', 'International protocol care'],
      highlightsBn: ['ডেডিকেটেড কার্ডিয়াক আইসিইউ', '৯০ মিনিটের মধ্যে প্রাইমারি অ্যানজিওপ্লাস্টি', 'আন্তর্জাতিক প্রটোকল চিকিৎসা'],
    },
    {
      slug: 'neurology', nameEn: 'Neurology & Neurosurgery', nameBn: 'নিউরোলজি ও নিউরোসার্জারি',
      taglineEn: 'Brain, spine and nerve specialists you can trust', taglineBn: 'মস্তিষ্ক, মেরুদণ্ড ও স্নায়ুর বিশ্বস্ত বিশেষজ্ঞ',
      icon: 'Brain', image: pick('neurology', 0, ['medical_tech', 'operating_theatre', 'consultation']),
      descEn: 'Our neuroscience team treats stroke, epilepsy, Parkinson\'s disease, headache disorders and complex spine conditions. A dedicated stroke pathway with rapid MRI access means patients receive treatment within the golden hour, supported by neuro-navigation guided surgery suites.',
      descBn: 'আমাদের নিউরোসায়েন্স টিম স্ট্রোক, মৃগী, পারকিনসন, মাথাব্যথা এবং জটিল মেরুদণ্ডের রোগ চিকিৎসা করে। দ্রুত এমআরআই সুবিধাসহ ডেডিকেটেড স্ট্রোক প্যাথওয়ে রোগীকে গোল্ডেন আওয়ারের মধ্যে চিকিৎসা দেয়।',
      servicesEn: ['Stroke unit & thrombolysis', 'Epilepsy monitoring', 'Neurosurgery suites', 'Neurophysiology lab', 'Spine surgery', 'Movement disorder clinic'],
      servicesBn: ['স্ট্রোক ইউনিট ও থ্রম্বোলাইসিস', 'এপিলেপসি মনিটরিং', 'নিউরোসার্জারি সুইট', 'নিউরোফিজিওলজি ল্যাব', 'স্পাইন সার্জারি', 'মুভমেন্ট ডিসঅর্ডার ক্লিনিক'],
      highlightsEn: ['Golden-hour stroke response', 'Neuro-navigation surgery', 'Dedicated neuro ICU'],
      highlightsBn: ['গোল্ডেন-আওয়ার স্ট্রোক রেসপন্স', 'নিউরো-নেভিগেশন সার্জারি', 'ডেডিকেটেড নিউরো আইসিইউ'],
    },
    {
      slug: 'orthopedics', nameEn: 'Orthopedics & Sports Medicine', nameBn: 'অর্থোপেডিকস ও স্পোর্টস মেডিসিন',
      taglineEn: 'Robotic-assisted joint replacement and sports injury care', taglineBn: 'রোবটিক-সহায়ক জয়েন্ট রিপ্লেসমেন্ট ও স্পোর্টস ইনজুরি যত্ন',
      icon: 'Bone', image: pick('orthopedics', 0),
      descEn: 'From arthroscopic sports repairs to computer-navigated knee and hip replacement, our orthopedic surgeons restore movement with precision. Early-mobilization protocols and on-site physiotherapy get patients back to active life faster.',
      descBn: 'আর্থ্রোস্কোপিক স্পোর্টস রিপেয়ার থেকে কম্পিউটার-নেভিগেটেড হাঁটু ও হিপ রিপ্লেসমেন্ট পর্যন্ত, আমাদের অর্থোপেডিক সার্জনরা নির্ভুলভাবে চলাফেরা পুনরুদ্ধার করেন। দ্রুত মোবিলাইজেশন প্রটোকল ও সাইটে ফিজিওথেরাপি রোগীকে দ্রুত সক্রিয় জীবনে ফেরত নেয়।',
      servicesEn: ['Joint replacement surgery', 'Arthroscopy & sports injuries', 'Spine & trauma care', 'Hand & wrist surgery', 'Pediatric orthopedics', 'Physiotherapy unit'],
      servicesBn: ['জয়েন্ট রিপ্লেসমেন্ট সার্জারি', 'আর্থ্রোস্কপি ও স্পোর্টস ইনজুরি', 'স্পাইন ও ট্রমা কেয়ার', 'হ্যান্ড ও রিস্ট সার্জারি', 'পেডিয়াট্রিক অর্থোপেডিকস', 'ফিজিওথেরাপি ইউনিট'],
      highlightsEn: ['Robotic-assisted surgery', 'Same-day mobilization', 'Dedicated sports clinic'],
      highlightsBn: ['রোবটিক-সহায়ক সার্জারি', 'একই দিনে মোবিলাইজেশন', 'ডেডিকেটেড স্পোর্টস ক্লিনিক'],
    },
    {
      slug: 'pediatrics', nameEn: 'Pediatrics & Neonatology', nameBn: 'পেডিয়াট্রিক্স ও নিওনেটোলজি',
      taglineEn: 'Gentle, expert care for your little ones', taglineBn: 'আপনার ছোট্ট সোনামণির জন্য সহানুভূতিশীল বিশেষজ্ঞ যত্ন',
      icon: 'Baby', image: pick('pediatrics', 0),
      descEn: 'A child-friendly environment with pediatric intensivists, a Level-III NICU and vaccination clinic. Our pediatricians manage everything from routine growth checks to complex childhood illnesses, always with parents at the bedside.',
      descBn: 'শিশুবান্ধব পরিবেশে পেডিয়াট্রিক ইনটেনসিভিস্ট, লেভেল-৩ নিকু ও ভ্যাকসিনেশন ক্লিনিক। আমাদের শিশু বিশেষজ্ঞরা নিয়মিত বৃদ্ধি পরীক্ষা থেকে জটিল শিশুরোগ পর্যন্ত সব কিছু দেখাশোনা করেন।',
      servicesEn: ['Level-III NICU', 'Pediatric ICU', 'Vaccination clinic', 'Growth & development clinic', 'Pediatric surgery', 'Newborn screening'],
      servicesBn: ['লেভেল-৩ নিকু', 'পেডিয়াট্রিক আইসিইউ', 'ভ্যাকসিনেশন ক্লিনিক', 'বৃদ্ধি ও উন্নয়ন ক্লিনিক', 'শিশু সার্জারি', 'নবজাতক স্ক্রিনিং'],
      highlightsEn: ['Mother-baby friendly ward', 'Level-III NICU', 'Childlife specialists'],
      highlightsBn: ['মাদার-বেবি ফ্রেন্ডলি ওয়ার্ড', 'লেভেল-৩ নিকু', 'চাইল্ডলাইফ বিশেষজ্ঞ'],
    },
    {
      slug: 'gynecology', nameEn: 'Gynecology & Obstetrics', nameBn: 'গাইনোকোলজি ও অবস্টেট্রিক্স',
      taglineEn: 'Safe motherhood and women\'s wellness at every stage', taglineBn: 'প্রতিটি স্তরে নিরাপদ মাতৃত্ব ও নারীর সুস্থতা',
      icon: 'Ribbon', image: pick('maternity', 0),
      descEn: 'Luxury birthing suites, 4D ultrasound and high-risk pregnancy specialists make MEDORA the trusted choice for mothers. From adolescence to menopause, our gynecologists provide confidential, compassionate care.',
      descBn: 'লাক্সারি বার্থিং সুইট, 4D আল্ট্রাসাউন্ড ও হাই-রিস্ক প্রেগন্যান্সি বিশেষজ্ঞ মেডোরাকে মায়েদের আস্থার নাম করে তুলেছে। কৈশোর থেকে মেনোপজ পর্যন্ত আমাদের গাইনোকোলজিস্টরা গোপনীয়, সহানুভূতিশীল যত্ন দেন।',
      servicesEn: ['Painless delivery suites', 'High-risk pregnancy clinic', '4D ultrasound', 'Laparoscopic gynecology', 'Infertility evaluation', 'Menopause clinic'],
      servicesBn: ['ব্যথামুক্ত প্রসব সুইট', 'হাই-রিস্ক প্রেগন্যান্সি ক্লিনিক', '4D আল্ট্রাসাউন্ড', 'ল্যাপারোস্কপিক গাইনোকোলজি', 'ইনফার্টিলিটি মূল্যায়ন', 'মেনোপজ ক্লিনিক'],
      highlightsEn: ['Luxury birthing suites', 'Neonatologist on delivery', 'Women-only lounge floors'],
      highlightsBn: ['লাক্সারি বার্থিং সুইট', 'ডেলিভারিতে নিওনেটোলজিস্ট', 'শুধুমাত্র নারীদের লাউঞ্জ ফ্লোর'],
    },
    {
      slug: 'oncology', nameEn: 'Oncology & Hematology', nameBn: 'অঙ্কোলজি ও হেমাটোলজি',
      taglineEn: 'Fighting cancer with precision and compassion', taglineBn: 'নির্ভুলতা ও সহানুভূতি নিয়ে ক্যান্সারের বিরুদ্ধে লড়াই',
      icon: 'Microscope', image: pick('oncology', 0),
      descEn: 'A multidisciplinary tumor board reviews every case to design personalized treatment — chemotherapy, immunotherapy, radiation planning and palliative support. Our infusion suites are designed for comfort through long treatment days.',
      descBn: 'মাল্টিডিসিপ্লিনারি টিউমার বোর্ড প্রতিটি কেস পর্যালোচনা করে ব্যক্তিগত চিকিৎসা পরিকল্পনা তৈরি করে — কেমোথেরাপি, ইমিউনোথেরাপি, রেডিয়েশন প্ল্যানিং ও প্যালিয়েটিভ সাপোর্ট। আমাদের ইনফিউশন সুইট দীর্ঘ চিকিৎসার দিনেও আরাম দেয়।',
      servicesEn: ['Chemotherapy infusion suites', 'Tumor board review', 'Immunotherapy', 'Palliative care team', 'Cancer screening programs', 'Nutrition support'],
      servicesBn: ['কেমোথেরাপি ইনফিউশন সুইট', 'টিউমার বোর্ড পর্যালোচনা', 'ইমিউনোথেরাপি', 'প্যালিয়েটিভ কেয়ার টিম', 'ক্যান্সার স্ক্রিনিং প্রোগ্রাম', 'পুষ্টি সহায়তা'],
      highlightsEn: ['Multidisciplinary tumor board', 'Comfort-first infusion suites', 'Patient navigation support'],
      highlightsBn: ['মাল্টিডিসিপ্লিনারি টিউমার বোর্ড', 'আরামদায়ক ইনফিউশন সুইট', 'পেশেন্ট নেভিগেশন সাপোর্ট'],
    },
    {
      slug: 'dental', nameEn: 'Dental & Maxillofacial Care', nameBn: 'ডেন্টাল ও ম্যাক্সিলোফেসিয়াল কেয়ার',
      taglineEn: 'Confident smiles built with modern dentistry', taglineBn: 'আধুনিক ডেন্টিস্ট্রিতে আত্মবিশ্বাসী হাসি',
      icon: 'Smile', image: pick('dental', 0),
      descEn: 'Digital smile design, painless implants and same-day crowns — our dental studios pair aesthetics with function. Sterilization meets hospital-grade standards for complete safety.',
      descBn: 'ডিজিটাল স্মাইল ডিজাইন, ব্যথামুক্ত ইমপ্লান্ট ও একদিনের ক্রাউন — আমাদের ডেন্টাল স্টুডিও নান্দনিকতার সাথে কার্যকারিতা মেলায়। সম্পূর্ণ নিরাপত্তার জন্য হাসপাতাল-মানের জীবাণুমুক্তকরণ।',
      servicesEn: ['Dental implants', 'Orthodontics & aligners', 'Digital smile design', 'Root canal therapy', 'Maxillofacial surgery', 'Pediatric dentistry'],
      servicesBn: ['ডেন্টাল ইমপ্লান্ট', 'অর্থোডন্টিক্স ও অ্যালাইনার', 'ডিজিটাল স্মাইল ডিজাইন', 'রুট ক্যানাল থেরাপি', 'ম্যাক্সিলোফেসিয়াল সার্জারি', 'শিশু ডেন্টিস্ট্রি'],
      highlightsEn: ['Hospital-grade sterilization', 'Same-day ceramic crowns', 'Painless protocols'],
      highlightsBn: ['হাসপাতাল-মানের জীবাণুমুক্তকরণ', 'একদিনে সিরামিক ক্রাউন', 'ব্যথামুক্ত প্রটোকল'],
    },
    {
      slug: 'ophthalmology', nameEn: 'Ophthalmology & Eye Institute', nameBn: 'অপথ্যালমোলজি ও চক্ষু ইনস্টিটিউট',
      taglineEn: 'See the world clearly at every age', taglineBn: 'প্রতিটি বয়সে স্পষ্ট দেখুন',
      icon: 'Eye', image: pick('ophthalmology', 0),
      descEn: 'Micro-incision phaco cataract surgery, retina diagnostics and pediatric eye care under one roof. Advanced OCT imaging catches disease before vision is affected.',
      descBn: 'মাইক্রো-ইনসিশন ফ্যাকো ক্যাটারাক্ট সার্জারি, রেটিনা ডায়াগনস্টিকস ও শিশু চক্ষু চিকিৎসা একই ছাদের নিচে। উন্নত ওসিটি ইমেজিং দৃষ্টি প্রভাবিত হওয়ার আগেই রোগ শনাক্ত করে।',
      servicesEn: ['Phaco cataract surgery', 'Retina & OCT imaging', 'Glaucoma clinic', 'LASIK evaluation', 'Pediatric eye clinic', 'Low vision aids'],
      servicesBn: ['ফ্যাকো ক্যাটারাক্ট সার্জারি', 'রেটিনা ও ওসিটি ইমেজিং', 'গ্লুকোমা ক্লিনিক', 'লেসিক মূল্যায়ন', 'শিশু চক্ষু ক্লিনিক', 'লো ভিশন সহায়তা'],
      highlightsEn: ['Bladeless technology', 'Same-day discharge', 'Pediatric-friendly exams'],
      highlightsBn: ['ব্লেডলেস প্রযুক্তি', 'একই দিনে ছাড়পত্র', 'শিশুবান্ধব পরীক্ষা'],
    },
    {
      slug: 'dermatology', nameEn: 'Dermatology & Aesthetics', nameBn: 'ডার্মাটোলজি ও অ্যাসথেটিক্স',
      taglineEn: 'Healthy skin, science-backed treatments', taglineBn: 'সুস্থ ত্বক, বিজ্ঞানসম্মত চিকিৎসা',
      icon: 'Sparkles', image: pick('dermatology', 0),
      descEn: 'Medical dermatology for eczema, psoriasis and acne is complemented by evidence-based aesthetic treatments. Every plan is supervised by board-certified dermatologists — never generic.',
      descBn: 'একজিমা, সোরিয়াসিস ও ব্রণের মেডিকেল চিকিৎসার সাথে প্রমাণভিত্তিক অ্যাসথেটিক চিকিৎসা। প্রতিটি পরিকল্পনা বোর্ড-সার্টিফাইড ডার্মাটোলজিস্টের তত্ত্বাবধানে — কখনোই জেনেরিক নয়।',
      servicesEn: ['Acne & scar clinic', 'Laser dermatology', 'Hair loss treatment', 'Pediatric dermatology', 'Allergy patch testing', 'Aesthetic procedures'],
      servicesBn: ['ব্রণ ও দাগ ক্লিনিক', 'লেজার ডার্মাটোলজি', 'চুল পড়ার চিকিৎসা', 'শিশু ডার্মাটোলজি', 'অ্যালার্জি প্যাচ টেস্ট', 'অ্যাসথেটিক প্রসিডিউর'],
      highlightsEn: ['Board-certified dermatologists', 'US-FDA approved lasers', 'Personalized protocols'],
      highlightsBn: ['বোর্ড-সার্টিফাইড ডার্মাটোলজিস্ট', 'ইউএস-এফডিএ অনুমোদিত লেজার', 'ব্যক্তিগত প্রটোকল'],
    },
    {
      slug: 'internal-medicine', nameEn: 'Internal Medicine', nameBn: 'ইন্টার্নাল মেডিসিন',
      taglineEn: 'Your first partner in lifelong health', taglineBn: 'আজীবন স্বাস্থ্যের প্রথম অংশীদার',
      icon: 'Stethoscope', image: pick('consultation', 0),
      descEn: 'Our internists coordinate diabetes, hypertension, thyroid and lung care with a preventive-first philosophy. Same-day reports and a chronic disease follow-up program keep you ahead of illness.',
      descBn: 'আমাদের ইন্টার্নিস্টরা ডায়াবেটিস, উচ্চ রক্তচাপ, থাইরয়েড ও ফুসফুসের যত্ন প্রতিরোধ-প্রথম দর্শনে পরিচালনা করেন। একই দিনে রিপোর্ট ও ক্রনিক ডিজিজ ফলো-আপ প্রোগ্রাম অসুস্থতার আগেই আপনাকে এগিয়ে রাখে।',
      servicesEn: ['Diabetes management', 'Hypertension clinic', 'Thyroid & hormone care', 'Respiratory medicine', 'Executive health checks', 'Chronic disease follow-up'],
      servicesBn: ['ডায়াবেটিস ব্যবস্থাপনা', 'হাইপারটেনশন ক্লিনিক', 'থাইরয়েড ও হরমোন কেয়ার', 'রেসপিরেটরি মেডিসিন', 'এক্সিকিউটিভ হেলথ চেক', 'ক্রনিক ডিজিজ ফলো-আপ'],
      highlightsEn: ['Same-day lab reports', 'Preventive-first care', 'Personal care coordinators'],
      highlightsBn: ['একই দিনে ল্যাব রিপোর্ট', 'প্রতিরোধ-প্রথম যত্ন', 'ব্যক্তিগত কেয়ার কোঅর্ডিনেটর'],
    },
    {
      slug: 'emergency', nameEn: 'Emergency & Trauma Center', nameBn: 'ইমার্জেন্সি ও ট্রমা সেন্টার',
      taglineEn: '24/7 rapid response that saves lives', taglineBn: '২৪/৭ দ্রুত রেসপন্স, জীবন বাঁচায়',
      icon: 'Ambulance', image: pick('emergency_exterior', 0),
      descEn: 'A dedicated emergency department with resuscitation bays, trauma teams and direct elevator access to OT and ICU. Our ambulance fleet carries GPS tracking and tele-linked paramedics.',
      descBn: 'রিসাসিটেশন বে, ট্রমা টিম ও ওটি/আইসিইউতে সরাসরি লিফট অ্যাক্সেসসহ ডেডিকেটেড ইমার্জেন্সি বিভাগ। আমাদের অ্যাম্বুলেন্স ফ্লিট জিপিএস ট্র্যাকিং ও টেলি-লিংকড প্যারামেডিক বহন করে।',
      servicesEn: ['24/7 emergency physicians', 'Trauma response team', 'Resuscitation bays', 'Advanced life support ambulances', 'Stroke & STEMI pathway', 'Poisoning & toxicology'],
      servicesBn: ['২৪/৭ ইমার্জেন্সি চিকিৎসক', 'ট্রমা রেসপন্স টিম', 'রিসাসিটেশন বে', 'অ্যাডভান্সড লাইফ সাপোর্ট অ্যাম্বুলেন্স', 'স্ট্রোক ও স্টেমি প্যাথওয়ে', 'পয়জনিং ও টক্সিকোলজি'],
      highlightsEn: ['Door-to-doctor under 10 minutes', 'Direct OT/ICU access', 'GPS-tracked ambulances'],
      highlightsBn: ['১০ মিনিটের মধ্যে ডক্টর', 'সরাসরি ওটি/আইসিইউ অ্যাক্সেস', 'জিপিএস-ট্র্যাকড অ্যাম্বুলেন্স'],
    },
    {
      slug: 'rehabilitation', nameEn: 'Rehabilitation & Physiotherapy', nameBn: 'রিহ্যাবিলিটেশন ও ফিজিওথেরাপি',
      taglineEn: 'Rebuild strength, return to life', taglineBn: 'শক্তি ফিরুন, জীবনে ফিরুন',
      icon: 'Waves', image: pick('physiotherapy', 0),
      descEn: 'Post-surgical rehabilitation, neuro physiotherapy and sports performance programs guided by licensed therapists. Goal-driven plans with measurable milestones keep recovery on track.',
      descBn: 'পোস্ট-সার্জিক্যাল রিহ্যাবিলিটেশন, নিউরো ফিজিওথেরাপি ও স্পোর্টস পারফরম্যান্স প্রোগ্রাম লাইসেন্সড থেরাপিস্টদের নির্দেশনায়। লক্ষ্য-নির্ধারিত পরিকল্পনা ও পরিমাপযোগ্য মাইলফলক পুনরুদ্ধারকে সঠিক পথে রাখে।',
      servicesEn: ['Post-surgical rehab', 'Neuro physiotherapy', 'Sports performance', 'Occupational therapy', 'Speech & swallowing therapy', 'Home exercise programs'],
      servicesBn: ['পোস্ট-সার্জিক্যাল রিহ্যাব', 'নিউরো ফিজিওথেরাপি', 'স্পোর্টস পারফরম্যান্স', 'অকুপেশনাল থেরাপি', 'স্পিচ ও সোয়ালো থেরাপি', 'হোম এক্সারসাইজ প্রোগ্রাম'],
      highlightsEn: ['Certified physiotherapists', 'Modern rehab gym', 'Measurable milestones'],
      highlightsBn: ['সার্টিফাইড ফিজিওথেরাপিস্ট', 'আধুনিক রিহ্যাব জিম', 'পরিমাপযোগ্য মাইলফলক'],
    },
  ]

  const departments: Record<string, string> = {}
  for (let i = 0; i < deptDefs.length; i++) {
    const d = deptDefs[i]
    const row = await db.department.create({ data: { ...d, servicesEn: JSON.stringify(d.servicesEn), servicesBn: JSON.stringify(d.servicesBn), highlightsEn: JSON.stringify(d.highlightsEn), highlightsBn: JSON.stringify(d.highlightsBn), order: i + 1 } })
    departments[d.slug] = row.id
  }
  console.log(`✓ ${deptDefs.length} departments`)

  // ---------- DOCTORS ----------
  const SLOT_MORNING = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']
  const SLOT_EVENING = ['15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00']
  const SLOT_FULL = [...SLOT_MORNING, ...SLOT_EVENING]

  type DocDef = {
    slug: string; nameEn: string; nameBn: string; specialtyEn: string; specialtyBn: string
    designationEn: string; designationBn: string; qualEn: string[]; qualBn: string[]
    bioEn: string; bioBn: string; dept: string; photo: string
    exp: number; fee: number; featured: boolean; rating: number; reviews: number
    languages?: string[]; days: { day: number; slots: string[] }[]
  }

  const docs: DocDef[] = [
    {
      slug: 'dr-amina-rahman', nameEn: 'Dr. Amina Rahman', nameBn: 'ডা. আমিনা রহমান', specialtyEn: 'Interventional Cardiology', specialtyBn: 'ইন্টারভেনশনাল কার্ডিওলজি',
      designationEn: 'Chief of Cardiology', designationBn: 'প্রধান কার্ডিওলজি বিভাগ',
      qualEn: ['MBBS (DMC)', 'FCPS (Cardiology)', 'FESC (Europe)'], qualBn: ['এমবিবিএস (ঢামেক)', 'এফসিপিএস (কার্ডিওলজি)', 'এফইএসসি (ইউরোপ)'],
      bioEn: 'Dr. Amina Rahman has performed over 6,000 interventional procedures including complex angioplasties and structural heart interventions. Trained at the National Heart Institute and fellowship-certified in Europe, she leads MEDORA\'s 24/7 chest-pain program with a passion for preventive cardiac care.',
      bioBn: 'ডা. আমিনা রহমান ৬,০০০-এরও বেশি ইন্টারভেনশনাল প্রসিডিউর সম্পন্ন করেছেন, যার মধ্যে জটিল অ্যানজিওপ্লাস্টি অন্তর্ভুক্ত। ন্যাশনাল হার্ট ইনস্টিটিউটে প্রশিক্ষিত ও ইউরোপে ফেলোশিপ-সার্টিফাইড, তিনি মেডোরার ২৪/৭ চেস্ট-পেইন প্রোগ্রামের নেতৃত্ব দেন।',
      dept: 'cardiology', photo: pick('doctor_female', 0), exp: 22, fee: 1800, featured: true, rating: 4.9, reviews: 342,
      days: [{ day: 0, slots: SLOT_MORNING }, { day: 2, slots: SLOT_FULL }, { day: 4, slots: SLOT_MORNING }, { day: 6, slots: SLOT_EVENING }],
    },
    {
      slug: 'dr-shafiq-ahmed', nameEn: 'Dr. Shafiq Ahmed', nameBn: 'ডা. শফিক আহমেদ', specialtyEn: 'Cardiac Surgery', specialtyBn: 'কার্ডিয়াক সার্জারি',
      designationEn: 'Senior Consultant, Cardiac Surgery', designationBn: 'সিনিয়র কনসালট্যান্ট, কার্ডিয়াক সার্জারি',
      qualEn: ['MBBS', 'MS (Cardiothoracic)', 'FRCS (Glasgow)'], qualBn: ['এমবিবিএস', 'এমএস (কার্ডিওথোরাসিক)', 'এফআরসিএস (গ্লাসগো)'],
      bioEn: 'With 3,000+ bypass and valve surgeries to his name, Dr. Shafiq Ahmed pioneered beating-heart bypass techniques in Bangladesh. He is an advocate of minimally invasive cardiac procedures and mentors the next generation of surgeons at MEDORA.',
      bioBn: 'তার নামে ৩,০০০+ বাইপাস ও ভালভ সার্জারি রয়েছে। ডা. শফিক আহমেদ বাংলাদেশে বিটিং-হার্ট বাইপাস কৌশলের পথিকৃৎ। তিনি মিনিমালি ইনভেসিভ কার্ডিয়াক প্রসিডিউরের সমর্থক ও মেডোরায় তরুণ সার্জনদের মেন্টর।',
      dept: 'cardiology', photo: pick('doctor_male', 0), exp: 25, fee: 2000, featured: true, rating: 4.8, reviews: 287,
      days: [{ day: 1, slots: SLOT_MORNING }, { day: 3, slots: SLOT_MORNING }, { day: 5, slots: SLOT_EVENING }],
    },
    {
      slug: 'dr-nusrat-jahan', nameEn: 'Dr. Nusrat Jahan', nameBn: 'ডা. নুসরাত জাহান', specialtyEn: 'Neurology', specialtyBn: 'নিউরোলজি',
      designationEn: 'Consultant Neurologist', designationBn: 'কনসালট্যান্ট নিউরোলজিস্ট',
      qualEn: ['MBBS', 'MD (Neurology)', 'Fellowship in Epilepsy (UK)'], qualBn: ['এমবিবিএস', 'এমডি (নিউরোলজি)', 'এপিলেপসি ফেলোশিপ (ইউকে)'],
      bioEn: 'Dr. Nusrat Jahan specializes in epilepsy and stroke rehabilitation, having completed her fellowship at King\'s College Hospital. She established MEDORA\'s epilepsy monitoring unit and runs community stroke-awareness programs across Dhaka.',
      bioBn: 'ডা. নুসরাত জাহান এপিলেপসি ও স্ট্রোক রিহ্যাবিলিটেশনে বিশেষজ্ঞ, কিংস কলেজ হাসপাতাল থেকে ফেলোশিপ সম্পন্ন। তিনি মেডোরার এপিলেপসি মনিটরিং ইউনিট প্রতিষ্ঠা করেন ও ঢাকায় স্ট্রোক-সচেতনতা কর্মসূচি চালান।',
      dept: 'neurology', photo: pick('doctor_female', 1), exp: 15, fee: 1500, featured: true, rating: 4.9, reviews: 411,
      days: [{ day: 0, slots: SLOT_EVENING }, { day: 2, slots: SLOT_MORNING }, { day: 4, slots: SLOT_FULL }, { day: 5, slots: SLOT_MORNING }],
    },
    {
      slug: 'dr-kamal-hossain', nameEn: 'Dr. Kamal Hossain', nameBn: 'ডা. কামাল হোসেন', specialtyEn: 'Neurosurgery', specialtyBn: 'নিউরোসার্জারি',
      designationEn: 'Senior Consultant, Neurosurgery', designationBn: 'সিনিয়র কনসালট্যান্ট, নিউরোসার্জারি',
      qualEn: ['MBBS', 'MS (Neurosurgery)', 'Fellowship in Spine (Singapore)'], qualBn: ['এমবিবিএস', 'এমএস (নিউরোসার্জারি)', 'স্পাইন ফেলোশিপ (সিঙ্গাপুর)'],
      bioEn: 'Dr. Kamal Hossain performs neuro-navigation guided brain and spine surgeries with outcomes matching leading regional centers. His microdiscectomy series has helped hundreds of patients walk again without chronic pain.',
      bioBn: 'ডা. কামাল হোসেন নিউরো-নেভিগেশন নির্দেশিত ব্রেইন ও স্পাইন সার্জারি করেন যার ফলাফল অঞ্চলের শীর্ষ কেন্দ্রগুলোর সমতুল্য। তার মাইক্রোডিসেক্টমি সিরিজ শত শত রোগীকে দীর্ঘমেয়াদি ব্যথা ছাড়াই হাঁটতে সাহায্য করেছে।',
      dept: 'neurology', photo: pick('doctor_male', 1), exp: 19, fee: 2200, featured: false, rating: 4.7, reviews: 198,
      days: [{ day: 1, slots: SLOT_EVENING }, { day: 3, slots: SLOT_EVENING }, { day: 6, slots: SLOT_MORNING }],
    },
    {
      slug: 'dr-tanvir-chowdhury', nameEn: 'Dr. Tanvir Chowdhury', nameBn: 'ডা. তানভীর চৌধুরী', specialtyEn: 'Joint Replacement & Sports Medicine', specialtyBn: 'জয়েন্ট রিপ্লেসমেন্ট ও স্পোর্টস মেডিসিন',
      designationEn: 'Head of Orthopedics', designationBn: 'প্রধান অর্থোপেডিকস বিভাগ',
      qualEn: ['MBBS', 'MS (Orthopedics)', 'Fellowship in Arthroplasty (India)'], qualBn: ['এমবিবিএস', 'এমএস (অর্থোপেডিকস)', 'আর্থ্রোপ্লাস্টি ফেলোশিপ (ভারত)'],
      bioEn: 'A national-level athlete in his youth, Dr. Tanvir Chowdhury now keeps players and grandparents moving alike. He has completed over 2,000 knee and hip replacements using computer navigation and robotic assistance.',
      bioBn: 'তরুণ বয়সে জাতীয় পর্যায়ের ক্রীড়াবিদ, ডা. তানভীর চৌধুরী এখন খেলোয়াড় ও দাদু-দাদিকে সমানভাবে চলাফেরা রাখেন। কম্পিউটার নেভিগেশন ও রোবটিক সহায়তায় ২,০০০+ হাঁটু ও হিপ রিপ্লেসমেন্ট সম্পন্ন করেছেন।',
      dept: 'orthopedics', photo: pick('doctor_male', 2), exp: 18, fee: 1600, featured: true, rating: 4.8, reviews: 356,
      days: [{ day: 0, slots: SLOT_MORNING }, { day: 3, slots: SLOT_FULL }, { day: 5, slots: SLOT_MORNING }, { day: 6, slots: SLOT_EVENING }],
    },
    {
      slug: 'dr-farhana-karim', nameEn: 'Dr. Farhana Karim', nameBn: 'ডা. ফারহানা করিম', specialtyEn: 'Pediatrics & Neonatology', specialtyBn: 'পেডিয়াট্রিক্স ও নিওনেটোলজি',
      designationEn: 'Consultant Pediatrician', designationBn: 'কনসালট্যান্ট শিশু বিশেষজ্ঞ',
      qualEn: ['MBBS', 'FCPS (Pediatrics)', 'Fellowship in Neonatology (Australia)'], qualBn: ['এমবিবিএস', 'এফসিপিএস (পেডিয়াট্রিক্স)', 'নিওনেটোলজি ফেলোশিপ (অস্ট্রেলিয়া)'],
      bioEn: 'Parents across Dhaka know Dr. Farhana Karim for her gentle way with anxious children and equally anxious parents. She leads the Level-III NICU and champions newborn screening so every baby starts life with the best possible care.',
      bioBn: 'ঢাকার অভিভাবকরা ডা. ফারহানা করিমকে চেনেন অস্থির শিশু ও সমান চিন্তিত অভিভাবকদের প্রতি তার কোমল আচরণের জন্য। তিনি লেভেল-৩ নিকুর নেতৃত্ব দেন ও নবজাতক স্ক্রিনিংয়ের সমর্থক।',
      dept: 'pediatrics', photo: pick('doctor_female', 2), exp: 14, fee: 1200, featured: true, rating: 4.9, reviews: 523,
      days: [{ day: 0, slots: SLOT_EVENING }, { day: 1, slots: SLOT_MORNING }, { day: 3, slots: SLOT_MORNING }, { day: 4, slots: SLOT_EVENING }, { day: 6, slots: SLOT_MORNING }],
    },
    {
      slug: 'dr-shireen-akhter', nameEn: 'Dr. Shireen Akhter', nameBn: 'ডা. শিরিন আক্তার', specialtyEn: 'Obstetrics & Gynecology', specialtyBn: 'অবস্টেট্রিক্স ও গাইনোকোলজি',
      designationEn: 'Senior Consultant, Women\'s Health', designationBn: 'সিনিয়র কনসালট্যান্ট, নারী স্বাস্থ্য',
      qualEn: ['MBBS', 'FCPS (OBGYN)', 'Fellowship in High-Risk Obstetrics'], qualBn: ['এমবিবিএস', 'এফসিপিএস (ওবসগাইন)', 'হাই-রিস্ক অবস্টেট্রিক্স ফেলোশিপ'],
      bioEn: 'Dr. Shireen Akhter has guided more than 4,500 safe deliveries, including complex high-risk pregnancies referred from across the country. Her painless-delivery protocol and mother-baby friendly wards redefined childbirth at MEDORA.',
      bioBn: 'ডা. শিরিন আক্তার ৪,৫০০+ নিরাপদ প্রসবের নির্দেশনা দিয়েছেন, যার মধ্যে সারাদেশ থেকে রেফার করা জটিল হাই-রিস্ক প্রেগন্যান্সি রয়েছে। তার ব্যথামুক্ত প্রসব প্রটোকল ও মাদার-বেবি ফ্রেন্ডলি ওয়ার্ড মেডোরায় প্রসবের মান বদলে দিয়েছে।',
      dept: 'gynecology', photo: pick('doctor_female', 3), exp: 20, fee: 1500, featured: true, rating: 4.9, reviews: 468,
      days: [{ day: 2, slots: SLOT_MORNING }, { day: 4, slots: SLOT_MORNING }, { day: 6, slots: SLOT_FULL }],
    },
    {
      slug: 'dr-rashed-zaman', nameEn: 'Dr. Rashed Zaman', nameBn: 'ডা. রাশেদ জামান', specialtyEn: 'Medical Oncology', specialtyBn: 'মেডিকেল অঙ্কোলজি',
      designationEn: 'Consultant Oncologist', designationBn: 'কনসালট্যান্ট অঙ্কোলজিস্ট',
      qualEn: ['MBBS', 'MD (Oncology)', 'Fellowship in Medical Oncology (Canada)'], qualBn: ['এমবিবিএস', 'এমডি (অঙ্কোলজি)', 'মেডিকেল অঙ্কোলজি ফেলোশিপ (কানাডা)'],
      bioEn: 'Dr. Rashed Zaman believes cancer care should be as humane as it is scientific. He coordinates MEDORA\'s tumor board and brings international-standard immunotherapy protocols to patients who once had to travel abroad.',
      bioBn: 'ডা. রাশেদ জামান বিশ্বাস করেন ক্যান্সার চিকিৎসা যতটা বৈজ্ঞানিক, ততটা মানবিক হওয়া উচিত। তিনি মেডোরার টিউমার বোর্ড পরিচালনা করেন ও আন্তর্জাতিক মানের ইমিউনোথেরাপি প্রটোকল দেশে নিয়ে আসেন।',
      dept: 'oncology', photo: pick('doctor_male', 3), exp: 16, fee: 1800, featured: false, rating: 4.8, reviews: 214,
      days: [{ day: 1, slots: SLOT_MORNING }, { day: 3, slots: SLOT_MORNING }, { day: 5, slots: SLOT_MORNING }],
    },
    {
      slug: 'dr-mitali-das', nameEn: 'Dr. Mitali Das', nameBn: 'ডা. মিতালী দাস', specialtyEn: 'Dermatology', specialtyBn: 'ডার্মাটোলজি',
      designationEn: 'Consultant Dermatologist', designationBn: 'কনসালট্যান্ট ডার্মাটোলজিস্ট',
      qualEn: ['MBBS', 'DDV (Dermatology)', ' Fellowship in Laser Medicine'], qualBn: ['এমবিবিএস', 'ডিডিভি (ডার্মাটোলজি)', 'লেজার মেডিসিন ফেলোশিপ'],
      bioEn: 'From stubborn teenage acne to complex autoimmune skin disease, Dr. Mitali Das combines evidence-based medicine with an aesthetic eye. She introduced US-FDA approved laser protocols to MEDORA\'s dermatology studio.',
      bioBn: 'কিশোরী ব্রণ থেকে জটিল অটোইমিউন ত্বকের রোগ পর্যন্ত, ডা. মিতালী দাস প্রমাণভিত্তিক চিকিৎসার সাথে নান্দনিক দৃষ্টি মেলান। তিনি ইউএস-এফডিএ অনুমোদিত লেজার প্রটোকল মেডোরায় চালু করেন।',
      dept: 'dermatology', photo: pick('doctor_female', 4), exp: 12, fee: 1200, featured: false, rating: 4.7, reviews: 331,
      days: [{ day: 0, slots: SLOT_MORNING }, { day: 2, slots: SLOT_EVENING }, { day: 4, slots: SLOT_EVENING }, { day: 6, slots: SLOT_MORNING }],
    },
    {
      slug: 'dr-imran-sarker', nameEn: 'Dr. Imran Sarker', nameBn: 'ডা. ইমরান সরকার', specialtyEn: 'Implantology & Maxillofacial Surgery', specialtyBn: 'ইমপ্ল্যান্টোলজি ও ম্যাক্সিলোফেসিয়াল সার্জারি',
      designationEn: 'Chief Dental Surgeon', designationBn: 'প্রধান ডেন্টাল সার্জন',
      qualEn: ['BDS', 'FCPS (Oral & Maxillofacial Surgery)'], qualBn: ['বিডিএস', 'এফসিপিএস (ওরাল ও ম্যাক্সিলোফেসিয়াল সার্জারি)'],
      bioEn: 'Dr. Imran Sarker leads MEDORA\'s dental studios with a painless-first philosophy. His same-day ceramic crown workflow and digital smile design have made him one of Dhaka\'s most sought-after dental surgeons.',
      bioBn: 'ডা. ইমরান সরকার ব্যথামুক্ত-প্রথম দর্শন নিয়ে মেডোরার ডেন্টাল স্টুডিও পরিচালনা করেন। তার একদিনের সিরামিক ক্রাউন ওয়ার্কফ্লো ও ডিজিটাল স্মাইল ডিজাইন তাকে ঢাকার অন্যতম সমাদৃত ডেন্টাল সার্জন বানিয়েছে।',
      dept: 'dental', photo: pick('doctor_male', 4), exp: 13, fee: 1000, featured: false, rating: 4.7, reviews: 189,
      days: [{ day: 1, slots: SLOT_EVENING }, { day: 3, slots: SLOT_EVENING }, { day: 6, slots: SLOT_EVENING }],
    },
    {
      slug: 'dr-parveen-sultana', nameEn: 'Dr. Parveen Sultana', nameBn: 'ডা. পারভীন সুলতানা', specialtyEn: 'Cataract & Refractive Surgery', specialtyBn: 'ক্যাটারাক্ট ও রিফ্র্যাক্টিভ সার্জারি',
      designationEn: 'Consultant Ophthalmologist', designationBn: 'কনসালট্যান্ট চক্ষু বিশেষজ্ঞ',
      qualEn: ['MBBS', 'MS (Ophthalmology)', 'Fellowship in Phaco (Thailand)'], qualBn: ['এমবিবিএস', 'এমএস (অপথ্যালমোলজি)', 'ফ্যাকো ফেলোশিপ (থাইল্যান্ড)'],
      bioEn: 'Over 9,000 patients see clearly today because of Dr. Parveen Sultana\'s micro-incision phaco surgeries. She also runs the pediatric eye clinic, ensuring squint and lazy-eye are caught early.',
      bioBn: '৯,০০০+ রোগী আজ স্পষ্ট দেখছেন ডা. পারভীন সুলতানার মাইক্রো-ইনসিশন ফ্যাকো সার্জারির জন্য। তিনি শিশু চক্ষু ক্লিনিকও চালান, যাতে স্কুইন্ট ও লেজি-আই আগেই ধরা পড়ে।',
      dept: 'ophthalmology', photo: pick('doctor_female', 5), exp: 17, fee: 1300, featured: false, rating: 4.8, reviews: 264,
      days: [{ day: 0, slots: SLOT_MORNING }, { day: 3, slots: SLOT_MORNING }, { day: 5, slots: SLOT_EVENING }],
    },
    {
      slug: 'dr-arif-mehmood', nameEn: 'Dr. Arif Mehmood', nameBn: 'ডা. আরিফ মেহমুদ', specialtyEn: 'Internal Medicine & Diabetology', specialtyBn: 'ইন্টার্নাল মেডিসিন ও ডায়াবেটোলজি',
      designationEn: 'Senior Consultant, Internal Medicine', designationBn: 'সিনিয়র কনসালট্যান্ট, ইন্টার্নাল মেডিসিন',
      qualEn: ['MBBS', 'MRCP (UK)', 'Fellowship in Diabetology'], qualBn: ['এমবিবিএস', 'এমআরসিপি (ইউকে)', 'ডায়াবেটোলজি ফেলোশিপ'],
      bioEn: 'Dr. Arif Mehmood manages thousands of patients with diabetes and hypertension through structured, preventive-first programs. His chronic-disease follow-up system has cut emergency admissions among his patients by a third.',
      bioBn: 'ডা. আরিফ মেহমুদ কাঠামোবদ্ধ প্রতিরোধ-প্রথম প্রোগ্রামের মাধ্যমে হাজার হাজার ডায়াবেটিস ও উচ্চ রক্তচাপের রোগী পরিচালনা করেন। তার ক্রনিক-ডিজিজ ফলো-আপ সিস্টেম রোগীদের ইমার্জেন্সি ভর্তি এক-তৃতীয়াংশ কমিয়েছে।',
      dept: 'internal-medicine', photo: pick('doctor_male', 5), exp: 21, fee: 1200, featured: false, rating: 4.8, reviews: 392,
      days: [{ day: 0, slots: SLOT_EVENING }, { day: 2, slots: SLOT_FULL }, { day: 4, slots: SLOT_MORNING }, { day: 6, slots: SLOT_MORNING }],
    },
    {
      slug: 'dr-lubna-haque', nameEn: 'Dr. Lubna Haque', nameBn: 'ডা. লুবনা হক', specialtyEn: 'Internal Medicine & Preventive Health', specialtyBn: 'ইন্টার্নাল মেডিসিন ও প্রিভেন্টিভ হেলথ',
      designationEn: 'Consultant Internist', designationBn: 'কনসালট্যান্ট ইন্টার্নিস্ট',
      qualEn: ['MBBS', 'MD (Internal Medicine)'], qualBn: ['এমবিবিএস', 'এমডি (ইন্টার্নাল মেডিসিন)'],
      bioEn: 'Dr. Lubna Haque designs MEDORA\'s health checkup packages and translates lab numbers into practical lifestyle plans. Patients praise her unhurried consultations and honest, clear explanations.',
      bioBn: 'ডা. লুবনা হক মেডোরার হেলথ চেকআপ প্যাকেজ ডিজাইন করেন ও ল্যাব রিপোর্টকে বাস্তব লাইফস্টাইল পরিকল্পনায় রূপ দেন। রোগীরা তার অনুভূতিসম্মত পরামর্শ ও স্পষ্ট ব্যাখ্যার প্রশংসা করেন।',
      dept: 'internal-medicine', photo: pick('doctor_female', 6), exp: 11, fee: 1000, featured: false, rating: 4.8, reviews: 245,
      days: [{ day: 1, slots: SLOT_MORNING }, { day: 3, slots: SLOT_EVENING }, { day: 5, slots: SLOT_FULL }],
    },
    {
      slug: 'dr-zahid-hossain', nameEn: 'Dr. Zahid Hossain', nameBn: 'ডা. জাহিদ হোসেন', specialtyEn: 'Emergency Medicine', specialtyBn: 'ইমার্জেন্সি মেডিসিন',
      designationEn: 'Director of Emergency Services', designationBn: 'পরিচালক, ইমার্জেন্সি সেবা',
      qualEn: ['MBBS', 'Fellowship in Emergency Medicine', 'ACLS & ATLS Instructor'], qualBn: ['এমবিবিএস', 'ইমার্জেন্সি মেডিসিন ফেলোশিপ', 'এসিএলএস ও এটিএলএস ইনস্ট্রাক্টর'],
      bioEn: 'Dr. Zahid Hossain built MEDORA\'s emergency department around one rule: door-to-doctor under ten minutes. A certified ACLS and ATLS instructor, he trains our paramedic corps and leads the trauma response team.',
      bioBn: 'ডা. জাহিদ হোসেন মেডোরার ইমার্জেন্সি বিভাগ একটি নিয়মে গড়েছেন: ডোর-টু-ডক্টর দশ মিনিটের মধ্যে। সার্টিফাইড এসিএলএস ও এটিএলএস ইনস্ট্রাক্টর হিসেবে তিনি প্যারামেডিক দলকে প্রশিক্ষণ দেন ও ট্রমা রেসপন্স টিমের নেতৃত্ব দেন।',
      dept: 'emergency', photo: pick('doctor_male', 6), exp: 15, fee: 900, featured: false, rating: 4.9, reviews: 176,
      languages: ['English', 'Bangla', 'Urdu'],
      days: [{ day: 0, slots: SLOT_FULL }, { day: 1, slots: SLOT_FULL }, { day: 2, slots: SLOT_FULL }, { day: 3, slots: SLOT_FULL }, { day: 4, slots: SLOT_FULL }, { day: 5, slots: SLOT_FULL }, { day: 6, slots: SLOT_FULL }],
    },
    {
      slug: 'dr-rumana-malik', nameEn: 'Dr. Rumana Malik', nameBn: 'ডা. রুমানা মালিক', specialtyEn: 'Physiotherapy & Rehabilitation', specialtyBn: 'ফিজিওথেরাপি ও রিহ্যাবিলিটেশন',
      designationEn: 'Head of Rehabilitation', designationBn: 'প্রধান রিহ্যাবিলিটেশন বিভাগ',
      qualEn: ['BPT', 'MPT (Neuro Physiotherapy)', 'Certified Sports Therapist'], qualBn: ['বিপিটি', 'এমপিটি (নিউরো ফিজিওথেরাপি)', 'সার্টিফাইড স্পোর্টস থেরাপিস্ট'],
      bioEn: 'Dr. Rumana Malik returns stroke survivors to their families and athletes to the field. Her goal-driven rehab plans with measurable milestones are trusted across our cardiac, orthopedic and neuro teams.',
      bioBn: 'ডা. রুমানা মালিক স্ট্রোক-জয়ীদের পরিবারে ও ক্রীড়াবিদদের মাঠে ফেরত আনেন। তার লক্ষ্য-নির্ধারিত রিহ্যাব পরিকল্পনা কার্ডিয়াক, অর্থোপেডিক ও নিউরো টিমের আস্থার জায়গা।',
      dept: 'rehabilitation', photo: pick('doctor_female', 7), exp: 12, fee: 800, featured: false, rating: 4.8, reviews: 158,
      days: [{ day: 0, slots: SLOT_MORNING }, { day: 2, slots: SLOT_MORNING }, { day: 4, slots: SLOT_MORNING }, { day: 6, slots: SLOT_MORNING }],
    },
    {
      slug: 'dr-faisal-rahman', nameEn: 'Dr. Faisal Rahman', nameBn: 'ডা. ফয়সাল রহমান', specialtyEn: 'Diagnostic Radiology', specialtyBn: 'ডায়াগনস্টিক রেডিওলজি',
      designationEn: 'Chief Radiologist', designationBn: 'প্রধান রেডিওলজিস্ট',
      qualEn: ['MBBS', 'MD (Radiology & Imaging)'], qualBn: ['এমবিবিএস', 'এমডি (রেডিওলজি ও ইমেজিং)'],
      bioEn: 'Dr. Faisal Rahman reads more than 60 imaging studies a day across MRI, CT and ultrasound, and chairs MEDORA\'s imaging quality board. His structured reporting keeps our clinicians confident in every diagnosis.',
      bioBn: 'ডা. ফয়সাল রহমান প্রতিদিন এমআরআই, সিটি ও আল্ট্রাসাউন্ডে ৬০-এরও বেশি ইমেজিং পড়েন ও মেডোরার ইমেজিং কোয়ালিটি বোর্ডের সভাপতি। তার স্ট্রাকচার্ড রিপোর্টিং ক্লিনিশিয়ানদের প্রতিটি রোগনির্ণয়ে আত্মবিশ্বাসী রাখে।',
      dept: 'internal-medicine', photo: pick('doctor_male', 7), exp: 14, fee: 1100, featured: false, rating: 4.7, reviews: 132,
      days: [{ day: 1, slots: SLOT_MORNING }, { day: 4, slots: SLOT_EVENING }],
    },
  ]

  const doctors: Record<string, string> = {}
  for (const d of docs) {
    const row = await db.doctor.create({
      data: {
        slug: d.slug, nameEn: d.nameEn, nameBn: d.nameBn,
        specialtyEn: d.specialtyEn, specialtyBn: d.specialtyBn,
        designationEn: d.designationEn, designationBn: d.designationBn,
        qualificationsEn: JSON.stringify(d.qualEn), qualificationsBn: JSON.stringify(d.qualBn),
        bioEn: d.bioEn, bioBn: d.bioBn,
        photo: d.photo, departmentId: departments[d.dept],
        experienceYears: d.exp, consultationFee: d.fee,
        languages: JSON.stringify(d.languages || ['English', 'Bangla']),
        locationEn: 'MEDORA Tower A, Level ' + (4 + (d.exp % 5)) + ', Gulshan 2, Dhaka',
        locationBn: 'মেডোরা টাওয়ার এ, লেভেল ' + (4 + (d.exp % 5)) + ', গুলশান ২, ঢাকা',
        rating: d.rating, reviewCount: d.reviews, isFeatured: d.featured,
      },
    })
    doctors[d.slug] = row.id
    for (const s of d.days) {
      await db.doctorSchedule.create({ data: { doctorId: row.id, day: s.day, slots: JSON.stringify(s.slots), isAvailable: true } })
    }
  }
  console.log(`✓ ${docs.length} doctors with schedules`)

  // ---------- SERVICES ----------
  const services = [
    { titleEn: '24/7 Emergency Care', titleBn: '২৪/৭ ইমার্জেন্সি কেয়ার', descEn: 'Fully staffed emergency department with resuscitation bays, trauma teams and door-to-doctor under ten minutes.', descBn: 'রিসাসিটেশন বে ও ট্রমা টিমসহ সম্পূর্ণ মানবসম্পদযুক্ত ইমার্জেন্সি বিভাগ, ডোর-টু-ডক্টর দশ মিনিটের মধ্যে।', icon: 'Ambulance', category: 'EMERGENCY' },
    { titleEn: 'ICU & Critical Care', titleBn: 'আইসিইউ ও ক্রিটিক্যাল কেয়ার', descEn: 'Forty-two ICU beds with invasive ventilation, continuous renal replacement and 1:2 nursing ratios.', descBn: 'ইনভেসিভ ভেন্টিলেশন, সিআরআরটি ও ১:২ নার্সিং অনুপাতসহ বিয়াল্লিশটি আইসিইউ বেড।', icon: 'BedDouble', category: 'EMERGENCY' },
    { titleEn: 'Advanced Imaging (MRI & CT)', titleBn: 'অ্যাডভান্সড ইমেজিং (এমআরআই ও সিটি)', descEn: '3-Tesla MRI, 128-slice CT and digital X-ray with same-day reporting by fellowship-trained radiologists.', descBn: '৩-টেসলা এমআরআই, ১২৮-স্লাইস সিটি ও ডিজিটাল এক্স-রে, একই দিনে ফেলোশিপ-প্রশিক্ষিত রেডিওলজিস্টের রিপোর্ট।', icon: 'ScanLine', category: 'DIAGNOSTIC' },
    { titleEn: 'Laboratory Medicine', titleBn: 'ল্যাবরেটরি মেডিসিন', descEn: 'Fully automated clinical lab — biochemistry, pathology, microbiology and molecular PCR — accredited to international standards.', descBn: 'সম্পূর্ণ অটোমেটেড ক্লিনিক্যাল ল্যাব — বায়োকেমিস্ট্রি, প্যাথলজি, মাইক্রোবায়োলজি ও মলিকুলার পিসিআর — আন্তর্জাতিক মানে।', icon: 'FlaskConical', category: 'DIAGNOSTIC' },
    { titleEn: 'Modern Operation Theatres', titleBn: 'আধুনিক অপারেশন থিয়েটার', descEn: 'Ten laminar-flow OTs with neuro-navigation, robotic assistance and dedicated cardiac surgical suites.', descBn: 'নিউরো-নেভিগেশন, রোবটিক সহায়তা ও ডেডিকেটেড কার্ডিয়াক সুইটসহ দশটি ল্যামিনার-ফ্লো ওটি।', icon: 'Cross', category: 'GENERAL' },
    { titleEn: '24/7 Pharmacy', titleBn: '২৪/৭ ফার্মেসি', descEn: 'In-house pharmacy stocking genuine medicines with pharmacist counseling on every prescription.', descBn: 'ইন-হাউস ফার্মেসিতে জেনুইন ওষুধ এবং প্রতিটি প্রেসক্রিপশনে ফার্মাসিস্ট কাউন্সেলিং।', icon: 'Pill', category: 'GENERAL' },
    { titleEn: 'Telemedicine Consultations', titleBn: 'টেলিমেডিসিন পরামর্শ', descEn: 'Secure video consultations with your doctor from anywhere, with digital prescriptions and follow-up reminders.', descBn: 'যেকোনো জায়গা থেকে নিরাপদ ভিডিও পরামর্শ, ডিজিটাল প্রেসক্রিপশন ও ফলো-আপ রিমাইন্ডারসহ।', icon: 'CircuitBoard', category: 'GENERAL' },
    { titleEn: 'Advanced Life Support Ambulance', titleBn: 'অ্যাডভান্সড লাইফ সাপোর্ট অ্যাম্বুলেন্স', descEn: 'GPS-tracked ALS ambulances with tele-linked paramedics for safe pre-hospital care and inter-facility transfer.', descBn: 'জিপিএস-ট্র্যাকড এএলএস অ্যাম্বুলেন্স, টেলি-লিংকড প্যারামেডিকসহ নিরাপদ প্রি-হাসপাতাল যত্ন ও ট্রান্সফার।', icon: 'Ambulance', category: 'EMERGENCY' },
    { titleEn: 'Health Screening Center', titleBn: 'হেলথ স্ক্রিনিং সেন্টার', descEn: 'One-visit executive checkups with same-day reports, physician review and personalized lifestyle plans.', descBn: 'এক ভিজিটে এক্সিকিউটিভ চেকআপ — একই দিনে রিপোর্ট, চিকিৎসকের পর্যালোচনা ও ব্যক্তিগত লাইফস্টাইল পরিকল্পনা।', icon: 'ClipboardPlus', category: 'DIAGNOSTIC' },
    { titleEn: 'Cardiac Cath Lab', titleBn: 'কার্ডিয়াক ক্যাথ ল্যাব', descEn: 'Digital cath lab for coronary angiography, angioplasty and pacemaker implants around the clock.', descBn: 'করোনারি অ্যানজিওগ্রাফি, অ্যানজিওপ্লাস্টি ও পেসমেকার ইমপ্লান্টের জন্য ডিজিটাল ক্যাথ ল্যাব, দিন-রাত।', icon: 'HeartPulse', category: 'DIAGNOSTIC' },
    { titleEn: 'Physiotherapy & Rehab Gym', titleBn: 'ফিজিওথেরাপি ও রিহ্যাব জিম', descEn: 'Modern rehabilitation gym with certified therapists, gait training and post-surgical recovery programs.', descBn: 'সার্টিফাইড থেরাপিস্ট, গেইট ট্রেনিং ও পোস্ট-সার্জিক্যাল রিকভারি প্রোগ্রামসহ আধুনিক রিহ্যাব জিম।', icon: 'Dumbbell', category: 'GENERAL' },
    { titleEn: 'International Patient Services', titleBn: 'আন্তর্জাতিক রোগী সেবা', descEn: 'Dedicated coordinators, visa assistance, interpreter support and transparent package pricing for overseas patients.', descBn: 'বিদেশি রোগীদের জন্য ডেডিকেটেড কোঅর্ডিনেটর, ভিসা সহায়তা, ইন্টারপ্রেটার ও স্বচ্ছ প্যাকেজ মূল্য।', icon: 'HeartHandshake', category: 'GENERAL' },
  ]

  const serviceImages = [
    ['operating_theatre'], ['hospital_room', 'medical_tech'], ['mri_machine', 'medical_tech'], ['laboratory'], ['operating_theatre'], ['pharmacy'],
    ['medical_tech'], ['emergency_exterior', 'hospital_building'], ['health_checkup'], ['health_checkup', 'consultation'], ['physiotherapy'], ['medical_team'],
  ]
  for (let i = 0; i < services.length; i++) {
    await db.healthcareService.create({
      data: { ...services[i], image: pick(serviceImages[i][0], i, serviceImages[i].concat(['medical_team'])), order: i + 1 },
    })
  }
  console.log(`✓ ${services.length} services`)

  // ---------- PACKAGES ----------
  const packages = [
    {
      nameEn: 'MEDORA Essential Checkup', nameBn: 'মেডোরা এসেনশিয়াল চেকআপ', price: 2500, originalPrice: 3200,
      descEn: 'A complete baseline health screen for busy lives — blood profile, ECG, chest X-ray and physician review.', descBn: 'ব্যস্ত জীবনের জন্য সম্পূর্ণ বেসলাইন স্বাস্থ্য পরীক্ষা — ব্লাড প্রোফাইল, ইসিজি, চেস্ট এক্স-রে ও চিকিৎসকের পর্যালোচনা।',
      featuresEn: ['Complete blood count & blood sugar', 'Lipid & liver function profile', 'Resting ECG', 'Chest X-ray (digital)', 'Physician consultation & report', '10% discount on follow-ups'],
      featuresBn: ['সিবিসি ও রক্তে সুগার', 'লিপিড ও লিভার ফাংশন প্রোফাইল', 'রেস্টিং ইসিজি', 'ডিজিটাল চেস্ট এক্স-রে', 'চিকিৎসক পরামর্শ ও রিপোর্ট', 'ফলো-আপে ১০% ছাড়'],
      image: pick('health_checkup', 0), isPopular: false,
    },
    {
      nameEn: 'Premium Health Screen', nameBn: 'প্রিমিয়াম হেলথ স্ক্রিন', price: 5500, originalPrice: 7000,
      descEn: 'Our most popular annual screen — adds ultrasound, thyroid and kidney panels plus diet coaching.', descBn: 'আমাদের সবচেয়ে জনপ্রিয় বার্ষিক স্ক্রিন — আল্ট্রাসাউন্ড, থাইরয়েড ও কিডনি প্যানেল এবং ডায়েট কোচিং সহ।',
      featuresEn: ['Everything in Essential', 'Abdominal ultrasound', 'Thyroid function panel', 'Kidney function panel', 'Urine routine & micro', 'Dietician consultation'],
      featuresBn: ['এসেনশিয়াল সমস্ত কিছু', 'অ্যাবডমিনাল আল্ট্রাসাউন্ড', 'থাইরয়েড ফাংশন প্যানেল', 'কিডনি ফাংশন প্যানেল', 'ইউরিন রুটিন ও মাইক্রো', 'ডায়েটিশিয়ান পরামর্শ'],
      image: pick('health_checkup', 1), isPopular: true,
    },
    {
      nameEn: 'Executive Full Body', nameBn: 'এক্সিকিউটিভ ফুল বডি', price: 9500, originalPrice: 12000,
      descEn: 'The definitive annual executive checkup with CT imaging, cardiac stress test and specialist reviews.', descBn: 'সিটি ইমেজিং, কার্ডিয়াক স্ট্রেস টেস্ট ও বিশেষজ্ঞ পর্যালোচনাসহ নিশ্চিত বার্ষিক এক্সিকিউটিভ চেকআপ।',
      featuresEn: ['Everything in Premium', 'CT chest (low dose)', 'Treadmill stress test', 'Eye & dental screening', 'Specialist consultation (2 disciplines)', 'Lounge access & priority booking'],
      featuresBn: ['প্রিমিয়াম সমস্ত কিছু', 'সিটি চেস্ট (লো ডোজ)', 'ট্রেডমিল স্ট্রেস টেস্ট', 'চোখ ও ডেন্টাল স্ক্রিনিং', 'বিশেষজ্ঞ পরামর্শ (২ বিভাগ)', 'লাউঞ্জ অ্যাক্সেস ও অগ্রাধিকার বুকিং'],
      image: pick('medical_tech', 1), isPopular: false,
    },
    {
      nameEn: 'Cardiac Care Package', nameBn: 'কার্ডিয়াক কেয়ার প্যাকেজ', price: 7500, originalPrice: 9500,
      descEn: 'Heart-focused screening with echo, stress testing and cardiologist consultation for lasting peace of mind.', descBn: 'ইকো, স্ট্রেস টেস্ট ও কার্ডিওলজিস্ট পরামর্শসহ হৃদয়-কেন্দ্রিক স্ক্রিনিং — দীর্ঘস্থায়ী মানসিক প্রশান্তির জন্য।',
      featuresEn: ['Echocardiography', 'Treadmill stress test', 'Lipid profile (advanced)', 'Holter monitoring (24h)', 'Cardiologist consultation', 'Cardiac diet plan'],
      featuresBn: ['ইকোকার্ডিওগ্রাফি', 'ট্রেডমিল স্ট্রেস টেস্ট', 'অ্যাডভান্সড লিপিড প্রোফাইল', 'হোল্টার মনিটরিং (২৪ ঘণ্টা)', 'কার্ডিওলজিস্ট পরামর্শ', 'কার্ডিয়াক ডায়েট প্ল্যান'],
      image: pick('cardiology', 1, ['health_checkup', 'consultation']), isPopular: false,
    },
    {
      nameEn: 'Women\'s Wellness Package', nameBn: 'উইমেনস ওয়েলনেস প্যাকেজ', price: 4800, originalPrice: 6000,
      descEn: 'Comprehensive women\'s health screen with gynecologist consultation, bone density and hormone panel.', descBn: 'গাইনোকোলজিস্ট পরামর্শ, বোন ডেন্সিটি ও হরমোন প্যানেলসহ সম্পূর্ণ নারী স্বাস্থ্য স্ক্রিন।',
      featuresEn: ['Gynecologist consultation', 'Pap smear & breast exam', 'Hormone panel', 'Bone density (DEXA)', 'Ultrasound pelvis', 'Nutrition counseling'],
      featuresBn: ['গাইনোকোলজিস্ট পরামর্শ', 'প্যাপ স্মিয়ার ও ব্রেস্ট পরীক্ষা', 'হরমোন প্যানেল', 'বোন ডেন্সিটি (ডেক্সা)', 'আল্ট্রাসাউন্ড পেলভিস', 'পুষ্টি কাউন্সেলিং'],
      image: pick('maternity', 1), isPopular: false,
    },
    {
      nameEn: 'Diabetes Care Package', nameBn: 'ডায়াবেটিস কেয়ার প্যাকেজ', price: 3800, originalPrice: 5000,
      descEn: 'A full diabetes management bundle — HbA1c, organ screening, eye check and endocrinologist review.', descBn: 'সম্পূর্ণ ডায়াবেটিস ব্যবস্থাপনা বান্ডল — HbA1c, অঙ্গ স্ক্রিনিং, চোখের পরীক্ষা ও এন্ডোক্রিনোলজিস্ট পর্যালোচনা।',
      featuresEn: ['HbA1c & fasting glucose', 'Kidney & liver screening', 'Diabetic retinopathy eye exam', 'Foot screening', 'Endocrinologist consultation', 'Glucose monitoring training'],
      featuresBn: ['HbA1c ও ফাস্টিং গ্লুকোজ', 'কিডনি ও লিভার স্ক্রিনিং', 'ডায়াবেটিক রেটিনোপ্যাথি চোখ পরীক্ষা', 'ফুট স্ক্রিনিং', 'এন্ডোক্রিনোলজিস্ট পরামর্শ', 'গ্লুকোজ মনিটরিং প্রশিক্ষণ'],
      image: pick('laboratory', 1), isPopular: false,
    },
  ]
  for (let i = 0; i < packages.length; i++) {
    await db.healthPackage.create({ data: { ...packages[i], featuresEn: JSON.stringify(packages[i].featuresEn), featuresBn: JSON.stringify(packages[i].featuresBn), order: i + 1 } })
  }
  console.log(`✓ ${packages.length} packages`)

  // ---------- TESTIMONIALS ----------
  const testimonials = [
    { patientName: 'Sabrina Chowdhury', locationEn: 'Gulshan, Dhaka', locationBn: 'গুলশান, ঢাকা', contentEn: 'When my father had chest pain at midnight, MEDORA\'s chest-pain unit had him in the cath lab within the hour. Today he walks four kilometers a day. We will never forget that speed.', contentBn: 'আমার বাবার মাঝরাতে বুকে ব্যথা হলে, মেডোরার চেস্ট-পেইন ইউনিট এক ঘণ্টার মধ্যে তাকে ক্যাথ ল্যাবে নেয়। আজ তিনি প্রতিদিন চার কিলোমিটার হাঁটেন। আমরা এই গতি কখনো ভুলব না।', rating: 5, photo: null },
    { patientName: 'Rafiqul Islam', locationEn: 'Uttara, Dhaka', locationBn: 'উত্তরা, ঢাকা', contentEn: 'Dr. Tanvir replaced both my knees and I was walking with support the next morning. The physiotherapy team pushed me gently every day. Six months later, I climbed the stairs of my mosque again.', contentBn: 'ডা. তানভীর আমার দুই হাঁটু রিপ্লেস করেছেন এবং পরদিন সকালেই আমি সাপোর্ট নিয়ে হাঁটছিলাম। ফিজিওথেরাপি টিম প্রতিদিন নরমভাবে আমাকে এগিয়ে দিয়েছে। ছয় মাস পর আবার মসজিদের সিঁড়ি বেয়ে উঠেছি।', rating: 5, photo: null },
    { patientName: 'Nadia Haque', locationEn: 'Dhanmondi, Dhaka', locationBn: 'ধানমন্ডি, ঢাকা', contentEn: 'My twin girls were born at 32 weeks and spent three weeks in the NICU. The nurses sent us photos every day and called us family. That warmth is why our whole family now uses MEDORA.', contentBn: 'আমার যমজ মেয়ে ৩২ সপ্তাহে জন্ম নেয় ও তিন সপ্তাহ নিকুতে ছিল। নার্সরা প্রতিদিন আমাদের ছবি পাঠাতেন ও আমাদের পরিবার বলতেন। এই উষ্ণতার কারণেই আমাদের পুরো পরিবার এখন মেডোরায় চিকিৎসা নেয়।', rating: 5, photo: null },
    { patientName: 'Kamrul Hasan', locationEn: 'Mirpur, Dhaka', locationBn: 'মিরপুর, ঢাকা', contentEn: 'Booking online took two minutes and I got a real reference number instantly. The cardiology department confirmed my appointment the same afternoon. Modern healthcare, Bangladeshi warmth.', contentBn: 'অনলাইনে বুকিং দুই মিনিট লেগেছে ও সাথে সাথেই আসল রেফারেন্স নম্বর পেয়েছি। কার্ডিওলজি বিভাগ একই দুপুরে অ্যাপয়েন্টমেন্ট কনফার্ম করে। আধুনিক স্বাস্থ্যসেবা, বাংলাদেশি উষ্ণতা।', rating: 5, photo: null },
    { patientName: 'Farzana Yusuf', locationEn: 'Bashundhara, Dhaka', locationBn: 'বসুন্ধরা, ঢাকা', contentEn: 'Dr. Nusrat explained my mother\'s stroke recovery plan in Bangla and English, drawing diagrams until we truly understood. Six months of rehab later, Ammu is speaking clearly again.', contentBn: 'ডা. নুসরাত আমার মায়ের স্ট্রোক রিকভারি প্ল্যান বাংলা ও ইংরেজিতে ব্যাখ্যা করেছেন, আমরা যতক্ষণ না বুঝি ততক্ষণ ছবি এঁকেছেন। ছয় মাস রিহ্যাবের পর আম্মু আবার স্পষ্ট কথা বলছেন।', rating: 5, photo: null },
    { patientName: 'Tanveer Chowdhury', locationEn: 'Toronto, Canada', locationBn: 'টরন্টো, কানাডা', contentEn: 'I flew in from Canada for my annual executive checkup. The international patient desk arranged everything — airport pickup to reports on my phone before I flew back. World-class indeed.', contentBn: 'আমি কানাডা থেকে বার্ষিক এক্সিকিউটিভ চেকআপের জন্য এসেছি। ইন্টারন্যাশনাল পেশেন্ট ডেস্ক সব গুছিয়েছে — এয়ারপোর্ট পিকআপ থেকে উড়ে যাওয়ার আগে ফোনে রিপোর্ট। সত্যিই বিশ্বমানের।', rating: 5, photo: null },
  ]
  for (let i = 0; i < testimonials.length; i++) {
    await db.testimonial.create({ data: { ...testimonials[i], order: i + 1 } })
  }
  console.log(`✓ ${testimonials.length} testimonials`)

  // ---------- ARTICLES ----------
  const articles = [
    {
      slug: 'protect-your-heart-after-40', titleEn: 'Protecting Your Heart After 40', titleBn: '৪০-এর পরে হৃদয়ের যত্ন',
      excerptEn: 'Cardiovascular disease is the leading cause of death in Bangladesh — but most risk factors are manageable when caught early.', excerptBn: 'বাংলাদেশে হৃদরোগ মৃত্যুর প্রধান কারণ — কিন্তু বেশিরভাগ ঝুঁকির উপাদান আগে ধরা পড়লে নিয়ন্ত্রণযোগ্য।',
      categoryEn: 'Cardiology', categoryBn: 'কার্ডিওলজি', author: 'Dr. Amina Rahman', readMinutes: 5, image: pick('cardiology', 2),
      contentEn: 'Heart disease rarely announces itself with drama. For most people over forty, it builds silently through blood pressure creep, rising cholesterol and insulin resistance — all measurable years before the first symptom.\n\nStart with the numbers. A yearly lipid profile, blood pressure log and fasting glucose give you the three most powerful predictors of cardiac risk. If your LDL cholesterol is above 130 mg/dL or your blood pressure sits above 130/85, your arteries are quietly aging faster than you are.\n\nMovement is medicine. Thirty minutes of brisk walking five days a week lowers cardiac risk by roughly a third — more than most medications ever will. Add two meatless days a week, replace fried snacks with nuts, and treat sleep as a prescription, not a luxury.\n\nFinally, know the emergency signs: chest pressure lasting more than minutes, pain radiating to jaw or left arm, shortness of breath with cold sweat. Call MEDORA\'s emergency line immediately — our door-to-doctor time is under ten minutes, and in cardiac emergencies, minutes are muscle.',
      contentBn: 'হৃদরোগ কখনোই নাটকীয়ভাবে ঘোষণা দেয় না। চল্লিশোর্ধের বেশিরভাগ মানুষের ক্ষেত্রে এটি নীরবে বেড়ে যায় — বাড়তে থাকা রক্তচাপ, কোলেস্টেরল ও ইনসুলিন রেজিস্ট্যান্সের মাধ্যমে — যা প্রথম উপসর্গের বহু বছর আগেই পরিমাপযোগ্য।\n\nসংখ্যা দিয়ে শুরু করুন। বার্ষিক লিপিড প্রোফাইল, রক্তচাপের খাতা ও ফাস্টিং গ্লুকোজ কার্ডিয়াক ঝুঁকির তিনটি সবচেয়ে শক্তিশালী সূচক। LDL ১৩০ mg/dL এর বেশি বা রক্তচাপ ১৩০/৮৫ এর বেশি হলে আপনার ধমনী আপনার চেয়ে দ্রুত বুড়ো হচ্ছে।\n\nচলাফেরা ওষুধ। সপ্তাহে পাঁচদিন ত্রিশ মিনিট দ্রুত হাঁটা কার্ডিয়াক ঝুঁকি প্রায় এক-তৃতীয়াংশ কমায় — বেশিরভাগ ওষুধের চেয়ে বেশি। সপ্তাহে দুই দিন মাংস ছাড়া খাবেন, ভাজাপোড়ার বদলে বাদাম খাবেন, ঘুমকে ওষুধ মনে করবেন।\n\nসবশেষে, ইমার্জেন্সি লক্ষণ জানুন: কয়েক মিনিটের বেশি স্থায়ী বুকে চাপ, চোয়াল বা বাম হাতে ব্যথা ছড়ানো, ঠান্ডা ঘামের সাথে শ্বাসকষ্ট। সাথে সাথে মেডোরার ইমার্জেন্সি লাইনে কল করুন — আমাদের ডোর-টু-ডক্টর সময় দশ মিনিটের কম, আর কার্ডিয়াক ইমার্জেন্সিতে প্রতিটি মিনিট হৃদপেশি।',
      featured: true,
    },
    {
      slug: 'stroke-golden-hour', titleEn: 'Stroke: Every Minute in the Golden Hour Counts', titleBn: 'স্ট্রোক: গোল্ডেন আওয়ারের প্রতিটি মিনিট মূল্যবান',
      excerptEn: 'A stroke destroys 1.9 million brain cells every minute it goes untreated. Recognizing FAST symptoms can save a life.', excerptBn: 'চিকিৎসা ছাড়া প্রতি মিনিটে স্ট্রোক ১.৯ মিলিয়ন মস্তিষ্ককোষ ধ্বংস করে। FAST উপসর্গ চিনতে পারলে জীবন বাঁচে।',
      categoryEn: 'Neurology', categoryBn: 'নিউরোলজি', author: 'Dr. Nusrat Jahan', readMinutes: 4, image: pick('neurology', 1),
      contentEn: 'When a stroke hits, the clock starts immediately: 1.9 million neurons die every untreated minute. Yet the clot-busting drug tPA can only be given within a narrow window — most safely within 4.5 hours of the first symptom.\n\nRemember FAST: Face drooping on one side, Arm weakness when raised, Speech slurred or strange, Time to call emergency services. Any single sign means it is time to move — do not wait to see if it passes.\n\nWhat you do before the ambulance matters. Note the exact time symptoms started, unlock the door, gather the medication list. Do not give water, food or aspirin — swallowing may be impaired.\n\nMEDORA\'s stroke pathway bypasses the waiting room: a code stroke alerts the CT suite and neurologist before you arrive. Patients arriving within the golden hour walk out of our unit at rates far above the national average. The lesson is simple: when in doubt, go — and go fast.',
      contentBn: 'স্ট্রোক হলেই ঘড়ি চলা শুরু: চিকিৎসা ছাড়া প্রতি মিনিটে ১.৯ মিলিয়ন নিউরন মারা যায়। ক্লট গলানোর ওষুধ tPA শুধু সংকীর্ণ সময়ের জানালায় দেওয়া যায় — প্রথম উপসর্গের ৪.৫ ঘণ্টার মধ্যে সবচেয়ে নিরাপদ।\n\nFAST মনে রাখুন: মুখ একপাশে ঝুলে যাওয়া (Face), হাত তুললে দুর্বল লাগা (Arm), কথা অস্পষ্ট বা অদ্ভুত (Speech), আর সময় — ইমার্জেন্সি ডাকার (Time)। যেকোনো একটি লক্ষণ মানেই চলা শুরু — কেটে যায় কি না দেখতে বসবেন না।\n\nঅ্যাম্বুলেন্স আসার আগে আপনার কাজ গুরুত্বপূর্ণ। উপসর্গ শুরুর ঠিক সময় লিখুন, দরজা খুলে রাখুন, ওষুধের তালিকা জোগাড় করুন। পানি, খাবার বা অ্যাসপিরিন দেবেন না — গিলতে সমস্যা হতে পারে।\n\nমেডোরার স্ট্রোক প্যাথওয়ে ওয়েটিং রুম এড়িয়ে যায়: কোড স্ট্রোক আপনি আসার আগেই সিটি সুইট ও নিউরোলজিস্টকে সতর্ক করে। গোল্ডেন আওয়ারের মধ্যে আসা রোগীরা জাতীয় গড়ের অনেক উপরে হারে আমাদের ইউনিট থেকে হাঁটতে ফেরেন। শিক্ষা সহজ: সন্দেহ থাকলেই যান — দ্রুত যান।',
      featured: true,
    },
    {
      slug: 'safe-pregnancy-guide', titleEn: 'A Practical Guide to a Safe Pregnancy', titleBn: 'নিরাপদ গর্ভাবস্থার বাস্তব গাইড',
      excerptEn: 'From the first positive test to the delivery suite — what every expectant mother in Bangladesh should know.', excerptBn: 'প্রথম পজিটিভ টেস্ট থেকে ডেলিভারি সুইট পর্যন্ত — বাংলাদেশের প্রত্যাশিত প্রতিটি মায়ের জানা উচিত যা কী।',
      categoryEn: 'Women\'s Health', categoryBn: 'নারী স্বাস্থ্য', author: 'Dr. Shireen Akhter', readMinutes: 6, image: pick('maternity', 2),
      contentEn: 'Your first antenatal visit should happen as soon as the pregnancy is confirmed — ideally by eight weeks. That early visit sets your baseline: blood group, hemoglobin, thyroid status and screening for gestational diabetes risk.\n\nNutrition in Bangladeshi context is specific: increase iron-rich shak-shakukh with lemon (vitamin C doubles iron absorption), keep taking folic acid through the first trimester, and make protein — eggs, fish, dal — the center of every meal. Avoid unpasteurized milk and street-side cut fruit.\n\nMove every day. Twenty to thirty minutes of walking is safe in uncomplicated pregnancies and reduces gestational diabetes risk substantially. Sleep on your side from the second trimester onward.\n\nWarning signs that need immediate hospital attention: bleeding, severe headache with blurred vision, swelling of face and hands, fluid leaking, or the baby moving noticeably less. MEDORA\'s birthing suites have a neonatologist at every high-risk delivery, and our painless-delivery protocol means you meet your baby rested, not exhausted.',
      contentBn: 'গর্ভাবস্থা নিশ্চিত হওয়ার সাথে সাথেই — আদর্শভাবে আট সপ্তাহের মধ্যে — প্রথম অ্যান্টেনেটাল ভিজিট হওয়া উচিত। প্রাথমিক ভিজিটে বেসলাইন নির্ধারিত হয়: রক্তের গ্রুপ, হিমোগ্লোবিন, থাইরয়েড ও গেস্টেশনাল ডায়াবেটিস ঝুঁকি স্ক্রিনিং।\n\nবাংলাদেশি প্রেক্ষাপটে পুষ্টি নির্দিষ্ট: লেবু দিয়ে আয়রন-সমৃদ্ধ শাকশাকু বাড়ান (ভিটামিন সি আয়রন শোষণ দ্বিগুণ করে), প্রথম ত্রৈমাসিক পর্যন্ত ফলিক অ্যাসিড চালিয়ে যান, প্রতি খাবারে প্রোটিন — ডিম, মাছ, ডাল — রাখুন। পাস্তুরাইজড নয় এমন দুধ ও রাস্তার কাটা ফল এড়িয়ে চলুন।\n\nপ্রতিদিন চলুন। জটিলতা নেই এমন গর্ভাবস্থায় বিশ থেকে ত্রিশ মিনিট হাঁটা নিরাপদ ও গেস্টেশনাল ডায়াবেটিস ঝুঁকি অনেক কমায়। দ্বিতীয় ত্রৈমাসিক থেকে পাশ করে ঘুমান।\n\nতাৎক্ষণিক হাসপাতাল যাওয়ার লক্ষণ: রক্তপাত, চোখ ঝাপসার সাথে মারাত্মক মাথাব্যথা, মুখ ও হাত ফুলে যাওয়া, পানি লিক হওয়া বা শিশুর চলাফেরা উল্লেখযোগ্য কমে যাওয়া। মেডোরার বার্থিং সুইটে প্রতিটি হাই-রিস্ক ডেলিভারিতে নিওনেটোলজিস্ট থাকেন, আর আমাদের ব্যথামুক্ত প্রসব প্রটোকল মানে আপনি ক্লান্ত নয় — বিশ্রাম নিয়ে শিশুকে বরণ করবেন।',
      featured: true,
    },
    {
      slug: 'diabetes-management-bangladesh', titleEn: 'Living Well with Diabetes: A Bangladesh-Proof Plan', titleBn: 'ডায়াবেটিস নিয়ে সুস্থ জীবন: বাংলাদেশ-উপযোগী পরিকল্পনা',
      excerptEn: 'One in ten adults in Bangladesh lives with diabetes. Structured care — not fear — is what keeps complications away.', excerptBn: 'বাংলাদেশে প্রতি দশ প্রাপ্তবয়স্কের একজন ডায়াবেটিসে ভোগেন। কমপ্লিকেশন দূরে রাখে কাঠামোবদ্ধ যত্ন — ভয় নয়।',
      categoryEn: 'Endocrinology', categoryBn: 'এন্ডোক্রিনোলজি', author: 'Dr. Arif Mehmood', readMinutes: 5, image: pick('laboratory', 2),
      contentEn: 'Rice is not the enemy — portion is. The classic Bangladeshi plate can stay largely intact if you halve the rice, double the vegetables, and add protein. Test your sugar two hours after your usual plate once; the number will teach you more than any lecture.\n\nHbA1c is your scoreboard. This three-month average should sit below 7% for most adults. Checking it twice a year — with eye, kidney and foot screens annually — catches complications while they are still silent and reversible.\n\nFeet matter more than people think. Wash and dry daily, inspect soles with a mirror weekly, and never walk barefoot at home. A tiny blister in a diabetic foot can become an admission in a diabetic foot clinic if ignored.\n\nOur Diabetes Care Package bundles HbA1c, organ screening, eye exam and endocrinologist review in one visit. Patients on structured follow-up programs like ours are admitted to emergency departments one-third less often. Diabetes is a marathon — run it with a team.',
      contentBn: 'ভাত শত্রু নয় — পরিমাণ শত্রু। চাল অর্ধেক, সবজি দ্বিগুণ ও প্রোটিন যোগ করলে ক্লাসিক বাংলাদেশি প্লেট মোটামুটি অটুট থাকতে পারে। একবার সাধারণ খাবারের দুই ঘণ্টা পর সুগার মাপুন; সংখ্যাটি যেকোনো বক্তৃতার চেয়ে বেশি শেখাবে।\n\nHbA1c আপনার স্কোরবোর্ড। এই তিন মাসের গড় বেশিরভাগ প্রাপ্তবয়স্কের জন্য ৭%-এর নিচে থাকা উচিত। বছরে দুইবার পরীক্ষা — বছরে একবার চোখ, কিডনি ও পায়ের স্ক্রিন — কমপ্লিকেশন নীরব ও উলটানো-যোগ্য অবস্থাতেই ধরে ফেলে।\n\nপা যতটা মানুষ ভাবে, ততটা গুরুত্বপূর্ণ। প্রতিদিন ধুয়ে শুকান, সপ্তাহে আয়নায় তলা দেখুন, বাসায় খালি পায়ে হাঁটবেন না। ডায়াবেটিক পায়ের ছোট্ট ফোসকাও উপেক্ষা করলে ভর্তি হয়ে যেতে পারে।\n\nআমাদের ডায়াবেটিস কেয়ার প্যাকেজ এক ভিজিটে HbA1c, অঙ্গ স্ক্রিনিং, চোখ পরীক্ষা ও এন্ডোক্রিনোলজিস্ট পর্যালোচনা একত্র করে। আমাদের মতো কাঠামোবদ্ধ ফলো-আপ প্রোগ্রামে থাকা রোগীরা ইমার্জেন্সিতে এক-তৃতীয়াংশ কম ভর্তি হন। ডায়াবেটিস ম্যারাথন — টিম নিয়ে চালান।',
      featured: false,
    },
    {
      slug: 'childhood-vaccination-schedule', titleEn: 'Your Complete Childhood Vaccination Roadmap', titleBn: 'শিশুর সম্পূর্ণ টিকা রোডম্যাপ',
      excerptEn: 'Missed a vaccine in the EPI schedule? Here is exactly how to catch up — safely and quickly.', excerptBn: 'ইপিআই সূচিতে কোনো টিকা বাদ পড়েছে? নিরাপদে ও দ্রুত কীভাবে ধরতে হবে তা এখানে।',
      categoryEn: 'Pediatrics', categoryBn: 'পেডিয়াট্রিক্স', author: 'Dr. Farhana Karim', readMinutes: 4, image: pick('pediatrics', 1),
      contentEn: 'Vaccines work best on schedule, but a missed dose is not a lost protection. Bangladesh\'s EPI schedule covers tuberculosis (BCG), polio, pentavalent, PCV, rotavirus, measles-rubella and more — most doses completing by eighteen months.\n\nIf your child has missed doses, do not restart the series. Most schedules simply continue where they stopped; your pediatrician can map a catch-up plan in one visit. Only live vaccines sometimes need spacing rules.\n\nKeep the card alive: photograph it, keep a digital copy, and bring it to every visit. School admissions, travel and even some visas depend on that flimsy yellow card more than parents realize.\n\nFever after vaccination is normal — it is the immune system learning. Give paracetamol dosed by weight, not age, and call us if fever crosses three days. MEDORA\'s vaccination clinic runs seven days a week with cold-chain certified vials, and no appointment is required.',
      contentBn: 'নির্ধারিত সময়ে টিকা সবচেয়ে কার্যকর, তবে মিস করা ডোজ মানে সুরক্ষা হারানো নয়। বাংলাদেশের ইপিআই সূচি বিসিজি, পোলিও, পেন্টাভ্যালেন্ট, পিসিভি, রোটাভাইরাস, মিজেলস-রুবেলা সহ বেশিরভাগ ডোজ আঠারো মাসের মধ্যে শেষ করে।\n\nশিশুর ডোজ মিস হলে সিরিজ শুরু থেকে চালাবেন না। বেশিরভাগ সূচি যেখানে থেমেছিল সেখান থেকেই চলে; এক ভিজিটে শিশু বিশেষজ্ঞ ক্যাচ-আপ প্ল্যান এঁকে দিতে পারেন। শুধু লাইভ ভ্যাকসিনের কিছু স্পেসিং নিয়ম থাকতে পারে।\n\nকার্ড বাঁচিয়ে রাখুন: ছবি তুলুন, ডিজিটাল কপি রাখুন, প্রতি ভিজিটে আনুন। স্কুল ভর্তি, ভ্রমণ এমনকি কিছু ভিসাও সেই হলুদ কার্ডের উপর নির্ভর করে — অভিভাবকরা যতটা ভাবেন তার চেয়ে বেশি।\n\nটিকার পর জ্বর স্বাভাবিক — এটি রোগ প্রতিরোধ ব্যবস্থার শেখা। ওজন অনুযায়ী প্যারাসিটামল দিন, বয়স অনুযায়ী নয়, আর জ্বর তিন দিন পার করলে আমাদের কল করুন। মেডোরার ভ্যাকসিনেশন ক্লিনিক সপ্তাহে সাতদিন কোল্ড-চেইন সার্টিফাইড ভায়াল নিয়ে চলে, অ্যাপয়েন্টমেন্ট লাগে না।',
      featured: false,
    },
    {
      slug: 'workplace-stress-health', titleEn: 'Workplace Stress Is a Medical Issue — Treat It Like One', titleBn: 'কর্মক্ষেত্রের স্ট্রেস একটি মেডিকেল বিষয় — তা-ই মনে করুন',
      excerptEn: 'Chronic stress rewires sleep, blood pressure and digestion. Here is how to spot it and reverse it.', excerptBn: 'দীর্ঘমেয়াদি স্ট্রেস ঘুম, রক্তচাপ ও হজম বদলে দেয়। কীভাবে শনাক্ত ও উলটাবেন তা এখানে।',
      categoryEn: 'Mental Health', categoryBn: 'মানসিক স্বাস্থ্য', author: 'Dr. Lubna Haque', readMinutes: 4, image: pick('consultation', 1),
      contentEn: 'Stress is not a personality trait; it is a physiological state with measurable consequences. Cortisol chronically elevated changes how you sleep, how your blood pressure behaves and how your gut digests. Weekend crashes, Sunday-night dread and brain fog are data, not weakness.\n\nWatch the big four: sleep quality, appetite change, withdrawal from things you enjoyed, and unexplained physical symptoms — headaches, IBS flares, palpitations. Three of four present for weeks deserves a consultation, not another productivity hack.\n\nStart with biology before psychology: a thyroid panel, vitamin D and B12 levels explain a surprising share of \"stress\" presentations. Then build the non-negotiables — a fixed wake time, 20 minutes of daylight movement, and one screen-free meal a day.\n\nAt MEDORA\'s executive health screens we now include structured stress assessment, because prevention that ignores mental load is incomplete. If work has been winning for months, book a consultation — stress is treatable, and early is easier.',
      contentBn: 'স্ট্রেস ব্যক্তিত্বের বৈশিষ্ট্য নয়; এটি পরিমাপযোগ্য ফলাফলসহ একটি শারীরিক অবস্থা। দীর্ঘদিনের বাড়তি কর্টিসল ঘুম, রক্তচাপ ও পেট হজমের ধরন বদলে দেয়। উইকএন্ড ক্র্যাশ, রবিবার-রাতের ভয় ও ব্রেইন ফগ দুর্বলতা নয় — তথ্য।\n\nবড় চারটি দেখুন: ঘুমের মান, ক্ষুধার পরিবর্তন, পছন্দের জিনিস থেকে দূরত্ব, ও অব্যক্ত শারীরিক উপসর্গ — মাথাব্যথা, আইবিএস, বুক ধড়ফড়। চারটির তিনটি সপ্তাহের পর সপ্তাহ থাকলে আরেকটি প্রোডাক্টিভিটি হ্যাক নয়, পরামর্শ প্রয়োজন।\n\nমনোবিজ্ঞানের আগে জীববিজ্ঞান দেখুন: থাইরয়েড প্যানেল, ভিটামিন ডি ও বি১২ বাড়তি অনেক \"স্ট্রেস\" কেস ব্যাখ্যা করে। তারপর অ-আলোচনাসাপেক্ষ অভ্যাস গড়ুন — নির্দিষ্ট সময়ে ঘুম থেকে ওঠা, বিশ মিনিট দিনের আলোয় চলা, দিনে এক খাবার স্ক্রিন ছাড়া।\n\nমেডোরার এক্সিকিউটিভ হেলথ স্ক্রিনে এখন স্ট্রাকচার্ড স্ট্রেস অ্যাসেসমেন্ট রয়েছে, কারণ মানসিক বোঝা উপেক্ষা করা প্রতিরোধ অসম্পূর্ণ। মাসের পর মাস কাজ জিতে চললে পরামর্শ নিন — স্ট্রেস চিকিৎসাযোগ্য, আর আগে নিলে সহজ।',
      featured: false,
    },
    {
      slug: 'mri-ct-imaging-guide', titleEn: 'MRI, CT or X-ray? Understanding Your Imaging Order', titleBn: 'এমআরআই, সিটি নাকি এক্স-রে? আপনার ইমেজিং বুঝুন',
      excerptEn: 'Imaging is not one-size-fits-all. Knowing why your doctor chose a scan helps you prepare — and worry less.', excerptBn: 'ইমেজিং সবার জন্য এক নয়। ডাক্তার কেন কোন স্ক্যান দিলেন জানলে প্রস্তুত হওয়া সহজ — আর দুশ্চিন্তা কম।',
      categoryEn: 'Diagnostics', categoryBn: 'ডায়াগনস্টিকস', author: 'Dr. Faisal Rahman', readMinutes: 4, image: pick('mri_machine', 1),
      contentEn: 'Think of imaging as zoom levels. X-ray sees bone and gross chest pathology in seconds and at low cost. CT adds cross-sectional detail — unmatched for trauma, stroke and lung assessment. MRI sees soft tissue: brain, spinal cord, joints, ligaments and the heart in motion.\n\nYour doctor\'s choice follows the question, not the price. Ordering an MRI for a rib injury wastes time; ordering an X-ray for ligament pain misses the answer. Ask what question the scan is answering — good radiologists love that question.\n\nPreparation differs: MRI requires removing all metal and takes 20-60 minutes of stillness (our wide-bore scanner and music make this easier). Contrast studies may need fasting. Always declare pregnancy — imaging choices change.\n\nAt MEDORA, studies are read by fellowship-trained radiologists with same-day reporting for inpatients and 24-hour turnaround for outpatients. Your images stay digital — any future doctor can compare old and new in seconds.',
      contentBn: 'ইমেজিংকে জুম-লেভেল ভাবুন। এক্স-রে সেকেন্ডে ও কম খরচে হাড় ও বুকের মোটা রোগ দেখে। সিটি ক্রস-সেকশনাল বিস্তারিত যোগ করে — ট্রমা, স্ট্রোক ও ফুসফুসে অতুলনীয়। এমআরআই সফট টিস্যু দেখে: মস্তিষ্ক, স্পাইন কর্ড, জয়েন্ট, লিগামেন্ট ও চলমান হৃদয়।\n\nডাক্তারের পছন্দ প্রশ্ন অনুযায়ী, দাম অনুযায়ী নয়। পাঁজরের চোটে এমআরআই সময় নষ্ট; লিগামেন্টের ব্যথায় এক্স-রে উত্তর মিস করে। জিজ্ঞেস করুন স্ক্যান কোন প্রশ্নের উত্তর দেবে — ভালো রেডিওলজিস্ট এই প্রশ্ন পছন্দ করেন।\n\nপ্রস্তুতি আলাদা: এমআরআইতে সব ধাতু খুলতে হয় ও ২০-৬০ মিনিট অচল থাকতে হয় (আমাদের ওয়াইড-বোর স্ক্যানার ও মিউজিক এটি সহজ করে)। কনট্রাস্ট স্টাডিতে উপবাস লাগতে পারে। প্রেগন্যান্সি সবসময় জানান — ইমেজিং পছন্দ বদলায়।\n\nমেডোরায় ফেলোশিপ-প্রশিক্ষিত রেডিওলজিস্ট স্টাডি পড়েন; ইনপেশেন্টে একই দিনে, আউটপেশেন্টে ২৪ ঘণ্টায় রিপোর্ট। আপনার ইমেজ ডিজিটাল থাকে — ভবিষ্যতের যেকোনো ডাক্তার সেকেন্ডে পুরোনো-নতুন তুলনা করতে পারেন।',
      featured: false,
    },
    {
      slug: 'medical-checkup-frequency', titleEn: 'How Often Should You Really Get a Health Checkup?', titleBn: 'সত্যিই কত ঘন ঘন হেলথ চেকআপ করা উচিত?',
      excerptEn: 'Annual full-body tests for everyone is marketing, not medicine. Here is what evidence says by age.', excerptBn: 'সবার জন্য বার্ষিক ফুল-বডি টেস্ট মার্কেটিং, চিকিৎসাবিজ্ঞান নয়। বয়স অনুযায়ী প্রমাণ কী বলে জানুন।',
      categoryEn: 'Preventive Health', categoryBn: 'প্রিভেন্টিভ হেলথ', author: 'Dr. Lubna Haque', readMinutes: 4, image: pick('health_checkup', 2),
      contentEn: 'The truth about checkups is age-dependent. Under 30 with no symptoms and normal weight: a blood pressure check and basic screen every two to three years is enough. Medicine cannot improve on a healthy baseline; do not scan for reassurance.\n\nThirty to forty: add annual lipids and fasting glucose, especially with family history of diabetes or heart disease. Blood pressure at every visit. This is also the decade to establish your baseline numbers so future changes are meaningful.\n\nForty onward: annual lipids, glucose or HbA1c, and age-appropriate cancer screening — colonoscopy discussion at 45, mammography per your doctor\'s guidance, and cervical screening for women. Smokers need a lower threshold for lung evaluation.\n\nMEDORA packages exist to make the right tests convenient, not to sell maximal testing. Our Essential screen fits the under-35 profile; Premium and Executive add imaging and stress testing where evidence supports them. Match the package to your risk, not to your anxiety.',
      contentBn: 'চেকআপের সত্য বয়স-নির্ভর। ত্রিশের নিচে, উপসর্গ নেই ও স্বাভাবিক ওজন হলে: দুই-তিন বছরে একবার রক্তচাপ ও বেসিক স্ক্রিন যথেষ্ট। সুস্থ বেসলাইনের উপর চিকিৎসাবিজ্ঞান কিছু যোগ করতে পারে না; প্রশান্তির জন্য স্ক্যান করবেন না।\n\nত্রিশ-চল্লিশ: বার্ষিক লিপিড ও ফাস্টিং গ্লুকোজ যোগ করুন, বিশেষত পারিবারিক ইতিহাস থাকলে। প্রতি ভিজিটে রক্তচাপ। এই দশকেই বেসলাইন সংখ্যা স্থির করুন যাতে ভবিষ্যৎ পরিবর্তন অর্থবহ হয়।\n\nচল্লিশোর্ধে: বার্ষিক লিপিড, গ্লুকোজ বা HbA1c, ও বয়স-উপযোগী ক্যান্সার স্ক্রিনিং — ৪৫-এ কোলনোস্কপি আলোচনা, ডাক্তারের পরামর্শমতো ম্যামোগ্রাফি, নারীদের সার্ভিক্যাল স্ক্রিনিং। ধূমপায়ীদের ফুসফুস মূল্যায়নের নিচু থ্রেশহোল্ড দরকার।\n\nমেডোরার প্যাকেজ সঠিক টেস্ট সহজ করতে, সর্বোচ্চ টেস্ট বিক্রি করতে নয়। এসেনশিয়াল স্ক্রিন ৩৫-এর নিচের প্রোফাইলে মানানসই; প্রিমিয়াম ও এক্সিকিউটিভ প্রমাণ যেখানে সমর্থন করে সেখানে ইমেজিং ও স্ট্রেস টেস্ট যোগ করে। প্যাকেজ মেলান ঝুঁকির সাথে, দুশ্চিন্তার সাথে নয়।',
      featured: false,
    },
  ]
  for (const a of articles) {
    const { featured, ...rest } = a
    await db.medicalArticle.create({ data: { ...rest, isFeatured: featured, publishedAt: new Date(Date.now() - Math.floor(Math.random() * 30 + 1) * 86400000) } })
  }
  console.log(`✓ ${articles.length} articles`)

  // ---------- GALLERY ----------
  const gallery = [
    { titleEn: 'MEDORA Central Tower', titleBn: 'মেডোরা সেন্ট্রাল টাওয়ার', categoryEn: 'Campus', categoryBn: 'ক্যাম্পাস', image: pick('hospital_building', 0) },
    { titleEn: 'Grand Atrium Lobby', titleBn: 'গ্র্যান্ড এট্রিয়াম লবি', categoryEn: 'Interior', categoryBn: 'অভ্যন্তর', image: pick('hospital_lobby', 0) },
    { titleEn: 'Intensive Care Unit', titleBn: 'ইনটেনসিভ কেয়ার ইউনিট', categoryEn: 'Critical Care', categoryBn: 'ক্রিটিক্যাল কেয়ার', image: pick('icu_equipment', 1, ['hospital_room', 'medical_tech']) },
    { titleEn: 'Operating Theatre Suite', titleBn: 'অপারেটিং থিয়েটার সুইট', categoryEn: 'Surgery', categoryBn: 'সার্জারি', image: pick('operating_theatre', 1) },
    { titleEn: '3-Tesla MRI Suite', titleBn: '৩-টেসলা এমআরআই সুইট', categoryEn: 'Diagnostics', categoryBn: 'ডায়াগনস্টিকস', image: pick('mri_machine', 2) },
    { titleEn: 'Clinical Laboratory', titleBn: 'ক্লিনিক্যাল ল্যাবরেটরি', categoryEn: 'Diagnostics', categoryBn: 'ডায়াগনস্টিকস', image: pick('laboratory', 3) },
    { titleEn: 'Private Patient Suite', titleBn: 'প্রাইভেট পেশেন্ট সুইট', categoryEn: 'Rooms', categoryBn: 'রুম', image: pick('hospital_room', 0) },
    { titleEn: 'Emergency Entrance', titleBn: 'ইমার্জেন্সি প্রবেশপথ', categoryEn: 'Emergency', categoryBn: 'ইমার্জেন্সি', image: pick('emergency_exterior', 1) },
    { titleEn: 'Dedicated Nursing Care', titleBn: 'ডেডিকেটেড নার্সিং কেয়ার', categoryEn: 'Care', categoryBn: 'যত্ন', image: pick('nurse_care', 0) },
    { titleEn: 'Consultation Studio', titleBn: 'কনসালটেশন স্টুডিও', categoryEn: 'Clinics', categoryBn: 'ক্লিনিক', image: pick('consultation', 2) },
    { titleEn: 'Pharmacy Counter', titleBn: 'ফার্মেসি কাউন্টার', categoryEn: 'Services', categoryBn: 'সেবা', image: pick('pharmacy', 1) },
    { titleEn: 'MATERNITY Care Ward', titleBn: 'মাতৃত্ব কেয়ার ওয়ার্ড', categoryEn: 'Women\'s Health', categoryBn: 'নারী স্বাস্থ্য', image: pick('maternity', 3) },
  ]
  for (let i = 0; i < gallery.length; i++) {
    await db.galleryItem.create({ data: { ...gallery[i], order: i + 1 } })
  }
  console.log(`✓ ${gallery.length} gallery items`)

  // ---------- SETTINGS ----------
  const settings: { key: string; valueEn?: string; valueBn?: string; value?: string; group: string }[] = [
    { key: 'hospitalNameEn', valueEn: 'MEDORA Advanced Medical Center', group: 'BRAND' },
    { key: 'hospitalNameBn', valueBn: 'মেডোরা অ্যাডভান্সড মেডিকেল সেন্টার', group: 'BRAND' },
    { key: 'taglineEn', valueEn: 'Care Beyond Expectations.', group: 'BRAND' },
    { key: 'taglineBn', valueBn: 'প্রত্যাশার বাইরে যত্ন।', group: 'BRAND' },
    { key: 'footerAboutEn', valueEn: 'MEDORA Advanced Medical Center delivers internationally benchmarked, compassionate healthcare in the heart of Dhaka.', group: 'BRAND' },
    { key: 'footerAboutBn', valueBn: 'মেডোরা অ্যাডভান্সড মেডিকেল সেন্টার ঢাকার কেন্দ্রে আন্তর্জাতিক মানের, সহানুভূতিশীল স্বাস্থ্যসেবা দেয়।', group: 'BRAND' },
    { key: 'heroBadgeEn', valueEn: 'Premium Private Hospital · Gulshan, Dhaka', group: 'HERO' },
    { key: 'heroBadgeBn', valueEn: 'প্রিমিয়াম প্রাইভেট হাসপাতাল · গুলশান, ঢাকা', group: 'HERO' },
    { key: 'heroTitleEn', valueEn: 'Care Beyond Expectations.', group: 'HERO' },
    { key: 'heroTitleBn', valueBn: 'প্রত্যাশার বাইরে যত্ন।', group: 'HERO' },
    { key: 'heroSubtitleEn', valueEn: '40+ specialties, internationally trained specialists, and a 24/7 emergency team — advanced medicine with Bangladeshi warmth.', group: 'HERO' },
    { key: 'heroSubtitleBn', valueBn: '৪০+ বিশেষত্ব, আন্তর্জাতিকভাবে প্রশিক্ষিত বিশেষজ্ঞ ও ২৪/৭ ইমার্জেন্সি টিম — বাংলাদেশি উষ্ণতায় উন্নত চিকিৎসা।', group: 'HERO' },
    { key: 'heroImage', value: pick('hospital_building', 1, ['hospital_building']), group: 'HERO' },
    { key: 'addressEn', valueEn: '77 Gulshan Avenue, Gulshan 2, Dhaka 1212, Bangladesh', group: 'CONTACT' },
    { key: 'addressBn', valueBn: '৭৭ গুলশান এভিনিউ, গুলশান ২, ঢাকা ১২১২, বাংলাদেশ', group: 'CONTACT' },
    { key: 'contactPhone', value: '+880 2 5500 1234', group: 'CONTACT' },
    { key: 'emergencyPhone', value: '+880 1811 633 672', group: 'CONTACT' },
    { key: 'contactEmail', value: 'care@medora.health', group: 'CONTACT' },
    { key: 'openingHoursEn', valueEn: 'Outpatient: 8:00 AM – 9:00 PM daily · Emergency, ICU & Pharmacy: 24/7', group: 'HOURS' },
    { key: 'openingHoursBn', valueBn: 'আউটপেশেন্ট: প্রতিদিন সকাল ৮টা – রাত ৯টা · ইমার্জেন্সি, আইসিইউ ও ফার্মেসি: ২৪/৭', group: 'HOURS' },
    { key: 'seoTitle', valueEn: 'MEDORA — Advanced Medical Center | Premium Hospital in Dhaka', group: 'SEO' },
    { key: 'seoDescription', valueEn: 'Book appointments with internationally trained specialists. 24/7 emergency care, advanced diagnostics and premium inpatient suites in Gulshan, Dhaka.', group: 'SEO' },
    { key: 'socialFacebook', value: 'https://facebook.com/medora.health', group: 'SOCIAL' },
    { key: 'socialInstagram', value: 'https://instagram.com/medora.health', group: 'SOCIAL' },
    { key: 'socialTwitter', value: 'https://x.com/medorahealth', group: 'SOCIAL' },
    { key: 'socialYoutube', value: 'https://youtube.com/@medorahealth', group: 'SOCIAL' },
    { key: 'socialLinkedin', value: 'https://linkedin.com/company/medora-health', group: 'SOCIAL' },
    { key: 'statsYears', value: '25', group: 'GENERAL' },
    { key: 'statsDoctors', value: '120', group: 'GENERAL' },
    { key: 'statsPatients', value: '500K', group: 'GENERAL' },
    { key: 'statsDepartments', value: '40', group: 'GENERAL' },
  ]
  for (const s of settings) {
    await db.websiteSetting.create({ data: s })
  }
  console.log(`✓ ${settings.length} settings`)

  // ---------- SAMPLE APPOINTMENTS ----------
  const sampleAppointments = [
    { ref: dayStr(0), doctorSlug: 'dr-amina-rahman', dept: 'cardiology', patient: 'Nasir Uddin', phone: '+8801711000001', email: 'nasir@example.com', time: '10:00', type: 'IN_PERSON', status: 'CONFIRMED' },
    { ref: dayStr(0), doctorSlug: 'dr-farhana-karim', dept: 'pediatrics', patient: 'Ruma Begum', phone: '+8801711000002', email: null, time: '09:30', type: 'IN_PERSON', status: 'PENDING' },
    { ref: dayStr(1), doctorSlug: 'dr-tanvir-chowdhury', dept: 'orthopedics', patient: 'Sohel Mahmud', phone: '+8801711000003', email: 'sohel@example.com', time: '15:30', type: 'FOLLOW_UP', status: 'PENDING' },
    { ref: dayStr(1), doctorSlug: 'dr-shireen-akhter', dept: 'gynecology', patient: 'Ayesha Siddika', phone: '+8801711000004', email: null, time: '16:00', type: 'IN_PERSON', status: 'CONFIRMED' },
    { ref: dayStr(-1), doctorSlug: 'dr-nusrat-jahan', dept: 'neurology', patient: 'Habibur Rahman', phone: '+8801711000005', email: null, time: '11:00', type: 'IN_PERSON', status: 'COMPLETED' },
    { ref: dayStr(-2), doctorSlug: 'dr-arif-mehmood', dept: 'internal-medicine', patient: 'Shefali Khatun', phone: '+8801711000006', email: 'shefali@example.com', time: '09:00', type: 'VIDEO', status: 'COMPLETED' },
    { ref: dayStr(-3), doctorSlug: 'dr-imran-sarker', dept: 'dental', patient: 'Jahangir Alam', phone: '+8801711000007', email: null, time: '17:00', type: 'IN_PERSON', status: 'CANCELLED' },
    { ref: dayStr(2), doctorSlug: 'dr-mitali-das', dept: 'dermatology', patient: 'Priya Saha', phone: '+8801711000008', email: null, time: '16:30', type: 'IN_PERSON', status: 'PENDING' },
  ]

  for (const s of sampleAppointments) {
    const date = dayStr(s.ref === dayStr(0) ? 0 : s.ref === dayStr(1) ? 1 : s.ref === dayStr(2) ? 2 : s.ref === dayStr(-1) ? -1 : s.ref === dayStr(-2) ? -2 : -3)
    const reference = `MDR-${date.replace(/-/g, '')}-${Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '').padEnd(4, 'X').slice(0, 4)}`
    const patient = await db.patient.upsert({
      where: { phone: s.phone },
      update: {},
      create: { phone: s.phone, name: s.patient, email: s.email },
    })
    const appt = await db.appointment.create({
      data: {
        reference, patientName: s.patient, phone: s.phone, email: s.email,
        doctorId: doctors[s.doctorSlug], departmentId: departments[s.dept],
        date, time: s.time, type: s.type, status: s.status, patientId: patient.id,
        message: Math.random() > 0.6 ? 'Please call me before the appointment.' : null,
      },
    })
    await db.appointmentStatusHistory.create({ data: { appointmentId: appt.id, status: 'PENDING', actor: 'PATIENT', note: 'Booking submitted online' } })
    if (s.status === 'CONFIRMED' || s.status === 'COMPLETED') {
      await db.appointmentStatusHistory.create({ data: { appointmentId: appt.id, status: s.status === 'COMPLETED' ? 'CONFIRMED' : s.status, actor: 'admin@medora.health', note: 'Confirmed by hospital' } })
      await db.notification.create({ data: { appointmentId: appt.id, audience: 'PATIENT', phone: s.phone, titleEn: 'Appointment confirmed', titleBn: 'অ্যাপয়েন্টমেন্ট নিশ্চিত হয়েছে', bodyEn: `${reference} is confirmed. Please arrive 15 minutes early.`, bodyBn: `${reference} নিশ্চিত হয়েছে। অনুগ্রহ করে ১৫ মিনিট আগে পৌঁছান।`, type: 'SUCCESS' } })
    }
    if (s.status === 'COMPLETED') {
      await db.appointmentStatusHistory.create({ data: { appointmentId: appt.id, status: 'COMPLETED', actor: 'admin@medora.health', note: 'Visit completed' } })
    }
    if (s.status === 'CANCELLED') {
      await db.appointmentStatusHistory.create({ data: { appointmentId: appt.id, status: 'CANCELLED', actor: 'PATIENT', note: 'Cancelled by patient (demo)' } })
    }
    await db.notification.create({ data: { appointmentId: appt.id, audience: 'ADMIN', titleEn: 'New appointment booking', titleBn: 'নতুন অ্যাপয়েন্টমেন্ট বুকিং', bodyEn: `${s.patient} booked on ${date} at ${s.time}. Ref: ${reference}`, bodyBn: `${s.patient} ${date} তারিখ ${s.time} সময়ে বুকিং করেছেন। রেফ: ${reference}`, type: 'INFO', isRead: Math.random() > 0.5 } })
  }
  console.log(`✓ ${sampleAppointments.length} sample appointments`)

  await db.activityLog.create({ data: { actor: 'admin@medora.health', action: 'LOGIN', entity: 'ADMIN', details: 'Admin signed in (seed)' } })
  await db.activityLog.create({ data: { actor: 'SYSTEM', action: 'SEEDED', entity: 'DATABASE', details: 'Initial demo data installed' } })

  const counts = {
    departments: await db.department.count(),
    doctors: await db.doctor.count(),
    schedules: await db.doctorSchedule.count(),
    services: await db.healthcareService.count(),
    packages: await db.healthPackage.count(),
    articles: await db.medicalArticle.count(),
    appointments: await db.appointment.count(),
    settings: await db.websiteSetting.count(),
  }
  console.log('Seeded:', JSON.stringify(counts, null, 2))
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
