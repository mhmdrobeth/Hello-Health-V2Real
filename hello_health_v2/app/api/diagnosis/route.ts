import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// GET: Get all diagnoses for current user
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    
    if (!token) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const decoded = verifyToken(token) as { id: string }
    
    const diagnoses = await prisma.diagnosis.findMany({
      where: { userId: decoded.id },
      include: {
        penyakit: {
          include: {
            penyakit: true
          }
        },
        gejala: {
          include: {
            gejala: true
          }
        }
      },
      orderBy: { tanggal: 'desc' }
    })
    
    return NextResponse.json(diagnoses)
    
  } catch (error) {
    console.error('Get diagnoses error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: Create new diagnosis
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
    const { gejala } = await request.json()
    
    if (!gejala || !Array.isArray(gejala)) {
      return NextResponse.json(
        { message: 'Gejala data required' },
        { status: 400 }
      )
    }
    
    // Get all diseases with their related data
    const penyakitList = await prisma.penyakit.findMany({
      include: {
        diagnosisPenyakit: {
          include: {
            diagnosis: {
              include: {
                gejala: {
                  include: {
                    gejala: true
                  }
                }
              }
            }
          }
        }
      }
    })
    
    // Calculate disease probabilities
    const hasilPenyakit = await calculateDiseaseProbabilities(gejala, penyakitList)
    
    // Sort by highest confidence
    hasilPenyakit.sort((a, b) => b.confidence - a.confidence)
    
    return NextResponse.json({
      penyakit: hasilPenyakit,
      gejalaTerpilih: gejala
    })
    
  } catch (error) {
    console.error('Diagnosis error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Helper function for disease calculation (SIMPLIFIED VERSION)
async function calculateDiseaseProbabilities(selectedGejala: any[], penyakitList: any[]) {
  const results = []
  
  for (const penyakit of penyakitList) {
    // Get rules/relations for this disease
    const rules = await prisma.diagnosisPenyakit.findMany({
      where: { penyakitId: penyakit.id },
      include: {
        diagnosis: {
          include: {
            gejala: {
              include: {
                gejala: true
              }
            }
          }
        }
      }
    })
    
    if (rules.length === 0) continue
    
    let totalMatch = 0
    let totalPossible = 0
    const matchingGejala = []
    
    // For each rule (diagnosis case) for this disease
    for (const rule of rules) {
      if (rule.diagnosis.gejala.length === 0) continue
      
      let ruleMatch = 0
      let ruleTotal = 0
      
      for (const gejalaItem of rule.diagnosis.gejala) {
        const selected = selectedGejala.find(g => g.gejalaId === gejalaItem.gejalaId)
        if (selected) {
          ruleTotal++
          if (selected.nilai >= 50) { // Threshold 50%
            ruleMatch++
            matchingGejala.push({
              id: gejalaItem.gejala.id,
              nama: gejalaItem.gejala.nama,
              nilai: selected.nilai
            })
          }
        }
      }
      
      if (ruleTotal > 0) {
        const ruleConfidence = (ruleMatch / ruleTotal) * 100
        totalMatch += ruleConfidence
        totalPossible++
      }
    }
    
    if (totalPossible > 0) {
      const confidence = totalMatch / totalPossible
      
      if (confidence > 30) { // Minimum 30% confidence
        results.push({
          id: penyakit.id,
          kode: penyakit.kode,
          nama: penyakit.nama,
          deskripsi: penyakit.deskripsi,
          solusi: penyakit.solusi,
          pencegahan: penyakit.pencegahan,
          confidence: Math.min(confidence, 100),
          gejala: matchingGejala
        })
      }
    }
  }
  
  return results
}