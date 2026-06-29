import fs from 'fs'
import path from 'path'

const DATA_DIR = path.join(process.cwd(), 'data')
const BORCLAR_FILE = path.join(DATA_DIR, 'borclar.json')
const ODEMELER_FILE = path.join(DATA_DIR, 'odemeler.json')

export interface Borc {
  id: string
  ad: string
  soyad: string
  telefon: string
  email: string
  tutar: number
  odenenTutar: number
  aciklama: string
  vadeTarihi: string
  olusturmaTarihi: string
  durum: 'beklemede' | 'kismi' | 'odendi' | 'gecikti'
}

export interface Odeme {
  id: string
  borcId: string
  tutar: number
  tarih: string
  aciklama: string
}

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
}

function readJSON<T>(file: string, def: T): T {
  ensureDir()
  if (!fs.existsSync(file)) return def
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'))
  } catch {
    return def
  }
}

function writeJSON(file: string, data: unknown) {
  ensureDir()
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8')
}

export function getBorclar(): Borc[] {
  const borclar = readJSON<Borc[]>(BORCLAR_FILE, [])
  const odemeler = getOdemeler()
  return borclar.map(b => {
    const odenenTutar = odemeler.filter(o => o.borcId === b.id).reduce((s, o) => s + o.tutar, 0)
    const bugun = new Date()
    const vade = new Date(b.vadeTarihi)
    let durum: Borc['durum'] = 'beklemede'
    if (odenenTutar >= b.tutar) durum = 'odendi'
    else if (odenenTutar > 0) durum = 'kismi'
    else if (vade < bugun) durum = 'gecikti'
    return { ...b, odenenTutar, durum }
  })
}

export function getBorcById(id: string): Borc | null {
  return getBorclar().find(b => b.id === id) || null
}

export function createBorc(data: Omit<Borc, 'id' | 'odenenTutar' | 'durum' | 'olusturmaTarihi'>): Borc {
  const borclar = readJSON<Borc[]>(BORCLAR_FILE, [])
  const borc: Borc = {
    ...data,
    id: Date.now().toString(),
    odenenTutar: 0,
    durum: 'beklemede',
    olusturmaTarihi: new Date().toISOString(),
  }
  borclar.push(borc)
  writeJSON(BORCLAR_FILE, borclar)
  return borc
}

export function updateBorc(id: string, data: Partial<Omit<Borc, 'id'>>): Borc | null {
  const borclar = readJSON<Borc[]>(BORCLAR_FILE, [])
  const idx = borclar.findIndex(b => b.id === id)
  if (idx === -1) return null
  borclar[idx] = { ...borclar[idx], ...data }
  writeJSON(BORCLAR_FILE, borclar)
  return getBorcById(id)
}

export function deleteBorc(id: string): boolean {
  const borclar = readJSON<Borc[]>(BORCLAR_FILE, [])
  const filtered = borclar.filter(b => b.id !== id)
  if (filtered.length === borclar.length) return false
  writeJSON(BORCLAR_FILE, filtered)
  const odemeler = readJSON<Odeme[]>(ODEMELER_FILE, [])
  writeJSON(ODEMELER_FILE, odemeler.filter(o => o.borcId !== id))
  return true
}

export function getOdemeler(): Odeme[] {
  return readJSON<Odeme[]>(ODEMELER_FILE, [])
}

export function getOdemelerByBorcId(borcId: string): Odeme[] {
  return getOdemeler().filter(o => o.borcId === borcId)
}

export function createOdeme(data: Omit<Odeme, 'id'>): Odeme {
  const odemeler = readJSON<Odeme[]>(ODEMELER_FILE, [])
  const odeme: Odeme = { ...data, id: Date.now().toString() }
  odemeler.push(odeme)
  writeJSON(ODEMELER_FILE, odemeler)
  return odeme
}
