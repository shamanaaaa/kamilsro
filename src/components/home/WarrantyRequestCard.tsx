'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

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

function formatInstallDate(val?: string): string {
  if (!val) return ''
  // Convert YYYY-MM (from <input type="month">) to Slovak month + year
  if (/^\d{4}-\d{2}$/.test(val)) {
    const [year, month] = val.split('-')
    return new Date(Number(year), Number(month) - 1).toLocaleDateString('sk-SK', {
      month: 'long',
      year: 'numeric',
    })
  }
  return val // legacy free-text fallback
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
  notes?: string
  photos?: Photo[]
  createdAt: string
}

export default function WarrantyRequestCard({ request }: { request: Request }) {
  const [status, setStatus] = useState(request.status ?? 'new')
  const [updating, setUpdating] = useState(false)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [notesValue, setNotesValue] = useState(request.notes ?? '')
  const [notesDirty, setNotesDirty] = useState(false)
  const [notesSaving, setNotesSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleted, setDeleted] = useState(false)
  const router = useRouter()

  const brand = BRAND_STYLE[request.brand] ?? { bg: '#555', label: request.brand }
  const statusCfg = STATUS[status] ?? STATUS.new

  const date = new Date(request.createdAt).toLocaleDateString('sk-SK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  async function patch(data: Record<string, unknown>) {
    const res = await fetch(`/api/warranty-requests/${request.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    })
    if (res.status === 401) {
      router.push('/prihlasenie')
      return false
    }
    return res.ok
  }

  async function updateStatus(val: string) {
    if (updating || val === status) return
    setUpdating(true)
    try {
      if (await patch({ status: val })) setStatus(val)
    } finally {
      setUpdating(false)
    }
  }

  async function saveNotes() {
    if (notesSaving) return
    setNotesSaving(true)
    try {
      if (await patch({ notes: notesValue })) setNotesDirty(false)
    } finally {
      setNotesSaving(false)
    }
  }

  async function deleteRequest() {
    if (deleting) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/warranty-requests/${request.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.status === 401) { router.push('/prihlasenie'); return }
      if (res.ok) { setDeleted(true); router.refresh() }
    } finally {
      setDeleting(false)
    }
  }

  if (deleted) return null

  const photos = request.photos ?? []
  const isLong = request.defectDescription.length > 150
  const refCode = String(request.id).slice(-6).toUpperCase()

  return (
    <>
      <article className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
        {/* Brand header */}
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ backgroundColor: brand.bg }}
        >
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-base tracking-wide">{brand.label}</span>
            <span className="text-white/50 text-xs font-mono">#{refCode}</span>
          </div>
          <div className="flex items-center gap-2">
            <time className="text-white/70 text-xs">{date}</time>
            <button
              onClick={() => setConfirmDelete(true)}
              title="Vymazať žiadosť"
              className="text-white/40 hover:text-white/90 transition-colors p-1 rounded"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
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
                Montáž: <span className="text-gray-800">{formatInstallDate(request.installationDate)}</span>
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

        {/* Internal notes */}
        <div className="px-5 pt-3 pb-3 border-t border-gray-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1.5">
            Interné poznámky
          </p>
          <textarea
            value={notesValue}
            onChange={(e) => { setNotesValue(e.target.value); setNotesDirty(true) }}
            placeholder="Napíšte poznámku (zákazník ju nevidí)…"
            rows={3}
            className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-[#1a3c5e]/20 focus:border-[#1a3c5e] transition placeholder:text-gray-300"
          />
          {notesDirty && (
            <div className="flex gap-2 mt-1.5">
              <button
                onClick={saveNotes}
                disabled={notesSaving}
                className="text-xs font-semibold text-white bg-[#1a3c5e] px-3 py-1.5 rounded-lg hover:bg-[#2e6da4] transition-colors disabled:opacity-50"
              >
                {notesSaving ? 'Ukladám…' : 'Uložiť'}
              </button>
              <button
                onClick={() => { setNotesValue(request.notes ?? ''); setNotesDirty(false) }}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Zrušiť
              </button>
            </div>
          )}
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

        {/* Delete confirmation strip */}
        {confirmDelete && (
          <div className="px-5 pb-4 pt-3 border-t border-red-100 bg-red-50">
            <p className="text-sm font-medium text-red-700 mb-2">Naozaj vymazať túto žiadosť?</p>
            <div className="flex gap-2">
              <button
                onClick={deleteRequest}
                disabled={deleting}
                className="flex-1 text-xs font-semibold text-white bg-red-600 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {deleting ? 'Vymazávam…' : 'Áno, vymazať'}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 text-xs font-semibold text-gray-600 bg-gray-100 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Zrušiť
              </button>
            </div>
          </div>
        )}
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
