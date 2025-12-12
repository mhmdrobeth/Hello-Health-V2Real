'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Gejala {
  id: string
  kode: string
  nama: string
  deskripsi: string | null
  pertanyaan: string | null
}

interface Penyakit {
  id: string
  kode: string
  nama: string
  deskripsi: string | null
  solusi: string | null
  pencegahan: string | null
}

export default function DiagnosisPage() {
  const router = useRouter()
  const [gejalaList, setGejalaList] = useState<Gejala[]>([])
  const [selectedGejala, setSelectedGejala] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [diagnosing, setDiagnosing] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [step, setStep] = useState(1) // 1: Pilih gejala, 2: Hasil

  // Fetch gejala dari API
  useEffect(() => {
    fetchGejala()
  }, [])

  const fetchGejala = async () => {
    try {
      const res = await fetch('/api/gejala')
      if (res.ok) {
        const data = await res.json()
        setGejalaList(data)
      }
    } catch (error) {
      console.error('Error fetching gejala:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGejalaChange = (gejalaId: string, value: number) => {
    setSelectedGejala(prev => ({
      ...prev,
      [gejalaId]: value
    }))
  }

  const handleDiagnosis = async () => {
    setDiagnosing(true)
    try {
      const gejalaArray = Object.entries(selectedGejala)
        .filter(([_, value]) => value > 0)
        .map(([gejalaId, nilai]) => ({ gejalaId, nilai }))

      if (gejalaArray.length === 0) {
        alert('Pilih minimal satu gejala')
        return
      }

      const res = await fetch('/api/diagnosis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gejala: gejalaArray }),
      })

      if (res.ok) {
        const data = await res.json()
        setResult(data)
        setStep(2)
      } else {
        alert('Gagal melakukan diagnosis')
      }
    } catch (error) {
      console.error('Diagnosis error:', error)
      alert('Terjadi kesalahan')
    } finally {
      setDiagnosing(false)
    }
  }

  const handleReset = () => {
    setSelectedGejala({})
    setResult(null)
    setStep(1)
  }

  const saveResult = async () => {
    try {
      const res = await fetch('/api/diagnosis/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ result }),
      })

      if (res.ok) {
        alert('Hasil diagnosis berhasil disimpan')
        router.push('/dashboard/riwayat')
      }
    } catch (error) {
      console.error('Save error:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-lg">Memuat gejala...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Diagnosis Sistem Pakar</h1>
        <p className="text-gray-600 mt-2">
          Pilih gejala yang dialami untuk mendapatkan diagnosis
        </p>
      </div>

      {step === 1 ? (
        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Pilih Gejala yang Dialami
            </h2>
            <p className="text-gray-600 mb-6">
              Beri nilai keyakinan untuk setiap gejala (0-100%)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {gejalaList.map((gejala) => (
              <div
                key={gejala.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {gejala.kode} - {gejala.nama}
                    </h3>
                    {gejala.deskripsi && (
                      <p className="text-sm text-gray-600 mt-1">
                        {gejala.deskripsi}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-medium text-blue-600">
                    {selectedGejala[gejala.id] || 0}%
                  </span>
                </div>

                <div className="mt-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={selectedGejala[gejala.id] || 0}
                    onChange={(e) => handleGejalaChange(gejala.id, parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Tidak yakin</span>
                    <span>Sangat yakin</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-3">
                  {[0, 25, 50, 75, 100].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => handleGejalaChange(gejala.id, value)}
                      className={`px-3 py-1 text-sm rounded ${
                        (selectedGejala[gejala.id] || 0) === value
                          ? 'bg-blue-100 text-blue-700 border border-blue-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {value}%
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between">
            <div className="text-sm text-gray-600">
              <span className="font-medium">{Object.keys(selectedGejala).filter(id => selectedGejala[id] > 0).length}</span> gejala dipilih
            </div>
            <button
              onClick={handleDiagnosis}
              disabled={diagnosing || Object.keys(selectedGejala).filter(id => selectedGejala[id] > 0).length === 0}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {diagnosing ? 'Memproses...' : 'Lakukan Diagnosis'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow-lg rounded-lg p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Hasil Diagnosis
            </h2>
            <p className="text-gray-600">
              Berdasarkan gejala yang dipilih, berikut kemungkinan penyakit:
            </p>
          </div>

          {result?.penyakit && result.penyakit.length > 0 ? (
            <div className="space-y-6">
              {result.penyakit.map((item: any, index: number) => (
                <div
                  key={item.id}
                  className={`border rounded-lg p-6 ${
                    index === 0
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {item.nama} ({item.kode})
                      </h3>
                      <p className="text-gray-600 mt-1">{item.deskripsi}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-blue-600">
                        {item.confidence.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-500">Tingkat Keyakinan</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Solusi</h4>
                      <div className="bg-white p-4 rounded border border-gray-200">
                        <p className="text-gray-700">{item.solusi || 'Tidak ada informasi solusi'}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Pencegahan</h4>
                      <div className="bg-white p-4 rounded border border-gray-200">
                        <p className="text-gray-700">{item.pencegahan || 'Tidak ada informasi pencegahan'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h4 className="font-semibold text-gray-900 mb-2">Gejala yang Mendukung</h4>
                    <div className="flex flex-wrap gap-2">
                      {item.gejala.map((g: any) => (
                        <span
                          key={g.id}
                          className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                        >
                          {g.nama} ({g.nilai}%)
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Diagnosis Baru
                </button>
                <div className="flex gap-4">
                  <button
                    onClick={() => router.push('/dashboard/riwayat')}
                    className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Lihat Riwayat
                  </button>
                  <button
                    onClick={saveResult}
                    className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Simpan Hasil
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🤔</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Tidak Ditemukan Diagnosis
              </h3>
              <p className="text-gray-600 mb-6">
                Sistem tidak dapat menentukan penyakit berdasarkan gejala yang dipilih.
              </p>
              <button
                onClick={handleReset}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}