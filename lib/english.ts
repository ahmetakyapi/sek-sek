import type * as Content from '@/game/content.en'

/**
 * İngilizce metinler (şehirler `content.en`, arayüz `ui.en`; birlikte ~260 KB sıkışık) ilk sayfayla inmez: dil İngilizceyse
 * hemen, Türkçeyse sayfa boşa çıkınca (`warmScreens`, çevrimdışı oyun iki dilde de açılsın diye) yüklenir. Yüklenene dek
 * `english()` null döner ve çağıranlar Türkçeyi gösterir; ekranda bu ara görünmesin diye dil `useLoadedLang` ile geçer.
 */
interface English {
  content: typeof Content
  ui: Record<string, string>
}

let loaded: English | null = null
let pending: Promise<void> | null = null

export const english = () => loaded

export function loadEnglish(): Promise<void> {
  pending ??= Promise.all([import('@/game/content.en'), import('./ui.en')]).then(
    ([content, { UI_EN: ui }]) => void (loaded = { content, ui }),
    (err) => {
      pending = null
      throw err
    },
  )
  return pending
}
