'use client'

import { createContext, useContext } from 'react'

/**
 * Oyun içi gezinme (1 Aralık 2026, kullanıcı kararı: her iş oyunun menülerinden yapılır, oyun başka sayfaya götürmez).
 * Bölüm Düzenleyici ve Topluluk Haritaları hem kendi sayfalarında (`/duzenle`, `/haritalar`) hem oyunun içinde ekran olarak
 * açılır; oyunun içindeyken bu bağlam doludur ve bağlantılar yerine bunlar çağrılır. Sayfada bağlam boştur, eski bağlantılar işler.
 */
export interface InGameNav {
  /** özel haritayı oyunda aç (kod) */
  play: (code: string) => void
  /** düzenleyiciyi aç: kodla (ve kendi yayınının kimliğiyle) ya da boş */
  edit: (code?: string, yayin?: number) => void
  /** Topluluk Haritaları */
  community: () => void
  /** oyunun menüsüne dön */
  back: () => void
  /** düzenleyicinin açılışta yükleyeceği harita (sayfadaki `?kod=` / `?yayin=` yerine) */
  start?: { code?: string; yayin?: number }
}

export const InGameNavContext = createContext<InGameNav | null>(null)
export const useInGameNav = () => useContext(InGameNavContext)
