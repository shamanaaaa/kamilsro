'use client'

import { useState } from 'react'
import Image from 'next/image'

const DOG_SHOWER_IMAGES = Array.from({ length: 8 }, (_, i) => ({
  src: `/images/DogShower${i + 1}.jpg`,
  alt: `hansgrohe DogShower — fotografia ${i + 1}`,
}))

const COLORS = [
  { name: 'Biela matná', hex: '#f0f0f0', border: '#d0d0d0' },
  { name: 'Ružová', hex: '#f4b8c1', border: '#e89aa5' },
  { name: 'Modrá', hex: '#7ab3d4', border: '#5a93b4' },
  { name: 'Čierna matná', hex: '#2a2a2a', border: '#1a1a1a' },
]

const SPRAY_MODES = [
  { name: 'Paw jet', desc: 'Silný lúč — dôkladné čistenie labiek', icon: '🐾' },
  { name: 'Leg spray', desc: 'Jemný rozptyl — umývanie tela', icon: '💧' },
  { name: 'Fur spray', desc: 'Hĺbkové čistenie srsti', icon: '✨' },
]

export default function DogShowerSection() {
  const [activeImage, setActiveImage] = useState(0)

  return (
    <div className="bg-gradient-to-br from-[#1a3c5e] to-[#2e6da4] rounded-3xl overflow-hidden">
      <div className="grid lg:grid-cols-2 gap-0">
        <div className="p-8">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-white/10 mb-4">
            <Image
              src={DOG_SHOWER_IMAGES[activeImage]!.src}
              alt={DOG_SHOWER_IMAGES[activeImage]!.alt}
              fill
              className="object-cover"
            />
            <span className="absolute top-4 left-4 bg-[#c8a96e] text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">
              Novinka
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {DOG_SHOWER_IMAGES.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                  activeImage === i
                    ? 'border-[#c8a96e] scale-95'
                    : 'border-white/20 hover:border-white/60'
                }`}
              >
                <Image src={img.src} alt={img.alt} fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="p-8 lg:p-10 flex flex-col justify-center">
          <span className="text-[#c8a96e] text-sm font-semibold uppercase tracking-widest">
            hansgrohe
          </span>
          <h3 className="mt-2 text-3xl font-bold text-white">DogShower</h3>
          <p className="mt-4 text-white/80 leading-relaxed">
            Revolučná ručná sprcha špeciálne navrhnutá pre vašich domácich miláčikov. Tri
            inteligentné vodné režimy pre perfektnú hygienu — s{' '}
            <strong className="text-white">Turbo tlačidlom</strong> pre zosilnenie intenzity.
          </p>

          <div className="mt-6 space-y-3">
            {SPRAY_MODES.map((mode) => (
              <div key={mode.name} className="flex items-center gap-4 bg-white/10 rounded-xl px-4 py-3">
                <span className="text-2xl">{mode.icon}</span>
                <div>
                  <p className="text-white font-semibold text-sm">{mode.name}</p>
                  <p className="text-white/70 text-xs">{mode.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <p className="text-white/70 text-sm font-medium mb-3">Dostupné farby:</p>
            <div className="flex gap-3">
              {COLORS.map((c) => (
                <div key={c.name} className="group relative">
                  <div
                    className="w-8 h-8 rounded-full border-2 cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: c.hex, borderColor: c.border }}
                    title={c.name}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex items-center gap-6">
            <div>
              <p className="text-white/60 text-xs">Cena s DPH</p>
              <p className="text-4xl font-bold text-[#c8a96e]">75 €</p>
              <p className="text-white/60 text-xs mt-1">Rýchlospojka: +10 €</p>
            </div>
            <a
              href="#kontakt"
              className="flex-1 text-center bg-[#c8a96e] text-white font-semibold py-4 rounded-full hover:bg-[#b8914e] transition-all hover:shadow-lg hover:-translate-y-0.5"
            >
              Objednať teraz
            </a>
          </div>

          <p className="mt-4 text-white/60 text-xs flex items-center gap-1.5">
            <span className="w-2 h-2 bg-green-400 rounded-full" />
            Skladom — osobný odber alebo doručenie po celom Slovensku
          </p>
        </div>
      </div>
    </div>
  )
}
