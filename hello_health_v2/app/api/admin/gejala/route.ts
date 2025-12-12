import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// GET all gejala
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
    
    const gejala = await prisma.gejala.findMany({
      orderBy: { kode: 'asc' }
    })
    
    return NextResponse.json(gejala)
    
  } catch (error) {
    console.error('Get gejala error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST create new gejala
export async function POST(request: NextRequest) {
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
    
    const body = await request.json()
    
    const gejala = await prisma.gejala.create({
      data: {
        kode: body.kode,
        nama: body.nama,
        deskripsi: body.deskripsi || null,
        pertanyaan: body.pertanyaan || null
      }
    })
    
    return NextResponse.json(gejala, { status: 201 })
    
  } catch (error) {
    console.error('Create gejala error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}