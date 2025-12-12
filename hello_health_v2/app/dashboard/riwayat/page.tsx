'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface Diagnosis {
  id: string
  tanggal: string
  hasil: any
  penyakit: Array<{
    confidence: number
    penyakit: {
      kode: string
      nama: string
    }
  }>
}

export default function RiwayatPage() {
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDiagnoses()
  }, [])

  const fetchDiagnoses = async () => {
    try {
      const res = await fetch('/api/diagnosis')
      if (res.ok) {
        const data = await res.json()
        setDiagnoses(data)
      }
    } catch (error) {
      console.error('Error fetching diagnoses:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteDiagnosis = async (id: string) => {
    if (!confirm('Hapus diagnosis ini?')) return
    
    try {
      const res = await fetch(`/api/diagnosis/${id}`, {
        method: 'DELETE'
      })
      
      if (res.ok) {
        setDiagnoses(prev => prev.filter(d => d.id !== id))
      }
    } catch (error) {
      console.error('Delete error:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-lg">Memuat riwayat...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Riwayat Diagnosis</h1>
        <p className="text-gray-600 mt-2">
          Catatan semua diagnosis yang telah dilakukan
        </p>
      </div>

      {diagnoses.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-12 text-center">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Belum Ada Riwayat
          </h3>
          <p className="text-gray-600 mb-6">
            Lakukan diagnosis pertama Anda untuk melihat riwayat di sini.
          </p>
          <Link
            href="/dashboard/diagnosis"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Mulai Diagnosis
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Diagnosis Utama
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tingkat Keyakinan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {diagnoses.map((diagnosis) => {
                  const mainDiagnosis = diagnosis.penyakit[0]?.penyakit
                  const confidence = diagnosis.penyakit[0]?.confidence
                  
                  return (
                    <tr key={diagnosis.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {format(new Date(diagnosis.tanggal), 'dd MMMM yyyy')}
                        </div>
                        <div className="text-sm text-gray-500">
                           {format(new Date(diagnosis.tanggal), 'HH:mm')}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {mainDiagnosis?.nama || 'Tidak terdeteksi'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {mainDiagnosis?.kode || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-24 bg-gray-200 rounded-full h-2.5 mr-3">
                            <div 
                              className="bg-blue-600 h-2.5 rounded-full" 
                              style={{ width: `${confidence || 0}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {confidence ? `${confidence.toFixed(1)}%` : '0%'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <Link
                            href={`/dashboard/riwayat/${diagnosis.id}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Detail
                          </Link>
                          <button
                            onClick={() => deleteDiagnosis(diagnosis.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-700">
                Total <span className="font-medium">{diagnoses.length}</span> diagnosis
              </div>
              <Link
                href="/dashboard/diagnosis"
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                + Diagnosis Baru
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}