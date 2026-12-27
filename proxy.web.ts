import { NextResponse, type NextRequest } from 'next/server'
import { APP_ORIGINS } from '@/lib/sameOrigin'

/**
 * CORS: iOS uygulaması (`capacitor://localhost`) API'ye ve skor kartına canlı siteden ulaşır. Yalnız bu köken için
 * `Access-Control-Allow-Origin` döner; çerez paylaşılmaz (`Allow-Credentials` yok). Ön uçuş (OPTIONS) burada yanıtlanır.
 * Tarayıcıdaki başka siteler için hiçbir şey değişmez. Yalnız web derlemesinde (`.web.ts`).
 */
const ALLOW_HEADERS = 'Content-Type, x-seksek-oyuncu'
const ALLOW_METHODS = 'GET, POST, PUT, PATCH, DELETE, OPTIONS'

export function proxy(req: NextRequest) {
  const origin = req.headers.get('origin')
  if (!origin || !APP_ORIGINS.includes(origin)) return NextResponse.next()
  const cors = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': ALLOW_METHODS,
    'Access-Control-Allow-Headers': ALLOW_HEADERS,
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
  if (req.method === 'OPTIONS') return new NextResponse(null, { status: 204, headers: cors })
  const res = NextResponse.next()
  for (const [k, v] of Object.entries(cors)) res.headers.set(k, v)
  return res
}

export const config = { matcher: ['/api/:path*', '/score/card'] }
