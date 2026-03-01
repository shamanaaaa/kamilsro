export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[#0f2540] text-white py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid sm:grid-cols-3 gap-10 mb-10">
          <div>
            <p className="text-xl font-bold">
              Moja <span className="text-[#c8a96e]">Kúpeľňa</span>
            </p>
            <p className="mt-3 text-white/60 text-sm leading-relaxed">
              Prémiové kúpeľňové vybavenie. Osobný prístup od špecialistu s 15 rokmi skúseností.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-white/50 mb-4">
              Navigácia
            </p>
            <ul className="space-y-2 text-sm text-white/70">
              {[
                { href: '/#o-nas', label: 'O nás' },
                { href: '/#produkty', label: 'Produkty' },
                { href: '/#preco-my', label: 'Prečo my' },
                { href: '/#kontakt', label: 'Kontakt' },
                { href: '/servis', label: 'Pozáručný servis' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className="hover:text-[#c8a96e] transition-colors">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-white/50 mb-4">
              Kontakt
            </p>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <a href="tel:+421903317172" className="hover:text-[#c8a96e] transition-colors">
                  0903 317 172
                </a>
              </li>
              <li>
                <a
                  href="mailto:kamil.pivnik@gmail.com"
                  className="hover:text-[#c8a96e] transition-colors"
                >
                  kamil.pivnik@gmail.com
                </a>
              </li>
              <li className="text-white/50">Komjatice, Slovakia</li>
              <li className="text-white/50">IČO: 37611461</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-white/40 text-xs">
            © {currentYear} Kamil Pivník — Moja Kúpeľňa. Všetky práva vyhradené.
          </p>
          <p className="text-white/40 text-xs">
            Ceny sú uvedené s DPH. Možný odpočet DPH pre podnikateľov.
          </p>
        </div>
      </div>
    </footer>
  )
}
