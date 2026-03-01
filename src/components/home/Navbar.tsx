'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const isHome = pathname === '/'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // On inner pages the navbar is always solid
  const solid = scrolled || !isHome

  const navLinks = [
    { href: isHome ? '#o-nas' : '/#o-nas', label: 'O nás' },
    { href: isHome ? '#produkty' : '/#produkty', label: 'Produkty' },
    { href: isHome ? '#preco-my' : '/#preco-my', label: 'Prečo my' },
    { href: isHome ? '#kontakt' : '/#kontakt', label: 'Kontakt' },
    { href: '/servis', label: 'Servis', highlight: true },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        solid ? 'bg-white shadow-md py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span
            className={`text-xl font-bold tracking-tight transition-colors ${
              solid ? 'text-[#1a3c5e]' : 'text-white'
            }`}
          >
            Moja <span className="text-[#c8a96e]">Kúpeľňa</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) =>
            link.highlight ? (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-colors px-3 py-1 rounded-full border ${
                  pathname === '/servis'
                    ? 'bg-[#1a3c5e] text-white border-[#1a3c5e]'
                    : solid
                      ? 'border-[#1a3c5e] text-[#1a3c5e] hover:bg-[#1a3c5e] hover:text-white'
                      : 'border-white/70 text-white hover:bg-white/10'
                }`}
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-[#c8a96e] ${
                  solid ? 'text-[#1a3c5e]' : 'text-white'
                }`}
              >
                {link.label}
              </a>
            ),
          )}
          <Link
            href="/prihlasenie"
            title="Servisný portál"
            className={`text-sm transition-colors flex items-center gap-1.5 ${
              solid ? 'text-[#1a3c5e]/50 hover:text-[#1a3c5e]' : 'text-white/50 hover:text-white'
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4"
            >
              <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
            </svg>
            Portál
          </Link>
          <a
            href="tel:+421903317172"
            className="bg-[#c8a96e] text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-[#b8914e] transition-colors"
          >
            0903 317 172
          </a>
        </nav>

        <button
          className={`md:hidden flex flex-col gap-1.5 ${solid ? 'text-[#1a3c5e]' : 'text-white'}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span className={`block w-6 h-0.5 bg-current transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-6 h-0.5 bg-current transition-all ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-6 h-0.5 bg-current transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white shadow-lg px-6 pb-6 pt-2">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block py-3 font-medium border-b border-gray-100 hover:text-[#c8a96e] ${
                link.highlight ? 'text-[#1a3c5e] font-semibold' : 'text-[#1a3c5e]'
              }`}
            >
              {link.label}
            </a>
          ))}
          <Link
            href="/prihlasenie"
            onClick={() => setMenuOpen(false)}
            className="block py-3 font-medium border-b border-gray-100 text-[#1a3c5e]/50 hover:text-[#1a3c5e]"
          >
            Servisný portál
          </Link>
          <a
            href="tel:+421903317172"
            className="block mt-4 text-center bg-[#c8a96e] text-white font-semibold px-5 py-3 rounded-full hover:bg-[#b8914e] transition-colors"
          >
            0903 317 172
          </a>
        </div>
      )}
    </header>
  )
}
