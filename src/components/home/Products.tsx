import DogShowerSection from './DogShowerSection'

const OTHER_PRODUCTS = [
  {
    id: 'hansa-baterie',
    brand: 'HANSA',
    name: 'Kúpeľňové batérie',
    warranty: '5-ročná záruka',
    description:
      'Nemecká kvalita s 5-ročnou zárukou funkčnosti. Prvé 2 roky plná záruka (náhradné diely + servisný výjazd), ďalšie 3 roky náhradné diely zdarma.',
    features: ['Overená európska značka', 'Dlhá životnosť', 'Priama dodávka'],
    badge: 'Best seller',
    badgeColor: 'bg-[#1a3c5e]',
  },
  {
    id: 'hansgrohe-iframe',
    brand: 'hansgrohe',
    name: 'iFrame / iBox Universal',
    warranty: '2-ročná záruka',
    description:
      'Vstavaný podomietkový systém univerzálneho rozhrania. Výpredajové ceny zo skladových zásob. Možný odpočet DPH.',
    features: ['Pre nové aj rekonštruované kúpeľne', 'Univerzálna kompatibilita', 'Možný odpočet DPH'],
    badge: 'Výpredaj',
    badgeColor: 'bg-red-500',
  },
]

export default function Products() {
  return (
    <section id="produkty" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-[#c8a96e] text-sm font-semibold uppercase tracking-widest">
            Produkty
          </span>
          <h2 className="mt-3 text-4xl font-bold text-[#1a3c5e]">Čo ponúkame</h2>
          <p className="mt-4 text-gray-500 max-w-xl mx-auto">
            Prémiové kúpeľňové vybavenie od najlepších európskych výrobcov — s poradenstvom a
            doručením po celom Slovensku.
          </p>
        </div>

        <DogShowerSection />

        <div className="mt-8 grid md:grid-cols-2 gap-6">
          {OTHER_PRODUCTS.map((p) => (
            <div
              key={p.id}
              className="relative border border-gray-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow bg-[#f4f8fb]"
            >
              <span
                className={`absolute top-5 right-5 text-white text-xs font-bold px-3 py-1 rounded-full ${p.badgeColor}`}
              >
                {p.badge}
              </span>

              <span className="text-[#c8a96e] text-xs font-bold uppercase tracking-widest">
                {p.brand}
              </span>
              <h3 className="mt-2 text-xl font-bold text-[#1a3c5e]">{p.name}</h3>
              <p className="text-xs text-[#2e6da4] font-medium mt-1">✔ {p.warranty}</p>

              <p className="mt-4 text-gray-600 leading-relaxed text-sm">{p.description}</p>

              <ul className="mt-5 space-y-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <svg
                      className="w-4 h-4 text-[#c8a96e] flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href="#kontakt"
                className="mt-6 inline-flex items-center gap-1.5 text-[#2e6da4] font-semibold hover:text-[#1a3c5e] text-sm transition-colors"
              >
                Pýtať sa na cenu
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
