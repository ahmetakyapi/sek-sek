'use client'

import CrashScreen from '@/components/CrashScreen'

/** Kök düzen de çökerse: kendi `html`ini getirir */
export default function GlobalError() {
  return (
    <html lang="tr">
      <body>
        <CrashScreen />
      </body>
    </html>
  )
}
