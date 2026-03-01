'use client'

import { useState } from 'react'

const BRAND_STYLE: Record<string, { bg: string; label: string }> = {
  hansgrohe: { bg: '#c3002f', label: 'hansgrohe' },
  HANSA: { bg: '#003875', label: 'HANSA' },
  GROHE: { bg: '#0e4fa3', label: 'GROHE' },
}

const CATEGORY_LABEL: Record<string, string> = {
  baterie: 'Batérie',
  'sprchovy-kut': 'Sprchový kút / dvere',
  sprcha: 'Sprcha / ručná hlavica',
  termostat: 'Termostat',
  'podomietkovy-system': 'Podomietkový systém',
  ine: 'Iné',
}

const STATUS: Record<string, { label: string; textColor: string; bg: string }> = {
  new: { label: 'Nová', textColor: 'text-amber-700', bg: 'bg-amber-100' },
  'in-progress': { label: 'V riešení', textColor: 'text-blue-700', bg: 'bg-blue-100' },
  resolved: { label: 'Vybavená', textColor: 'text-green-700', bg: 'bg-green-100' },
}

interface Photo {
  url: string
  filename?: string
}

interface Request {
  id: string
  brand: string
  productCategory: string
  status?: string
  firstName: string
  lastName: string
  companyName?: string
  street: string
  city: string
  postalCode: string
  phone: string
  email: string
  defectDescription: string
  catalogNumber?: string
  product?: string
  installationDate?: string
  photos?: Photo[]
  createdAt: string
}

export default function WarrantyRequestCard({ request }: { request: Request }) {
  const [status, setStatus] = useState(request.status ?? 'new')
  const [updating, setUpdating] = useState(false)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)

  const brand = BRAND_STYLE[request.brand] ?? { bg: '#555', label: request.brand }
  const statusCfg = STATUS[status] ?? STATUS.new

  const date = new Date(request.createdAt).toLocaleDateString('sk-SK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  async function updateStatus(val: string) {
    if (updating || val === status) return
    setUpdating(true)
    try {
      const res = await fetch(`/api/warranty-requests/${request.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: val }),
      })
      if (res.ok) setStatus(val)
    } finally {
      setUpdating(false)
    }
  }

  const photos = request.photos ?? []
  const isLong = request.defectDescription.length > 150

  return (
    <>
      <article className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
        {/* Brand header */}
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ backgroundColor: brand.bg }}
        >
          <span className="text-white font-bold text-base tracking-wide">{brand.label}</span>
          <time className="text-white/70 text-xs">{date}</time>
        </div>

        {/* Status + category */}
        <div className="flex items-center gap-2 px-5 pt-3 flex-wrap">
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusCfg.bg} ${statusCfg.textColor}`}
          >
            {statusCfg.label}
          </span>
          <span className="text-xs text-gray-400">
            {CATEGORY_LABEL[request.productCategory] ?? request.productCategory}
          </span>
        </div>

        {/* Name */}
        <div className="px-5 pt-2">
          <p className="font-semibold text-gray-900">
            {request.firstName} {request.lastName}
          </p>
          {request.companyName && (
            <p className="text-sm text-gray-500 mt-0.5">{request.companyName}</p>
          )}
        </div>

        {/* Product details */}
        {(request.product || request.catalogNumber || request.installationDate) && (
          <div className="px-5 pt-2 text-sm text-gray-600 space-y-0.5">
            {request.product && (
              <p>
                Výrobok: <span className="text-gray-800">{request.product}</span>
              </p>
            )}
            {request.catalogNumber && (
              <p>
                Kat. č.: <span className="text-gray-800">{request.catalogNumber}</span>
              </p>
            )}
            {request.installationDate && (
              <p>
                Montáž: <span className="text-gray-800">{request.installationDate}</span>
              </p>
            )}
          </div>
        )}

        {/* Defect description */}
        <div className="px-5 pt-2">
          <p
            className={`text-sm text-gray-700 ${expanded ? 'whitespace-pre-wrap' : 'line-clamp-3'}`}
          >
            {request.defectDescription}
          </p>
          {isLong && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-[#1a3c5e] hover:underline mt-0.5"
            >
              {expanded ? 'Zobraziť menej' : 'Zobraziť viac'}
            </button>
          )}
        </div>

        {/* Photos */}
        {photos.length > 0 && (
          <div className="px-5 pt-3">
            <p className="text-xs text-gray-400 mb-1.5">Fotografie ({photos.length})</p>
            <div className="flex flex-wrap gap-1.5">
              {photos.map((photo, i) => (
                <button
                  key={i}
                  onClick={() => setLightbox(photo.url)}
                  className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200 hover:opacity-80 transition-opacity bg-gray-100 flex-shrink-0"
                >
                  <img
                    src={photo.url}
                    alt={photo.filename ?? `Foto ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Contact */}
        <div className="px-5 pt-3 pb-3 mt-auto border-t border-gray-50 text-sm text-gray-600 space-y-0.5">
          <p className="text-gray-500">
            {request.street}, {request.postalCode} {request.city}
          </p>
          <p className="flex flex-wrap gap-x-3">
            <a href={`tel:${request.phone}`} className="hover:text-[#1a3c5e] font-medium">
              {request.phone}
            </a>
            <a href={`mailto:${request.email}`} className="hover:text-[#1a3c5e] break-all">
              {request.email}
            </a>
          </p>
        </div>

        {/* Status switcher */}
        <div className="px-5 pb-4 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-2">Zmeniť stav:</p>
          <div className="flex gap-1.5">
            {Object.entries(STATUS).map(([val, cfg]) => (
              <button
                key={val}
                onClick={() => updateStatus(val)}
                disabled={updating || val === status}
                className={`flex-1 text-xs py-1.5 rounded-lg font-semibold transition-colors ${
                  val === status
                    ? `${cfg.bg} ${cfg.textColor} cursor-default`
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>
      </article>

      {/* Photo lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setLightbox(null)}
        >
          <img
            src={lightbox}
            alt="Fotografia závady"
            className="max-w-full max-h-[90vh] rounded-xl shadow-2xl cursor-default"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute top-5 right-6 text-white text-4xl font-light leading-none hover:opacity-70"
            onClick={() => setLightbox(null)}
          >
            ×
          </button>
        </div>
      )}
    </>
  )
}
