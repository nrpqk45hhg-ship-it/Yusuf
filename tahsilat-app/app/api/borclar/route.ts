import { NextResponse } from 'next/server'
import { getBorclar, createBorc } from '@/lib/db'
import { getSession } from '@/lib/session'

export async function GET() {
  if (!await getSession()) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  return NextResponse.json(getBorclar())
}

export async function POST(req: Request) {
  if (!await getSession()) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  const data = await req.json()
  const borc = createBorc(data)
  return NextResponse.json(borc, { status: 201 })
}
