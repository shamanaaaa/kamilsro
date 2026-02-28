import Image from 'next/image'

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <Image
        src="/images/titulna-fotka.jpg"
        alt="Moderná kúpeľňa"
        fill
        priority
        className="object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#1a3c5e]/85 via-[#1a3c5e]/60 to-transparent" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-32 w-full">
        <div className="max-w-xl">
          <span className="inline-block text-[#c8a96e] text-sm font-semibold uppercase tracking-widest mb-4">
            hansgrohe & HANSA specialist
          </span>

          <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
            Vaša kúpeľňa.{' '}
            <span className="text-[#c8a96e]">Váš štýl.</span>
          </h1>

          <p className="text-lg text-white/85 leading-relaxed mb-10">
            Prémiové kúpeľňové vybavenie s odborným poradenstvom.
            Priamo od špecialistu s 15 rokmi skúseností.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="#produkty"
              className="inline-flex items-center justify-center gap-2 bg-[#c8a96e] text-white font-semibold px-8 py-4 rounded-full hover:bg-[#b8914e] transition-all hover:shadow-lg hover:-translate-y-0.5 text-base"
            >
              Prezrieť ponuku
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
            <a
              href="#kontakt"
              className="inline-flex items-center justify-center border-2 border-white/70 text-white font-semibold px-8 py-4 rounded-full hover:bg-white/10 transition-all text-base"
            >
              Kontaktovať nás
            </a>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/60 animate-bounce">
        <span className="text-xs uppercase tracking-widest">Scroll</span>
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </section>
  )
}
