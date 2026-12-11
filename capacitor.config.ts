import type { CapacitorConfig } from '@capacitor/cli'

/**
 * iOS uygulaması (Capacitor 8). `webDir` Next'in statik dışa aktarımı: `npm run build:ios` = `CAPACITOR_BUILD=1 next build`
 * + `cap sync ios`. Oyun dosyaları uygulamanın içinde gelir (Apple 4.2 / 4.7: uzak adres yüklenmez); skor, hesap ve
 * topluluk haritaları canlı sitenin API'sine gider (`lib/native.ts`).
 *
 * appId App Store Connect'te ilk yüklemeden sonra değişmez.
 */
const config: CapacitorConfig = {
  appId: 'com.ahmetakyapi.seksek',
  appName: 'Sek-Sek',
  webDir: 'out',
  ios: {
    // çentik ve ana ekran çubuğu payını oyun kendisi verir (env(safe-area-inset-*)): WebView kenardan kenara
    contentInset: 'never',
    backgroundColor: '#0e0d22',
    // uzun basınca bağlantı önizlemesi ve metin seçimi oyunu bölmesin
    allowsLinkPreview: false,
    scrollEnabled: false,
  },
  plugins: {
    // oyun ve kayıt hazır olunca `appReady` kaldırır (lib/native.ts)
    SplashScreen: { launchAutoHide: false, backgroundColor: '#0e0d22', showSpinner: false },
    StatusBar: { overlaysWebView: true, style: 'DARK' },
  },
}

export default config
