import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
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

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    const gejala = await prisma.gejala.create({
      data: body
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