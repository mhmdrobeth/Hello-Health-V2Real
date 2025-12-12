'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalDiagnosis: 0,
    totalGejala: 0,
    totalPenyakit: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [diagnosisRes, gejalaRes, penyakitRes] = await Promise.all([
          fetch('/api/diagnosis/count'),
          fetch('/api/gejala/count'),
          fetch('/api/penyakit/count'),
        ])

        const diagnosisData = await diagnosisRes.json()
        const gejalaData = await gejalaRes.json()
        const penyakitData = await penyakitRes.json()

        setStats({
          totalDiagnosis: diagnosisData.count || 0,
          totalGejala: gejalaData.count || 0,
          totalPenyakit: penyakitData.count || 0,
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
      }
    }

    fetchStats()
  }, [])

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-2xl font-bold text-blue-600">
                  {stats.totalDiagnosis}
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Diagnosis
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    Diagnosis yang dilakukan
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-2xl font-bold text-green-600">
                  {stats.totalGejala}
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Gejala
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    Gejala dalam sistem
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-2xl font-bold text-purple-600">
                  {stats.totalPenyakit}
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Penyakit
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    Basis pengetahuan
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/dashboard/diagnosis"
            className="bg-blue-50 hover:bg-blue-100 p-4 rounded-lg border border-blue-200 transition-colors"
          >
            <h3 className="font-semibold text-blue-800 mb-2">Buat Diagnosis Baru</h3>
            <p className="text-sm text-blue-600">
              Lakukan diagnosis berdasarkan gejala yang dialami
            </p>
          </Link>

          <Link
            href="/dashboard/riwayat"
            className="bg-green-50 hover:bg-green-100 p-4 rounded-lg border border-green-200 transition-colors"
          >
            <h3 className="font-semibold text-green-800 mb-2">Lihat Riwayat</h3>
            <p className="text-sm text-green-600">
              Periksa riwayat diagnosis sebelumnya
            </p>
          </Link>
        </div>
      </div>
    </div>
  )
}