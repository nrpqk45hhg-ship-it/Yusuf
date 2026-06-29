import { NextResponse } from 'next/server'
import { getBorcById, updateBorc, deleteBorc } from '@/lib/db'
import { getSession } from '@/lib/session'

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getSession()) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  const { id } = await params
  const borc = getBorcById(id)
  if (!borc) return NextResponse.json({ error: 'Bulunamadı' }, { status: 404 })
  return NextResponse.json(borc)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getSession()) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  const { id } = await params
  const data = await req.json()
  const borc = updateBorc(id, data)
  if (!borc) return NextResponse.json({ error: 'Bulunamadı' }, { status: 404 })
  return NextResponse.json(borc)
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getSession()) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  const { id } = await params
  const ok = deleteBorc(id)
  if (!ok) return NextResponse.json({ error: 'Bulunamadı' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
