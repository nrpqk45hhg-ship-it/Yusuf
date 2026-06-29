'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import Navbar from '@/app/components/Navbar'
import { TrendingUp, Users, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import type { Borc } from '@/lib/db'

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444']

function para(tutar: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(tutar)
}

export default function DashboardPage() {
  const [borclar, setBorclar] = useState<Borc[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/borclar').then(r => {
      if (r.status === 401) { router.push('/login'); return }
      return r.json()
    }).then(d => { if (d) setBorclar(d) }).finally(() => setLoading(false))
  }, [router])

  const toplamBorc = borclar.reduce((s, b) => s + b.tutar, 0)
  const toplamOdenen = borclar.reduce((s, b) => s + b.odenenTutar, 0)
  const toplamKalan = toplamBorc - toplamOdenen
  const gecikmisSayisi = borclar.filter(b => b.durum === 'gecikti').length
  const odenenSayisi = borclar.filter(b => b.durum === 'odendi').length

  const pieData = [
    { name: 'Beklemede', value: borclar.filter(b => b.durum === 'beklemede').length },
    { name: 'Kısmi', value: borclar.filter(b => b.durum === 'kismi').length },
    { name: 'Ödendi', value: borclar.filter(b => b.durum === 'odendi').length },
    { name: 'Gecikmeli', value: borclar.filter(b => b.durum === 'gecikti').length },
  ]

  const barData = borclar.slice(0, 8).map(b => ({
    name: b.ad.substring(0, 8),
    Kalan: b.tutar - b.odenenTutar,
    Ödenen: b.odenenTutar,
  }))

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-gray-500">Yükleniyor...</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

        {/* Özet Kartları */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={<TrendingUp className="w-6 h-6 text-indigo-600" />} bg="bg-indigo-50" label="Toplam Alacak" value={para(toplamBorc)} />
          <StatCard icon={<CheckCircle className="w-6 h-6 text-green-600" />} bg="bg-green-50" label="Tahsil Edilen" value={para(toplamOdenen)} />
          <StatCard icon={<Clock className="w-6 h-6 text-amber-600" />} bg="bg-amber-50" label="Kalan Alacak" value={para(toplamKalan)} />
          <StatCard icon={<AlertCircle className="w-6 h-6 text-red-600" />} bg="bg-red-50" label="Gecikmiş" value={`${gecikmisSayisi} kişi`} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Durum Dağılımı */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold text-gray-700 mb-4">Durum Dağılımı</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Kişi Bazında Alacak */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold text-gray-700 mb-4">Kişi Bazında Alacak (ilk 8)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => para(Number(v))} />
                <Bar dataKey="Kalan" fill="#6366f1" radius={[4,4,0,0]} />
                <Bar dataKey="Ödenen" fill="#10b981" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gecikmiş Alacaklar */}
        {gecikmisSayisi > 0 && (
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Gecikmiş Alacaklar
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b"><th className="pb-2 pr-4">Ad Soyad</th><th className="pb-2 pr-4">Telefon</th><th className="pb-2 pr-4">Kalan</th><th className="pb-2">Vade</th></tr></thead>
                <tbody>
                  {borclar.filter(b => b.durum === 'gecikti').map(b => (
                    <tr key={b.id} className="border-b last:border-0 hover:bg-red-50">
                      <td className="py-2 pr-4 font-medium">{b.ad} {b.soyad}</td>
                      <td className="py-2 pr-4 text-gray-600">{b.telefon}</td>
                      <td className="py-2 pr-4 text-red-600 font-medium">{para(b.tutar - b.odenenTutar)}</td>
                      <td className="py-2 text-gray-600">{new Date(b.vadeTarihi).toLocaleDateString('tr-TR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {borclar.length === 0 && (
          <div className="bg-white rounded-xl shadow p-12 text-center text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Henüz alacak kaydı yok.</p>
            <a href="/borclar" className="mt-3 inline-block text-indigo-600 hover:underline">İlk kaydı ekle →</a>
          </div>
        )}
      </main>
    </div>
  )
}

function StatCard({ icon, bg, label, value }: { icon: React.ReactNode; bg: string; label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
      <div className={`${bg} p-3 rounded-full`}>{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-lg font-bold text-gray-800">{value}</p>
      </div>
    </div>
  )
}
