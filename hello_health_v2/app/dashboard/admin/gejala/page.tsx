// src/app/dashboard/admin/page.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Stats {
  totalUsers: number
  totalDiagnoses: number
  totalGejala: number
  totalPenyakit: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalDiagnoses: 0,
    totalGejala: 0,
    totalPenyakit: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats')
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-lg">Memuat data...</div>
      </div>
    )
  }

  return (
    <div>
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="text-2xl font-bold text-blue-600">
                {stats.totalUsers}
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Pengguna</h3>
              <p className="text-sm text-gray-500">Total user terdaftar</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="text-2xl font-bold text-green-600">
                {stats.totalDiagnoses}
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Diagnosis</h3>
              <p className="text-sm text-gray-500">Total diagnosis dilakukan</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="text-2xl font-bold text-purple-600">
                {stats.totalGejala}
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Gejala</h3>
              <p className="text-sm text-gray-500">Gejala dalam sistem</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="text-2xl font-bold text-yellow-600">
                {stats.totalPenyakit}
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Penyakit</h3>
              <p className="text-sm text-gray-500">Penyakit dalam sistem</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/dashboard/admin/gejala"
            className="bg-blue-50 hover:bg-blue-100 p-6 rounded-lg border border-blue-200 transition-colors"
          >
            <h3 className="font-semibold text-blue-800 mb-2">Kelola Gejala</h3>
            <p className="text-sm text-blue-600">
              Tambah, edit, atau hapus data gejala
            </p>
          </Link>

          <Link
            href="/dashboard/admin/penyakit"
            className="bg-green-50 hover:bg-green-100 p-6 rounded-lg border border-green-200 transition-colors"
          >
            <h3 className="font-semibold text-green-800 mb-2">Kelola Penyakit</h3>
            <p className="text-sm text-green-600">
              Kelola data penyakit dan solusi
            </p>
          </Link>

          <Link
            href="/dashboard/admin/rules"
            className="bg-purple-50 hover:bg-purple-100 p-6 rounded-lg border border-purple-200 transition-colors"
          >
            <h3 className="font-semibold text-purple-800 mb-2">Kelola Rules</h3>
            <p className="text-sm text-purple-600">
              Atur aturan diagnosis sistem pakar
            </p>
          </Link>
        </div>
      </div>
    </div>
  )
}