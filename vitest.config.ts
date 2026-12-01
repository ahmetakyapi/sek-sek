import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// "@/…" yolları uygulamadaki gibi depo köküne çözülür (lib/ modülleri birbirini böyle içe aktarır).
// Varsayılan süre sınırı 30 sn: makine yüklüyken (paralel bot dosyaları, ajanlar) ağır testler 5 sn'yi aşıp yalancı FAIL veriyordu.
export default defineConfig({ resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } }, test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 } })
