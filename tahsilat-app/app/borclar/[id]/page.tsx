'use client'
import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/app/components/Navbar'
import { ArrowLeft, Plus, Phone, Mail, Calendar, AlertCircle } from 'lucide-react'
import type { Borc, Odeme } from '@/lib/db'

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
  beklemede: 'Beklemede', kismi: 'Kısmi Ödendi', odendi: 'Ödendi', gecikti: 'Gecikmeli'
}

export default function BorcDetayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [borc, setBorc] = useState<Borc | null>(null)
  const [odemeler, setOdemeler] = useState<Odeme[]>([])
  const [loading, setLoading] = useState(true)
  const [odemeForm, setOdemeForm] = useState({ tutar: '', aciklama: '', tarih: new Date().toISOString().split('T')[0] })
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()

  async function load() {
    const [bRes, oRes] = await Promise.all([
      fetch(`/api/borclar/${id}`),
      fetch(`/api/borclar/${id}/odemeler`)
    ])
    if (bRes.status === 401) { router.push('/login'); return }
    if (bRes.status === 404) { router.push('/borclar'); return }
    setBorc(await bRes.json())
    setOdemeler(await oRes.json())
    setLoading(false)
  }

  useEffect(() => { load() }, [id])

  async function handleOdemeEkle(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    await fetch(`/api/borclar/${id}/odemeler`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...odemeForm, tutar: parseFloat(odemeForm.tutar) })
    })
    setOdemeForm({ tutar: '', aciklama: '', tarih: new Date().toISOString().split('T')[0] })
    await load()
    setSubmitting(false)
  }

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-gray-500">Yükleniyor...</div></div>
  if (!borc) return null

  const kalan = borc.tutar - borc.odenenTutar
  const yuzde = Math.min(100, Math.round((borc.odenenTutar / borc.tutar) * 100))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => router.push('/borclar')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Listeye Dön
        </button>

        {/* Kişi Bilgileri */}
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{borc.ad} {borc.soyad}</h1>
              <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                {borc.telefon && <span className="flex items-center gap-1"><Phone className="w-4 h-4" />{borc.telefon}</span>}
                {borc.email && <span className="flex items-center gap-1"><Mail className="w-4 h-4" />{borc.email}</span>}
                <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />Vade: {new Date(borc.vadeTarihi).toLocaleDateString('tr-TR')}</span>
              </div>
              {borc.aciklama && <p className="mt-2 text-sm text-gray-500 italic">{borc.aciklama}</p>}
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${DURUM_STYLE[borc.durum]}`}>{DURUM_LABEL[borc.durum]}</span>
          </div>

          {/* Tutar Özeti */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">Toplam Alacak</p>
              <p className="text-lg font-bold text-gray-800">{para(borc.tutar)}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">Ödenen</p>
              <p className="text-lg font-bold text-green-700">{para(borc.odenenTutar)}</p>
            </div>
            <div className="bg-indigo-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">Kalan</p>
              <p className="text-lg font-bold text-indigo-700">{para(kalan)}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Tahsilat İlerlemesi</span>
              <span>%{yuzde}</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${yuzde}%` }} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ödeme Ekle */}
          {borc.durum !== 'odendi' && (
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2"><Plus className="w-4 h-4" />Ödeme Ekle</h2>
              <form onSubmit={handleOdemeEkle} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tutar (₺) *</label>
                  <input type="number" min="0.01" step="0.01" value={odemeForm.tutar} onChange={e => setOdemeForm(f => ({ ...f, tutar: e.target.value }))}
                    required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tarih *</label>
                  <input type="date" value={odemeForm.tarih} onChange={e => setOdemeForm(f => ({ ...f, tarih: e.target.value }))}
                    required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                  <input type="text" value={odemeForm.aciklama} onChange={e => setOdemeForm(f => ({ ...f, aciklama: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="İsteğe bağlı..." />
                </div>
                <button type="submit" disabled={submitting} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium transition disabled:opacity-50">
                  {submitting ? 'Kaydediliyor...' : 'Ödeme Kaydet'}
                </button>
              </form>
            </div>
          )}

          {/* Ödeme Geçmişi */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold text-gray-700 mb-4">Ödeme Geçmişi</h2>
            {odemeler.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Henüz ödeme yapılmamış</p>
              </div>
            ) : (
              <div className="space-y-2">
                {odemeler.sort((a, b) => new Date(b.tarih).getTime() - new Date(a.tarih).getTime()).map(o => (
                  <div key={o.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{para(o.tutar)}</p>
                      {o.aciklama && <p className="text-xs text-gray-500">{o.aciklama}</p>}
                    </div>
                    <span className="text-xs text-gray-500">{new Date(o.tarih).toLocaleDateString('tr-TR')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
