'use client'
import { useState } from 'react'
import { X } from 'lucide-react'
import type { Borc } from '@/lib/db'

interface Props {
  borc: Borc | null
  onClose: () => void
  onSaved: () => void
}

export default function BorcModal({ borc, onClose, onSaved }: Props) {
  const [form, setForm] = useState({
    ad: borc?.ad || '',
    soyad: borc?.soyad || '',
    telefon: borc?.telefon || '',
    email: borc?.email || '',
    tutar: borc?.tutar?.toString() || '',
    aciklama: borc?.aciklama || '',
    vadeTarihi: borc?.vadeTarihi ? borc.vadeTarihi.split('T')[0] : '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const payload = { ...form, tutar: parseFloat(form.tutar) }
    const url = borc ? `/api/borclar/${borc.id}` : '/api/borclar'
    const method = borc ? 'PUT' : 'POST'
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    if (r.ok) {
      onSaved()
    } else {
      const d = await r.json()
      setError(d.error || 'Hata oluştu')
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">{borc ? 'Alacak Düzenle' : 'Yeni Alacak Ekle'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Ad *" value={form.ad} onChange={v => set('ad', v)} required />
            <Field label="Soyad *" value={form.soyad} onChange={v => set('soyad', v)} required />
          </div>
          <Field label="Telefon *" value={form.telefon} onChange={v => set('telefon', v)} required type="tel" />
          <Field label="E-posta" value={form.email} onChange={v => set('email', v)} type="email" />
          <Field label="Alacak Tutarı (₺) *" value={form.tutar} onChange={v => set('tutar', v)} required type="number" min="0" step="0.01" />
          <Field label="Vade Tarihi *" value={form.vadeTarihi} onChange={v => set('vadeTarihi', v)} required type="date" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
            <textarea
              value={form.aciklama}
              onChange={e => set('aciklama', e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
              placeholder="İsteğe bağlı not..."
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50 transition">İptal</button>
            <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium transition disabled:opacity-50">
              {loading ? 'Kaydediliyor...' : borc ? 'Güncelle' : 'Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, required, type = 'text', min, step }: {
  label: string; value: string; onChange: (v: string) => void;
  required?: boolean; type?: string; min?: string; step?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        required={required} min={min} step={step}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
      />
    </div>
  )
}
