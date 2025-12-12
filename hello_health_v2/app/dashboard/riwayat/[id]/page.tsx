'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'

interface DiagnosisDetail {
  id: string
  tanggal: string
  hasil: any
  gejala: Array<{
    nilai: number
    gejala: {
      kode: string
      nama: string
      deskripsi: string | null
    }
  }>
  penyakit: Array<{
    confidence: number
    penyakit: {
      kode: string
      nama: string
      deskripsi: string | null
      solusi: string | null
      pencegahan: string | null
    }
  }>
}

export default function DiagnosisDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [diagnosis, setDiagnosis] = useState<DiagnosisDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchDiagnosis(params.id as string)
    }
  }, [params.id])

  const fetchDiagnosis = async (id: string) => {
    try {
      const res = await fetch(`/api/diagnosis/${id}`)
      if (res.ok) {
        const data = await res.json()
        setDiagnosis(data)
      }
    } catch (error) {
      console.error('Error fetching diagnosis:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Hapus diagnosis ini?')) return
    
    try {
      const res = await fetch(`/api/diagnosis/${params.id}`, {
        method: 'DELETE'
      })
      
      if (res.ok) {
        router.push('/dashboard/riwayat')
      }
    } catch (error) {
      console.error('Delete error:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-lg">Memuat detail...</div>
      </div>
    )
  }

  if (!diagnosis) {
    return (
      <div className="text-center py-12">
        <div className="text-5xl mb-4">❌</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Diagnosis tidak ditemukan</h2>
        <Link
          href="/dashboard/riwayat"
          className="text-blue-600 hover:text-blue-800"
        >
          Kembali ke Riwayat
        </Link>
      </div>
    )
  }

  const mainDiagnosis = diagnosis.penyakit[0]?.penyakit
  const confidence = diagnosis.penyakit[0]?.confidence

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Link
          href="/dashboard/riwayat"
          className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
        >
          ← Kembali ke Riwayat
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Detail Diagnosis</h1>
        <p className="text-gray-600 mt-2">
          {format(new Date(diagnosis.tanggal), 'dd MMMM yyyy HH:mm')}
        </p>
      </div>

      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-50 px-6 py-4 border-b border-blue-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Hasil Diagnosis
              </h2>
              <p className="text-gray-600">Analisis lengkap gejala dan penyakit</p>
            </div>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium"
            >
              Hapus
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Diagnosis Result */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Diagnosis Utama
            </h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-xl font-bold text-gray-900">
                    {mainDiagnosis?.nama || 'Tidak terdeteksi'}
                  </h4>
                  <p className="text-gray-600 mt-1">
                    {mainDiagnosis?.kode || '-'} • {mainDiagnosis?.deskripsi || 'Tidak ada deskripsi'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">
                    {confidence ? `${confidence.toFixed(1)}%` : '0%'}
                  </div>
                  <div className="text-sm text-gray-500">Tingkat Keyakinan</div>
                </div>
              </div>

              {mainDiagnosis?.solusi && (
                <div className="mt-6">
                  <h5 className="font-semibold text-gray-900 mb-2">Rekomendasi Solusi</h5>
                  <div className="bg-white p-4 rounded border border-gray-200">
                    <p className="text-gray-700">{mainDiagnosis.solusi}</p>
                  </div>
                </div>
              )}

              {mainDiagnosis?.pencegahan && (
                <div className="mt-4">
                  <h5 className="font-semibold text-gray-900 mb-2">Tindakan Pencegahan</h5>
                  <div className="bg-white p-4 rounded border border-gray-200">
                    <p className="text-gray-700">{mainDiagnosis.pencegahan}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Gejala yang Dipilih */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Gejala yang Dipilih
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {diagnosis.gejala.map((item) => (
                <div
                  key={item.gejala.kode}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {item.gejala.kode} - {item.gejala.nama}
                      </h4>
                      {item.gejala.deskripsi && (
                        <p className="text-sm text-gray-600 mt-1">
                          {item.gejala.deskripsi}
                        </p>
                      )}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      item.nilai >= 70 ? 'bg-green-100 text-green-800' :
                      item.nilai >= 40 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {item.nilai}%
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          item.nilai >= 70 ? 'bg-green-600' :
                          item.nilai >= 40 ? 'bg-yellow-600' :
                          'bg-gray-600'
                        }`}
                        style={{ width: `${item.nilai}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Penyakit Lainnya */}
          {diagnosis.penyakit.length > 1 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Kemungkinan Lainnya
              </h3>
              <div className="space-y-4">
                {diagnosis.penyakit.slice(1).map((item, index) => (
                  <div
                    key={item.penyakit.kode}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {item.penyakit.nama} ({item.penyakit.kode})
                        </h4>
                        <p className="text-sm text-gray-600">
                          {item.penyakit.deskripsi}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-gray-700">
                          {item.confidence.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-500">Keyakinan</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}