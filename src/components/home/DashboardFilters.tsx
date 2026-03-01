'use client'

import { useRouter, useSearchParams } from 'next/navigation'

const STATUS_OPTS = [
  { value: '', label: 'Všetky' },
  { value: 'new', label: 'Nové', color: 'text-amber-700 bg-amber-100' },
  { value: 'in-progress', label: 'V riešení', color: 'text-blue-700 bg-blue-100' },
  { value: 'resolved', label: 'Vybavené', color: 'text-green-700 bg-green-100' },
]

const BRAND_OPTS = [
  { value: '', label: 'Všetky značky' },
  { value: 'hansgrohe', label: 'hansgrohe' },
  { value: 'HANSA', label: 'HANSA' },
  { value: 'GROHE', label: 'GROHE' },
]

export default function DashboardFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentStatus = searchParams.get('status') ?? ''
  const currentBrand = searchParams.get('brand') ?? ''

  function setFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/prehled?${params.toString()}`)
  }

  return (
    <div className="bg-white border-b px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">
        {/* Status filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {STATUS_OPTS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter('status', opt.value)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                currentStatus === opt.value
                  ? opt.color
                    ? opt.color
                    : 'bg-[#1a3c5e] text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="w-px h-5 bg-gray-200 hidden sm:block" />

        {/* Brand filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {BRAND_OPTS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter('brand', opt.value)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                currentBrand === opt.value
                  ? 'bg-[#1a3c5e] text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
