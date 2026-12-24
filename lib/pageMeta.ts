import type { Metadata } from 'next'

/**
 * Tanıtım sayfasının başlığı, açıklaması ve paylaşım kartı. Next iç içe `openGraph` ve `twitter` alanlarını birleştirmez: sayfa
 * kendisininkini yazmazsa ana sayfanınki (og:url `/`) çıkar, yazarsa kök görsel düşer; bu yüzden görsel de burada verilir.
 */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, type: 'website', locale: 'tr_TR', siteName: 'Sek-Sek', url: path, images: ['/opengraph-image.png'] },
    twitter: { card: 'summary_large_image', title, description, images: ['/twitter-image.png'] },
  }
}

/** Yapılandırılmış verinin betik içi metni: `<` kaçışlanır ki içerikteki `</script>` etiketi kapatamasın */
export const jsonLdText = (data: Record<string, unknown>) => JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
