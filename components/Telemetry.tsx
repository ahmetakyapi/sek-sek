'use client'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { telemetryUrl } from '@/lib/telemetryUrl'

/** Vercel Web Analytics ve Speed Insights: çerezsiz, kişisel veri yok; adresteki ad ve harita kodu gönderilmeden silinir. */
const clean = <T extends { url: string }>(event: T): T => ({ ...event, url: telemetryUrl(event.url) })

export default function Telemetry() {
  return (
    <>
      <Analytics beforeSend={clean} />
      <SpeedInsights beforeSend={clean} />
    </>
  )
}
