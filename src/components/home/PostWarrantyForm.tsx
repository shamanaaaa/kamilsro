'use client'

import { useState, useRef, useEffect, type FormEvent, type ChangeEvent } from 'react'
import type React from 'react'

// ─── Brand definitions ────────────────────────────────────────────────────────
const BRANDS = [
  {
    id: 'hansgrohe',
    label: 'hansgrohe',
    sub: 'Sprchy & batérie',
    card: 'bg-white border-gray-200',
    cardActive: 'bg-white border-[#c3002f] ring-2 ring-[#c3002f]/30',
    logo: (
      <span className="font-black tracking-tighter leading-none select-none">
        <span className="text-[#1a1a1a] text-2xl">hans</span>
        <span className="text-[#c3002f] text-2xl">grohe</span>
      </span>
    ),
  },
  {
    id: 'HANSA',
    label: 'HANSA',
    sub: 'Batérie & armatúry',
    card: 'bg-white border-gray-200',
    cardActive: 'bg-white border-[#003875] ring-2 ring-[#003875]/30',
    logo: (
      <span
        className="text-3xl font-black tracking-widest select-none"
        style={{ color: '#003875', fontFamily: 'Georgia, serif' }}
      >
        HANSA
      </span>
    ),
  },
  {
    id: 'GROHE',
    label: 'GROHE',
    sub: 'Batérie & sprchy',
    card: 'bg-white border-gray-200',
    cardActive: 'bg-white border-[#0e4fa3] ring-2 ring-[#0e4fa3]/30',
    logo: (
      <span
        className="text-3xl font-black tracking-widest select-none"
        style={{ color: '#0e4fa3' }}
      >
        GROHE
      </span>
    ),
  },
] as const

type BrandId = (typeof BRANDS)[number]['id']

// ─── Category definitions ─────────────────────────────────────────────────────
const CATEGORIES = [
  { id: 'baterie', label: 'Batérie', icon: '🚿', sub: 'umývadlo, vaňa, bidet' },
  { id: 'sprchovy-kut', label: 'Sprchový kút', icon: '🔲', sub: 'dvere, steny' },
  { id: 'sprcha', label: 'Sprcha / hlavica', icon: '💧', sub: 'ručná alebo stropná' },
  { id: 'termostat', label: 'Termostat', icon: '🌡️', sub: 'termostatická batéria' },
  { id: 'podomietkovy-system', label: 'Podomietkový systém', icon: '⚙️', sub: 'iBox / iFrame' },
  { id: 'ine', label: 'Iné', icon: '📦', sub: 'ostatné produkty' },
] as const

type CategoryId = (typeof CATEGORIES)[number]['id']

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB
const MAX_FILES = 8
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic']
const ALLOWED_EXT = '.jpg, .jpeg, .png, .webp, .gif, .heic'

// ─── Form state ───────────────────────────────────────────────────────────────
type FormFields = {
  brand: BrandId | ''
  productCategory: CategoryId | ''
  catalogNumber: string
  product: string
  installationDate: string
  defectDescription: string
  firstName: string
  lastName: string
  companyName: string
  street: string
  city: string
  postalCode: string
  country: string
  phone: string
  email: string
  consent: boolean
}

const INITIAL: FormFields = {
  brand: '',
  productCategory: '',
  catalogNumber: '',
  product: '',
  installationDate: '',
  defectDescription: '',
  firstName: '',
  lastName: '',
  companyName: '',
  street: '',
  city: '',
  postalCode: '',
  country: 'Slovenská republika',
  phone: '',
  email: '',
  consent: false,
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function PostWarrantyForm() {
  const [form, setForm] = useState<FormFields>(INITIAL)
  const [files, setFiles] = useState<File[]>([])
  const [fileUrls, setFileUrls] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [serverError, setServerError] = useState('')
  const [refCode, setRefCode] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileUrlsRef = useRef<string[]>([])

  // Keep ref in sync for cleanup
  useEffect(() => {
    fileUrlsRef.current = fileUrls
  }, [fileUrls])

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      fileUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  function set(field: keyof FormFields) {
    return (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const value =
        e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value
      setForm((prev) => ({ ...prev, [field]: value }))
    }
  }

  // ── Installation date helpers (stores as YYYY-MM) ────────────────────────
  const installYear = form.installationDate.slice(0, 4)
  const installMonth = form.installationDate.slice(5, 7)

  function setInstallYear(year: string) {
    setForm((prev) => {
      const month = prev.installationDate.slice(5, 7)
      return { ...prev, installationDate: year && month ? `${year}-${month}` : '' }
    })
  }

  function setInstallMonth(month: string) {
    setForm((prev) => {
      const year = prev.installationDate.slice(0, 4)
      return { ...prev, installationDate: year && month ? `${year}-${month}` : '' }
    })
  }

  const MONTHS = [
    ['01', 'Január'], ['02', 'Február'], ['03', 'Marec'], ['04', 'Apríl'],
    ['05', 'Máj'], ['06', 'Jún'], ['07', 'Júl'], ['08', 'August'],
    ['09', 'September'], ['10', 'Október'], ['11', 'November'], ['12', 'December'],
  ] as const

  const CURRENT_YEAR = new Date().getFullYear()
  const YEARS = Array.from({ length: CURRENT_YEAR - 1989 }, (_, i) => CURRENT_YEAR - i)

  function processFiles(selected: File[]) {
    setFileError('')
    if (selected.length === 0) return

    const combined = [...files, ...selected]
    if (combined.length > MAX_FILES) {
      setFileError(`Maximálny počet súborov je ${MAX_FILES}.`)
      return
    }

    for (const f of selected) {
      if (!ALLOWED_TYPES.includes(f.type)) {
        setFileError(`Súbor „${f.name}" má nepodporovaný formát. Povolené: ${ALLOWED_EXT}`)
        return
      }
      if (f.size > MAX_FILE_SIZE) {
        setFileError(`Súbor „${f.name}" prekračuje limit 10 MB.`)
        return
      }
    }

    const newUrls = selected.map((f) => URL.createObjectURL(f))
    const allUrls = [...fileUrlsRef.current, ...newUrls]
    fileUrlsRef.current = allUrls
    setFiles(combined)
    setFileUrls(allUrls)
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    processFiles(Array.from(e.target.files ?? []))
    e.target.value = '' // reset so same file can be re-added
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    processFiles(Array.from(e.dataTransfer.files))
  }

  function removeFile(index: number) {
    URL.revokeObjectURL(fileUrlsRef.current[index])
    const newUrls = fileUrlsRef.current.filter((_, i) => i !== index)
    fileUrlsRef.current = newUrls
    setFiles((prev) => prev.filter((_, i) => i !== index))
    setFileUrls(newUrls)
    setFileError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.consent || !form.brand || !form.productCategory) return

    setStatus('loading')
    setServerError('')

    const fd = new FormData()
    const { consent, ...textFields } = form
    for (const [key, val] of Object.entries(textFields)) {
      fd.append(key, val as string)
    }
    for (const file of files) {
      fd.append('photos', file)
    }

    try {
      const res = await fetch('/api/warranty-submit', { method: 'POST', body: fd })
      const json = await res.json().catch(() => ({}))

      if (res.ok) {
        // Revoke and clear object URLs
        fileUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
        fileUrlsRef.current = []
        setFileUrls([])
        setRefCode(json.requestId ? String(json.requestId).slice(-6).toUpperCase() : null)
        setStatus('success')
        setForm(INITIAL)
        setFiles([])
      } else {
        setServerError(json.error ?? 'Nastala chyba pri odosielaní.')
        setStatus('error')
      }
    } catch {
      setServerError('Nastala chyba pri odosielaní. Skontrolujte pripojenie a skúste znova.')
      setStatus('error')
    }
  }

  // ── Success screen ──────────────────────────────────────────────────────────
  if (status === 'success') {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-[#1a3c5e]">Žiadosť odoslaná!</h2>
        {refCode && (
          <div className="mt-5 bg-[#f4f8fb] border border-[#1a3c5e]/20 rounded-2xl px-8 py-5">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Číslo žiadosti</p>
            <p className="text-4xl font-bold text-[#1a3c5e] tracking-wider">#{refCode}</p>
            <p className="text-xs text-gray-400 mt-2">Uveďte toto číslo pri komunikácii s nami.</p>
          </div>
        )}
        <p className="text-gray-500 mt-5 max-w-md">
          Potvrdenie bolo odoslané na vašu e-mailovú adresu. Ozveme sa vám čo najskôr.
        </p>
        <button
          onClick={() => { setStatus('idle'); setRefCode(null) }}
          className="mt-8 text-[#2e6da4] font-medium hover:underline"
        >
          Odoslať ďalšiu žiadosť
        </button>
      </div>
    )
  }

  const canSubmit = form.consent && Boolean(form.brand) && Boolean(form.productCategory)

  // ── Form ────────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-12" noValidate>

      {/* ── 1. Výber značky ── */}
      <section>
        <SectionTitle step={1} title="Vyberte značku výrobcu" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
          {BRANDS.map((brand) => {
            const active = form.brand === brand.id
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, brand: brand.id }))}
                className={`relative flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 transition-all cursor-pointer ${
                  active ? brand.cardActive : `${brand.card} hover:border-gray-400 hover:shadow-md`
                }`}
              >
                {active && (
                  <span className="absolute top-3 right-3 w-6 h-6 bg-[#1a3c5e] rounded-full flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}
                <div className="h-10 flex items-center">{brand.logo}</div>
                <span className="text-xs text-gray-400 font-medium">{brand.sub}</span>
              </button>
            )
          })}
        </div>
        {!form.brand && (
          <p className="mt-2 text-xs text-gray-400">Kliknite na logo výrobcu pre výber značky.</p>
        )}
      </section>

      {/* ── 2. Kategória produktu ── */}
      <section>
        <SectionTitle step={2} title="Kategória produktu" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
          {CATEGORIES.map((cat) => {
            const active = form.productCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, productCategory: cat.id }))}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#1a3c5e] bg-[#1a3c5e]/5 ring-1 ring-[#1a3c5e]/20'
                    : 'border-gray-200 bg-white hover:border-gray-400 hover:shadow-sm'
                }`}
              >
                <span className="text-xl leading-none">{cat.icon}</span>
                <div>
                  <p className={`text-sm font-semibold leading-tight ${active ? 'text-[#1a3c5e]' : 'text-gray-800'}`}>
                    {cat.label}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{cat.sub}</p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* ── 3. Údaje o výrobku ── */}
      <section>
        <SectionTitle step={3} title="Údaje o výrobku" />
        <div className="grid md:grid-cols-2 gap-5 mt-5">
          <Field label="Katalógové číslo" htmlFor="catalogNumber">
            <input id="catalogNumber" type="text" value={form.catalogNumber} onChange={set('catalogNumber')} placeholder="napr. 26523000" className={inputCls} />
          </Field>
          <Field label="Názov výrobku" htmlFor="product">
            <input id="product" type="text" value={form.product} onChange={set('product')} placeholder="napr. Sprchová batéria Logis" className={inputCls} />
          </Field>
          <Field label="Dátum montáže (mesiac / rok)" htmlFor="installMonth">
            <div className="grid grid-cols-2 gap-2">
              <select
                id="installMonth"
                value={installMonth}
                onChange={(e) => setInstallMonth(e.target.value)}
                className={inputCls}
              >
                <option value="">Mesiac</option>
                {MONTHS.map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
              <select
                value={installYear}
                onChange={(e) => setInstallYear(e.target.value)}
                className={inputCls}
              >
                <option value="">Rok</option>
                {YEARS.map((y) => (
                  <option key={y} value={String(y)}>{y}</option>
                ))}
              </select>
            </div>
          </Field>
        </div>
        <div className="mt-5">
          <Field label="Popis závady" htmlFor="defectDescription" required>
            <textarea
              id="defectDescription"
              required
              rows={4}
              value={form.defectDescription}
              onChange={set('defectDescription')}
              placeholder="Opíšte závadu čo najpresnejšie — kedy nastala, ako sa prejavuje..."
              className={`${inputCls} resize-none`}
            />
          </Field>
        </div>
      </section>

      {/* ── 4. Kontaktné údaje ── */}
      <section>
        <SectionTitle step={4} title="Kontaktné údaje" />
        <div className="grid md:grid-cols-2 gap-5 mt-5">
          <Field label="Meno" htmlFor="firstName" required>
            <input id="firstName" type="text" required value={form.firstName} onChange={set('firstName')} placeholder="Vaše meno" className={inputCls} />
          </Field>
          <Field label="Priezvisko" htmlFor="lastName" required>
            <input id="lastName" type="text" required value={form.lastName} onChange={set('lastName')} placeholder="Vaše priezvisko" className={inputCls} />
          </Field>
          <Field label="Názov firmy" htmlFor="companyName">
            <input id="companyName" type="text" value={form.companyName} onChange={set('companyName')} placeholder="Voliteľné" className={inputCls} />
          </Field>
          <Field label="Ulica a číslo domu" htmlFor="street" required>
            <input id="street" type="text" required value={form.street} onChange={set('street')} placeholder="napr. Hlavná 12" className={inputCls} />
          </Field>
          <Field label="Mesto" htmlFor="city" required>
            <input id="city" type="text" required value={form.city} onChange={set('city')} placeholder="napr. Bratislava" className={inputCls} />
          </Field>
          <Field label="PSČ" htmlFor="postalCode" required>
            <input id="postalCode" type="text" required value={form.postalCode} onChange={set('postalCode')} placeholder="napr. 94106" className={inputCls} />
          </Field>
          <Field label="Štát" htmlFor="country" required>
            <select id="country" required value={form.country} onChange={set('country')} className={inputCls}>
              <option value="Slovenská republika">Slovenská republika</option>
              <option value="Česká republika">Česká republika</option>
              <option value="Maďarsko">Maďarsko</option>
              <option value="Rakúsko">Rakúsko</option>
              <option value="Nemecko">Nemecko</option>
              <option value="Iné">Iné</option>
            </select>
          </Field>
          <Field label="Telefónne číslo" htmlFor="phone" required>
            <input id="phone" type="tel" required value={form.phone} onChange={set('phone')} placeholder="+421 903 317 172" className={inputCls} />
          </Field>
          <Field label="E-mail" htmlFor="email" required>
            <input id="email" type="email" required value={form.email} onChange={set('email')} placeholder="vas@email.sk" className={inputCls} />
          </Field>
        </div>
      </section>

      {/* ── 5. Foto dokumentácia ── */}
      <section>
        <SectionTitle step={5} title="Foto dokumentácia" />
        <div className="mt-5">
          {/* Drop zone */}
          <div
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-[#2e6da4] bg-[#2e6da4]/5'
                : 'border-gray-300 bg-gray-50 hover:border-[#2e6da4]'
            }`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragging(false) }}
            onDrop={handleDrop}
          >
            <svg className={`w-10 h-10 mx-auto mb-3 transition-colors ${isDragging ? 'text-[#2e6da4]' : 'text-gray-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm font-medium text-gray-600">
              {isDragging ? 'Pustite súbory sem' : 'Presuňte fotografie sem alebo kliknite pre výber'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {ALLOWED_EXT} · max 10 MB / súbor · max {MAX_FILES} súborov
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ALLOWED_TYPES.join(',')}
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* File error */}
          {fileError && (
            <p className="mt-2 text-sm text-red-500 flex items-center gap-1.5">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              {fileError}
            </p>
          )}

          {/* Selected files list with thumbnails */}
          {files.length > 0 && (
            <ul className="mt-4 space-y-2">
              {files.map((file, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between gap-3 bg-white border border-gray-100 rounded-xl px-4 py-2.5 shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {fileUrls[i] ? (
                      <img
                        src={fileUrls[i]}
                        alt={file.name}
                        className="w-12 h-12 object-cover rounded-lg flex-shrink-0 border border-gray-200"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex-shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{file.name}</p>
                      <p className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors p-1 rounded-lg hover:bg-red-50"
                    aria-label="Odstrániť súbor"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {files.length > 0 && files.length < MAX_FILES && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 text-xs text-[#2e6da4] hover:underline font-medium"
            >
              + Pridať ďalšie fotografie ({MAX_FILES - files.length} zostáva)
            </button>
          )}
        </div>
      </section>

      {/* ── Súhlas + Odoslať ── */}
      <div className="space-y-5 pt-2 border-t border-gray-100">
        <label className="flex items-start gap-3 cursor-pointer mt-6">
          <input
            type="checkbox"
            required
            checked={form.consent}
            onChange={set('consent')}
            className="mt-0.5 w-4 h-4 accent-[#1a3c5e] flex-shrink-0"
          />
          <span className="text-sm text-gray-600 leading-relaxed">
            <span className="text-red-500 mr-1">*</span>
            Súhlasím s tým, aby boli moje údaje spracované a uložené spoločnosťou Kamil Pivník —
            Moja Kúpeľňa v súlade so zákonom o ochrane osobných údajov, za účelom vybavenia tejto
            žiadosti o servis.
          </span>
        </label>

        {(!form.brand || !form.productCategory) && (
          <p className="text-amber-600 text-sm flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            {!form.brand ? 'Vyberte značku výrobcu (krok 1).' : 'Vyberte kategóriu produktu (krok 2).'}
          </p>
        )}

        {status === 'error' && serverError && (
          <p className="text-red-500 text-sm flex items-start gap-2">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={status === 'loading' || !canSubmit}
          className="inline-flex items-center justify-center gap-2 bg-[#1a3c5e] text-white font-semibold px-10 py-4 rounded-xl hover:bg-[#2e6da4] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'loading' ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              {files.length > 0 ? `Nahrávam ${files.length} foto…` : 'Odosiela sa…'}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              Odoslať žiadosť{files.length > 0 ? ` + ${files.length} foto` : ''}
            </>
          )}
        </button>

        <p className="text-xs text-gray-400">
          Polia označené <span className="text-red-500">*</span> sú povinné. Kroky 1 a 2 sú tiež povinné.
        </p>
      </div>
    </form>
  )
}

// ─── Shared sub-components ────────────────────────────────────────────────────

const inputCls =
  'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2e6da4]/30 focus:border-[#2e6da4] transition'

function SectionTitle({ step, title }: { step: number; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-7 h-7 rounded-full bg-[#1a3c5e] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
        {step}
      </span>
      <h2 className="text-base font-bold text-[#1a3c5e]">{title}</h2>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  )
}

function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1.5">
        {required && <span className="text-red-500 mr-1">*</span>}
        {label}:
      </label>
      {children}
    </div>
  )
}
