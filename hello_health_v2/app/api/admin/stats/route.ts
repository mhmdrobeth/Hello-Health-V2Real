import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    
    if (!token) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const decoded = verifyToken(token) as { id: string, role: string }
    
    // Cek jika user adalah admin
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    })
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { message: 'Forbidden - Admin only' },
        { status: 403 }
      )
    }
    
    // Get stats
    const [totalUsers, totalDiagnoses, totalGejala, totalPenyakit] = await Promise.all([
      prisma.user.count(),
      prisma.diagnosis.count(),
      prisma.gejala.count(),
      prisma.penyakit.count()
    ])
    
    return NextResponse.json({
      totalUsers,
      totalDiagnoses,
      totalGejala,
      totalPenyakit
    })
    
  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}