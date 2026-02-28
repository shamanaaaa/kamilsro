import Image from 'next/image'

const stats = [
  { value: '15+', label: 'rokov skúseností', sub: 'Na trhu od roku 2010' },
  { value: '2', label: 'prémiové značky', sub: 'hansgrohe & HANSA' },
  { value: '100%', label: 'osobný prístup', sub: 'Poradíme, doručíme, pomôžeme' },
]

export default function About() {
  return (
    <section id="o-nas" className="py-24 bg-[#f4f8fb]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-[#c8a96e] text-sm font-semibold uppercase tracking-widest">
              O nás
            </span>
            <h2 className="mt-3 text-4xl font-bold text-[#1a3c5e] leading-tight">Kto sme</h2>

            <p className="mt-6 text-gray-600 leading-relaxed text-lg">
              Moja Kúpeľňa je slovenský špecialista na prémiové kúpeľňové vybavenie. Od roku{' '}
              <strong className="text-[#1a3c5e]">2010</strong> pomáhame zákazníkom vybrať správne
              produkty — batérie, sprchy a doplnky od overených európskych výrobcov ako{' '}
              <strong className="text-[#1a3c5e]">hansgrohe</strong> a{' '}
              <strong className="text-[#1a3c5e]">HANSA</strong>.
            </p>

            <p className="mt-4 text-gray-600 leading-relaxed text-lg">
              Každá kúpeľňa je iná. Preto staviame na osobnom prístupe: poradíme, zaistíme dodávku a
              v prípade potreby pomôžeme aj s realizáciou interiéru. Nie sme anonymný e-shop —{' '}
              <strong className="text-[#1a3c5e]">sme človek, na ktorého sa dá zavolať.</strong>
            </p>

            <a
              href="tel:+421903317172"
              className="inline-flex items-center gap-2 mt-8 text-[#2e6da4] font-semibold hover:text-[#1a3c5e] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              0903 317 172
            </a>
          </div>

          <div className="flex flex-col gap-8">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="/images/kamilsface.jpg"
                alt="Kamil Pivník — Moja Kúpeľňa"
                fill
                className="object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#1a3c5e]/80 to-transparent p-6">
                <p className="text-white font-semibold text-lg">Kamil Pivník</p>
                <p className="text-white/80 text-sm">Zakladateľ — Moja Kúpeľňa</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {stats.map((s) => (
                <div key={s.value} className="bg-white rounded-xl p-5 shadow-sm text-center">
                  <div className="text-3xl font-bold text-[#c8a96e]">{s.value}</div>
                  <div className="text-[#1a3c5e] font-semibold text-sm mt-1">{s.label}</div>
                  <div className="text-gray-500 text-xs mt-1">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
