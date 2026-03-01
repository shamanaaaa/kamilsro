import type { Metadata } from 'next'
import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import PostWarrantyForm from '@/components/home/PostWarrantyForm'

export const metadata: Metadata = {
  title: 'Žiadosť o pozáručný servis | Moja Kúpeľňa',
  description:
    'Podajte žiadosť o pozáručný servis produktov hansgrohe a HANSA. Vyplňte formulár a Kamil Pivník sa vám ozve čo najskôr.',
}

export default function ServisPage() {
  return (
    <>
      <Navbar />

      {/* Page header */}
      <div className="bg-[#1a3c5e] pt-32 pb-14">
        <div className="max-w-4xl mx-auto px-6">
          <span className="text-[#c8a96e] text-sm font-semibold uppercase tracking-widest">
            Moja Kúpeľňa
          </span>
          <h1 className="mt-3 text-4xl font-bold text-white leading-tight">
            Žiadosť o pozáručný servis
          </h1>
          <p className="mt-4 text-white/70 text-lg max-w-xl">
            Vyplňte formulár nižšie. Venujte pozornosť povinným poliam označeným{' '}
            <span className="text-red-400">*</span>. Ozveme sa vám čo najskôr.
          </p>
        </div>
      </div>

      {/* Info banner */}
      <div className="bg-[#c8a96e]/15 border-b border-[#c8a96e]/30">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <p className="text-sm text-[#1a3c5e] leading-relaxed">
            <strong>Upozornenie:</strong> Tento formulár slúži na žiadosť o{' '}
            <strong>pozáručný servis</strong> produktov hansgrohe a HANSA. Na záručné reklamácie
            prosím kontaktujte nás priamo na{' '}
            <a href="mailto:kamil.pivnik@gmail.com" className="underline font-semibold">
              kamil.pivnik@gmail.com
            </a>{' '}
            alebo{' '}
            <a href="tel:+421903317172" className="underline font-semibold">
              0903 317 172
            </a>
            .
          </p>
        </div>
      </div>

      {/* Form */}
      <main className="py-16 bg-[#f4f8fb]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
            <PostWarrantyForm />
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}
