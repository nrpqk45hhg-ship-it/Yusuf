import { NextResponse } from 'next/server'
import { verifyPassword } from '@/lib/auth'
import { setSession } from '@/lib/session'

export async function POST(req: Request) {
  const { password } = await req.json()
  const ok = await verifyPassword(password)
  if (!ok) return NextResponse.json({ error: 'Şifre hatalı' }, { status: 401 })
  await setSession()
  return NextResponse.json({ ok: true })
}
