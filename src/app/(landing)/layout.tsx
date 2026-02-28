import type { ReactNode } from 'react'
import { GeistSans } from 'geist/font/sans'
import React from 'react'
import '../(app)/globals.css'

export const metadata = {
  title: 'Moja Kúpeľňa | Prémiové kúpeľňové vybavenie — hansgrohe & HANSA',
  description:
    'Prémiové batérie, sprchy a kúpeľňové doplnky od hansgrohe a HANSA. Osobný prístup, dlhá záruka, dodávka po celom Slovensku. Kontaktujte Kamila Pivníka.',
  keywords: [
    'hansgrohe Slovensko',
    'HANSA batérie',
    'kúpeľňové vybavenie',
    'DogShower',
    'podomietkové systémy',
    'iBox',
    'kúpeľňa eshop',
  ],
}

export default function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="sk" data-theme="light" suppressHydrationWarning className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  )
}
