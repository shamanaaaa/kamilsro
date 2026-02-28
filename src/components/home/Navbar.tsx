'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { href: '#o-nas', label: 'O nás' },
    { href: '#produkty', label: 'Produkty' },
    { href: '#preco-my', label: 'Prečo my' },
    { href: '#kontakt', label: 'Kontakt' },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-md py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span
            className={`text-xl font-bold tracking-tight transition-colors ${
              scrolled ? 'text-[#1a3c5e]' : 'text-white'
            }`}
          >
            Moja <span className="text-[#c8a96e]">Kúpeľňa</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-[#c8a96e] ${
                scrolled ? 'text-[#1a3c5e]' : 'text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
          <a
            href="tel:+421903317172"
            className="bg-[#c8a96e] text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-[#b8914e] transition-colors"
          >
            0903 317 172
          </a>
        </nav>

        <button
          className={`md:hidden flex flex-col gap-1.5 ${scrolled ? 'text-[#1a3c5e]' : 'text-white'}`}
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
              className="block py-3 text-[#1a3c5e] font-medium border-b border-gray-100 hover:text-[#c8a96e]"
            >
              {link.label}
            </a>
          ))}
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
