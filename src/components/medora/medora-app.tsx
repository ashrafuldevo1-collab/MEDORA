'use client'

import React, { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Siren } from 'lucide-react'
import { LanguageProvider, useLanguage } from '@/lib/i18n'
import { RouterProvider, useRoute } from '@/lib/router'
import { useApiData } from '@/lib/api-client'
import { Header } from '@/components/medora/header'
import { Footer } from '@/components/medora/footer'
import type { SiteSettings } from '@/lib/types'

import HomeView from '@/components/medora/views/home'
import AboutView from '@/components/medora/views/about'
import DoctorsView from '@/components/medora/views/doctors'
import DoctorDetailView from '@/components/medora/views/doctor-detail'
import DepartmentsView from '@/components/medora/views/departments'
import DepartmentDetailView from '@/components/medora/views/department-detail'
import ServicesView from '@/components/medora/views/services'
import DiagnosticsView from '@/components/medora/views/diagnostics'
import EmergencyView from '@/components/medora/views/emergency'
import AppointmentView from '@/components/medora/views/appointment'
import FindDoctorView from '@/components/medora/views/find-doctor'
import PackagesView from '@/components/medora/views/packages'
import FacilitiesView from '@/components/medora/views/facilities'
import InsuranceView from '@/components/medora/views/insurance'
import PatientView from '@/components/medora/views/patient'
import TrackView from '@/components/medora/views/track'
import NewsView from '@/components/medora/views/news'
import ArticlesView from '@/components/medora/views/articles'
import ArticleDetailView from '@/components/medora/views/article-detail'
import GalleryView from '@/components/medora/views/gallery'
import ContactView from '@/components/medora/views/contact'
import FaqView from '@/components/medora/views/faq'
import PrivacyView from '@/components/medora/views/privacy'
import TermsView from '@/components/medora/views/terms'
import AdminView from '@/components/medora/views/admin'

function NotFound() {
  const { t } = useLanguage()
  return (
    <div className="container-x py-32 text-center">
      <p className="font-display text-7xl font-bold text-accent">404</p>
      <h1 className="mt-4 text-2xl font-semibold">{t({ en: 'Page not found', bn: 'পৃষ্ঠাটি পাওয়া যায়নি' })}</h1>
      <p className="mt-2 text-muted-foreground">{t({ en: 'The page you are looking for does not exist.', bn: 'আপনি যে পৃষ্ঠাটি খুঁজছেন তা নেই।' })}</p>
    </div>
  )
}

function EmergencyFab() {
  const { t } = useLanguage()
  const { data: settings } = useApiData<SiteSettings>('/api/settings')
  const phone = settings?.emergencyPhone || '+880 1811-MEDORA'
  return (
    <a
      href={`tel:${phone.replace(/\s/g, '')}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/30 px-4 py-3 text-sm font-semibold pulse-ring"
      aria-label={t({ en: 'Call emergency hotline', bn: 'ইমার্জেন্সি হটলাইনে কল করুন' })}
    >
      <Siren className="w-4.5 h-4.5" />
      <span className="hidden sm:inline">{t({ en: 'Emergency 24/7', bn: 'ইমার্জেন্সি ২৪/৭' })}</span>
    </a>
  )
}

function RouteSwitch() {
  const { path } = useRoute()
  const base = path.split('?')[0]

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [base])

  if (base === '/admin') return <AdminView />

  let view = <NotFound />
  if (base === '/') view = <HomeView />
  else if (base === '/about') view = <AboutView />
  else if (base === '/doctors') view = <DoctorsView />
  else if (base.startsWith('/doctors/')) view = <DoctorDetailView />
  else if (base === '/departments') view = <DepartmentsView />
  else if (base.startsWith('/departments/')) view = <DepartmentDetailView />
  else if (base === '/services') view = <ServicesView />
  else if (base === '/diagnostics') view = <DiagnosticsView />
  else if (base === '/emergency') view = <EmergencyView />
  else if (base === '/appointment') view = <AppointmentView />
  else if (base === '/find-doctor') view = <FindDoctorView />
  else if (base === '/packages') view = <PackagesView />
  else if (base === '/facilities') view = <FacilitiesView />
  else if (base === '/insurance') view = <InsuranceView />
  else if (base === '/patient') view = <PatientView />
  else if (base === '/track') view = <TrackView />
  else if (base === '/news') view = <NewsView />
  else if (base === '/articles') view = <ArticlesView />
  else if (base.startsWith('/articles/')) view = <ArticleDetailView />
  else if (base === '/gallery') view = <GalleryView />
  else if (base === '/contact') view = <ContactView />
  else if (base === '/faq') view = <FaqView />
  else if (base === '/privacy') view = <PrivacyView />
  else if (base === '/terms') view = <TermsView />

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={base}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        {view}
      </motion.div>
    </AnimatePresence>
  )
}

export function MedoraApp() {
  return (
    <LanguageProvider>
      <RouterProvider>
        <div className="min-h-screen flex flex-col bg-background text-foreground">
          <Header />
          <main className="flex-1">
            <RouteSwitch />
          </main>
          <Footer />
          <EmergencyFab />
        </div>
      </RouterProvider>
    </LanguageProvider>
  )
}

export default MedoraApp
