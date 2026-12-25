'use client'

import Takildi from '@/components/Takildi'

/** Kök düzen de çökerse: kendi `html`ini getirir */
export default function GlobalError() {
  return (
    <html lang="tr">
      <body>
        <Takildi />
      </body>
    </html>
  )
}
