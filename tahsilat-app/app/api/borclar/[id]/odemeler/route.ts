import { NextResponse } from 'next/server'
import { getOdemelerByBorcId, createOdeme, getBorcById } from '@/lib/db'
import { getSession } from '@/lib/session'

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getSession()) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  const { id } = await params
  return NextResponse.json(getOdemelerByBorcId(id))
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getSession()) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  const { id } = await params
  const borc = getBorcById(id)
  if (!borc) return NextResponse.json({ error: 'Borç bulunamadı' }, { status: 404 })
  const data = await req.json()
  const odeme = createOdeme({ ...data, borcId: id, tarih: data.tarih || new Date().toISOString() })
  return NextResponse.json(odeme, { status: 201 })
}
