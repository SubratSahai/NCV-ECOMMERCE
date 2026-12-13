'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { useAuthStore } from '@/lib/store/authStore'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [hydrated, setHydrated] = useState(false)
  const isLoginRoute = pathname === '/admin/login'

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated && !isLoginRoute && (!isAuthenticated || !isAdmin)) {
      router.replace('/admin/login')
    }
  }, [hydrated, isLoginRoute, isAuthenticated, isAdmin, router])

  if (isLoginRoute) {
    return <>{children}</>
  }

  if (!hydrated || !isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen bg-nvc-grey flex items-center justify-center text-sm text-gray-500">
        Verifying admin access...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-nvc-grey flex flex-col lg:flex-row">
      <AdminSidebar />
      <div className="flex-1 min-w-0 p-6 md:p-8">{children}</div>
    </div>
  )
}
