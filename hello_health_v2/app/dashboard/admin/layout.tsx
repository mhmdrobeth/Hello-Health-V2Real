// src/app/dashboard/admin/layout.tsx
'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  
  const isActive = (path: string) => pathname === path
  
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
        <p className="text-gray-600 mt-2">Kelola data gejala dan penyakit</p>
      </div>
      
      {/* Admin Navigation */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <Link
              href="/dashboard/admin"
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                isActive('/dashboard/admin')
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/admin/gejala"
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                isActive('/dashboard/admin/gejala')
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Gejala
            </Link>
            <Link
              href="/dashboard/admin/penyakit"
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                isActive('/dashboard/admin/penyakit')
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Penyakit
            </Link>
            <Link
              href="/dashboard/admin/rules"
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                isActive('/dashboard/admin/rules')
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Rules
            </Link>
          </nav>
        </div>
      </div>
      
      {children}
    </div>
  )
}