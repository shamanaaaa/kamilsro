'use client'

import { useState, type FormEvent } from 'react'
import type React from 'react'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setStatus('loading')

    try {
      const res = await fetch('/api/contact-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setStatus('success')
        setForm({ name: '', email: '', message: '' })
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="kontakt" className="py-24 bg-[#f4f8fb]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <span className="text-[#c8a96e] text-sm font-semibold uppercase tracking-widest">
              Kontakt
            </span>
            <h2 className="mt-3 text-4xl font-bold text-[#1a3c5e] leading-tight">
              Kontaktujte nás
            </h2>
            <p className="mt-5 text-gray-600 text-lg leading-relaxed">
              Máte otázku k produktu, chcete cenovú ponuku alebo si objednať tovar? Napíšte alebo
              zavolajte — odpoviem čo najskôr.
            </p>

            <div className="mt-10 space-y-5">
              <ContactItem
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                }
                label="Telefón"
                value="0903 317 172"
                href="tel:+421903317172"
              />
              <ContactItem
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                }
                label="Email"
                value="kamil.pivnik@gmail.com"
                href="mailto:kamil.pivnik@gmail.com"
              />
              <ContactItem
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                }
                label="Adresa"
                value="Nám. Andreja Cabana 371/27, 94106 Komjatice"
              />
            </div>

            <div className="mt-8 p-5 bg-white rounded-xl border border-gray-100 shadow-sm">
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">
                Fakturačné údaje
              </p>
              <p className="text-gray-700 font-semibold">Kamil Pivník — Moja Kúpeľňa</p>
              <p className="text-gray-500 text-sm mt-1">IČO: 37611461</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            {status === 'success' ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-[#1a3c5e]">Správa odoslaná!</h3>
                <p className="text-gray-500 mt-2">Ozvem sa vám čo najskôr.</p>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-6 text-[#2e6da4] font-medium hover:underline"
                >
                  Odoslať ďalšiu správu
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h3 className="text-xl font-bold text-[#1a3c5e] mb-6">Napíšte nám</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Meno *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Vaše meno"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2e6da4]/30 focus:border-[#2e6da4] transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="vas@email.sk"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2e6da4]/30 focus:border-[#2e6da4] transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Správa *</label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Váš dotaz alebo objednávka..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2e6da4]/30 focus:border-[#2e6da4] transition resize-none"
                  />
                </div>

                {status === 'error' && (
                  <p className="text-red-500 text-sm">
                    Nastala chyba. Skúste znova alebo nás kontaktujte telefonicky.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full bg-[#1a3c5e] text-white font-semibold py-4 rounded-xl hover:bg-[#2e6da4] transition-colors disabled:opacity-60"
                >
                  {status === 'loading' ? 'Odosiela sa...' : 'Odoslať správu'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function ContactItem({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode
  label: string
  value: string
  href?: string
}) {
  const content = (
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 bg-[#1a3c5e]/10 rounded-xl flex items-center justify-center text-[#1a3c5e] flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-gray-800 font-semibold mt-0.5">{value}</p>
      </div>
    </div>
  )

  if (href)
    return (
      <a href={href} className="hover:opacity-75 transition-opacity block">
        {content}
      </a>
    )
  return <div>{content}</div>
}
