import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params   // ⬅️ penting: await params

    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const decoded = verifyToken(token) as { id: string; role: string }
    const user = await prisma.user.findUnique({ where: { id: decoded.id } })

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden - Admin only' }, { status: 403 })
    }

    const body = await request.json()
    const gejala = await prisma.gejala.update({
      where: { id },
      data: {
        kode: body.kode,
        nama: body.nama,
        deskripsi: body.deskripsi || null,
        pertanyaan: body.pertanyaan || null,
      },
    })

    return NextResponse.json(gejala)
  } catch (error) {
    console.error('Update gejala error:', error)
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

    const decoded = verifyToken(token) as { id: string; role: string }
    const user = await prisma.user.findUnique({ where: { id: decoded.id } })

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden - Admin only' }, { status: 403 })
    }

    await prisma.gejala.delete({ where: { id } })
    return NextResponse.json({ message: 'Gejala deleted' })
  } catch (error) {
    console.error('Delete gejala error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
