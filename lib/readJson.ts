import { NextResponse, type NextRequest } from 'next/server'

/** Gövde sınırları (bayt): skor ucu bütün şehirlerin rekorunu tek istekte taşır, ötekiler birkaç kısa alan */
export const BODY_MAX = { score: 64 * 1024, small: 4 * 1024 }

/**
 * JSON gövdeyi boyut sınırıyla okur: aşımda hazır 413 yanıtı (`res`), yoksa `body`. Bozuk JSON ve nesne olmayan gövde
 * (null, sayı, dizi) null döner; hangi hatanın verileceğini uç kendisi söyler.
 */
export async function readJson(req: NextRequest, max: number): Promise<{ res: NextResponse | null; body: Record<string, unknown> | null }> {
  const big = () => ({ res: NextResponse.json({ error: 'İstek çok büyük' }, { status: 413 }), body: null })
  if (Number(req.headers.get('content-length') ?? 0) > max) return big()
  const text = await req.text().catch(() => '')
  if (Buffer.byteLength(text) > max) return big()
  try {
    const body: unknown = JSON.parse(text)
    return { res: null, body: body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null }
  } catch {
    return { res: null, body: null }
  }
}
