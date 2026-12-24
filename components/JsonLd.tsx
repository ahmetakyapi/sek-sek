import { jsonLdText } from '@/lib/pageMeta'

/** Arama motoru için yapılandırılmış veri (schema.org); yalnız oyunun kendi metinleri, kullanıcı içeriği girmez */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />
}
