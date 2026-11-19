'use client'

import React, { useEffect, useState } from 'react'
import { apiGet, apiPost } from '@/lib/api-client'
import { useLanguage } from '@/lib/i18n'
import { AdminLogin } from '@/components/medora/admin/login'
import { AdminShell, AdminPageLoader, type AdminSectionId } from '@/components/medora/admin/shell'
import { AdminOverview } from '@/components/medora/admin/overview'
import { AdminAppointments } from '@/components/medora/admin/appointments'
import { AdminDoctors } from '@/components/medora/admin/doctors'
import { AdminDepartments } from '@/components/medora/admin/departments'
import { AdminContent } from '@/components/medora/admin/content'
import { AdminSettings, AdminNotifications, AdminActivity } from '@/components/medora/admin/settings'

interface AdminInfo { name: string; email: string; role: string }

export default function AdminView() {
  const { t } = useLanguage()
  const [admin, setAdmin] = useState<AdminInfo | null>(null)
  const [checking, setChecking] = useState(true)
  const [section, setSection] = useState<AdminSectionId>('overview')
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    apiGet<{ admin: AdminInfo }>('/api/admin/me')
      .then((d) => setAdmin(d.admin))
      .catch(() => setAdmin(null))
      .finally(() => setChecking(false))
  }, [])

  useEffect(() => {
    if (!admin) return
    apiGet<{ unread: number }>('/api/admin/notifications')
      .then((d) => setUnread(d.unread))
      .catch(() => {})
    const timer = setInterval(() => {
      apiGet<{ unread: number }>('/api/admin/notifications')
        .then((d) => setUnread(d.unread))
        .catch(() => {})
    }, 30000)
    return () => clearInterval(timer)
  }, [admin])

  const logout = async () => {
    try { await apiPost('/api/admin/logout') } catch {}
    setAdmin(null)
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/40">
        <AdminPageLoader />
      </div>
    )
  }

  if (!admin) return <AdminLogin onLogin={(a) => setAdmin(a)} />

  return (
    <AdminShell admin={admin} section={section} onSectionChange={setSection} onLogout={logout} unreadCount={unread}>
      {section === 'overview' && <AdminOverview onOpenAppointments={() => setSection('appointments')} />}
      {section === 'appointments' && <AdminAppointments />}
      {section === 'doctors' && <AdminDoctors />}
      {section === 'departments' && <AdminDepartments />}
      {section === 'services' && <AdminContent entity="services" />}
      {section === 'packages' && <AdminContent entity="packages" />}
      {section === 'testimonials' && <AdminContent entity="testimonials" />}
      {section === 'articles' && <AdminContent entity="articles" />}
      {section === 'gallery' && <AdminContent entity="gallery" />}
      {section === 'notifications' && <AdminNotifications />}
      {section === 'settings' && <AdminSettings />}
      {section === 'activity' && <AdminActivity />}
    </AdminShell>
  )
}
