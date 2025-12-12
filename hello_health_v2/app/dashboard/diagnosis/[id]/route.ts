import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params   // ⬅️ penting: await params

    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const decoded = verifyToken(token) as { id: string }

    const diagnosis = await prisma.diagnosis.findFirst({
      where: {
        id,
        userId: decoded.id,
      },
      include: {
        gejala: { include: { gejala: true } },
        penyakit: { include: { penyakit: true } },
      },
    })

    if (!diagnosis) {
      return NextResponse.json({ message: 'Diagnosis not found' }, { status: 404 })
    }

    return NextResponse.json(diagnosis)
  } catch (error) {
    console.error('Get diagnosis error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params   // ⬅️ sama: await params

    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const decoded = verifyToken(token) as { id: string }

    const diagnosis = await prisma.diagnosis.deleteMany({
      where: {
        id,
        userId: decoded.id,
      },
    })

    if (diagnosis.count === 0) {
      return NextResponse.json({ message: 'Diagnosis not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Diagnosis deleted' })
  } catch (error) {
    console.error('Delete diagnosis error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
