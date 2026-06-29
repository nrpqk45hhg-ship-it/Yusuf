'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/app/components/Navbar'
import { Plus, Search, Pencil, Trash2, Eye, Phone } from 'lucide-react'
import type { Borc } from '@/lib/db'
import BorcModal from './BorcModal'

function para(tutar: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(tutar)
}

const DURUM_STYLE: Record<string, string> = {
  beklemede: 'bg-blue-100 text-blue-700',
  kismi: 'bg-yellow-100 text-yellow-700',
  odendi: 'bg-green-100 text-green-700',
  gecikti: 'bg-red-100 text-red-700',
}

const DURUM_LABEL: Record<string, string> = {
  beklemede: 'Beklemede',
  kismi: 'Kısmi Ödendi',
  odendi: 'Ödendi',
  gecikti: 'Gecikmeli',
}

export default function BorclarPage() {
  const [borclar, setBorclar] = useState<Borc[]>([])
  const [loading, setLoading] = useState(true)
  const [arama, setArama] = useState('')
  const [durum, setDurum] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editBorc, setEditBorc] = useState<Borc | null>(null)
  const router = useRouter()

  async function load() {
    const r = await fetch('/api/borclar')
    if (r.status === 401) { router.push('/login'); return }
    setBorclar(await r.json())
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id: string) {
    if (!confirm('Bu kaydı silmek istediğinizden emin misiniz?')) return
    await fetch(`/api/borclar/${id}`, { method: 'DELETE' })
    load()
  }

  const filtered = borclar.filter(b => {
    const ara = arama.toLowerCase()
    const match = !ara || `${b.ad} ${b.soyad} ${b.telefon} ${b.email}`.toLowerCase().includes(ara)
    const durumMatch = !durum || b.durum === durum
    return match && durumMatch
  })

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-gray-500">Yükleniyor...</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Alacak Listesi</h1>
          <button
            onClick={() => { setEditBorc(null); setModalOpen(true) }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Plus className="w-4 h-4" /> Yeni Alacak
          </button>
        </div>

        {/* Filtreler */}
        <div className="bg-white rounded-xl shadow p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={arama}
              onChange={e => setArama(e.target.value)}
              placeholder="Ad, telefon veya e-posta ara..."
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <select
            value={durum}
            onChange={e => setDurum(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="">Tüm Durumlar</option>
            <option value="beklemede">Beklemede</option>
            <option value="kismi">Kısmi Ödendi</option>
            <option value="odendi">Ödendi</option>
            <option value="gecikti">Gecikmeli</option>
          </select>
        </div>

        {/* Tablo */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr className="text-left text-gray-500">
                  <th className="px-4 py-3">Ad Soyad</th>
                  <th className="px-4 py-3">İletişim</th>
                  <th className="px-4 py-3">Toplam</th>
                  <th className="px-4 py-3">Ödenen</th>
                  <th className="px-4 py-3">Kalan</th>
                  <th className="px-4 py-3">Vade</th>
                  <th className="px-4 py-3">Durum</th>
                  <th className="px-4 py-3">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400">Kayıt bulunamadı</td></tr>
                )}
                {filtered.map(b => (
                  <tr key={b.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-medium text-gray-800">{b.ad} {b.soyad}</td>
                    <td className="px-4 py-3 text-gray-600">
                      <div className="flex items-center gap-1"><Phone className="w-3 h-3" />{b.telefon}</div>
                      {b.email && <div className="text-xs text-gray-400">{b.email}</div>}
                    </td>
                    <td className="px-4 py-3">{para(b.tutar)}</td>
                    <td className="px-4 py-3 text-green-600">{para(b.odenenTutar)}</td>
                    <td className="px-4 py-3 font-medium text-indigo-700">{para(b.tutar - b.odenenTutar)}</td>
                    <td className="px-4 py-3 text-gray-600">{new Date(b.vadeTarihi).toLocaleDateString('tr-TR')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${DURUM_STYLE[b.durum]}`}>
                        {DURUM_LABEL[b.durum]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => router.push(`/borclar/${b.id}`)} className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition" title="Detay"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => { setEditBorc(b); setModalOpen(true) }} className="p-1.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded transition" title="Düzenle"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(b.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition" title="Sil"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {modalOpen && (
        <BorcModal
          borc={editBorc}
          onClose={() => setModalOpen(false)}
          onSaved={() => { setModalOpen(false); load() }}
        />
      )}
    </div>
  )
}
