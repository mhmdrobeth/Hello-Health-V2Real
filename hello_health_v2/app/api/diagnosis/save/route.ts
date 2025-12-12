import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    
    if (!token) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const decoded = verifyToken(token) as { id: string }
    const { result } = await request.json()
    
    if (!result || !result.penyakit || !Array.isArray(result.penyakit)) {
      return NextResponse.json(
        { message: 'Invalid result data' },
        { status: 400 }
      )
    }
    
    // Create diagnosis record
    const diagnosis = await prisma.diagnosis.create({
      data: {
        userId: decoded.id,
        hasil: result
      }
    })
    
    // Save penyakit results
    for (const penyakit of result.penyakit) {
      await prisma.diagnosisPenyakit.create({
        data: {
          diagnosisId: diagnosis.id,
          penyakitId: penyakit.id,
          confidence: penyakit.confidence
        }
      })
    }
    
    // Save gejala yang dipilih (jika ada di request)
    if (result.gejalaTerpilih && Array.isArray(result.gejalaTerpilih)) {
      for (const gejala of result.gejalaTerpilih) {
        await prisma.diagnosisGejala.create({
          data: {
            diagnosisId: diagnosis.id,
            gejalaId: gejala.gejalaId,
            nilai: gejala.nilai
          }
        })
      }
    }
    
    // Create riwayat entry
    await prisma.riwayat.create({
      data: {
        userId: decoded.id,
        diagnosisId: diagnosis.id,
        keterangan: `Diagnosis ${result.penyakit[0]?.nama || 'tidak diketahui'} dengan keyakinan ${result.penyakit[0]?.confidence?.toFixed(1) || 0}%`
      }
    })
    
    return NextResponse.json({
      message: 'Diagnosis saved successfully',
      diagnosisId: diagnosis.id
    })
    
  } catch (error) {
    console.error('Save diagnosis error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}