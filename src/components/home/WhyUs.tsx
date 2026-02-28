const PILLARS = [
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: 'Dlhá záruka',
    text: 'Až 5 rokov na vybrané batérie HANSA — vrátane servisného výjazdu.',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
      </svg>
    ),
    title: 'Flexibilná doprava',
    text: 'Osobný odber, Slovenská pošta, Packeta alebo kuriér — podľa vašich preferencií.',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
    title: 'Jednoduché platby',
    text: 'Hotovosť alebo faktúra. Pre firmy a podnikateľov možný odpočet DPH.',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    title: 'Priamy kontakt',
    text: 'Nekomunikujete s call centrom. Vždy priamo s Kamilom — odborníkom s 15 rokmi praxe.',
  },
]

export default function WhyUs() {
  return (
    <section id="preco-my" className="py-24 bg-[#1a3c5e]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-[#c8a96e] text-sm font-semibold uppercase tracking-widest">
            Prečo my
          </span>
          <h2 className="mt-3 text-4xl font-bold text-white">
            Prečo si zákazníci vyberajú Moja Kúpeľňa
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((p) => (
            <div
              key={p.title}
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-7 border border-white/10 hover:bg-white/15 transition-colors"
            >
              <div className="w-14 h-14 bg-[#c8a96e]/20 rounded-xl flex items-center justify-center text-[#c8a96e] mb-5">
                {p.icon}
              </div>
              <h3 className="text-white font-bold text-lg">{p.title}</h3>
              <p className="mt-3 text-white/70 text-sm leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
