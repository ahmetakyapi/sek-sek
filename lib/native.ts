/**
 * iOS uygulaması (Capacitor) ile oyun arasındaki tek köprü. Yalnız `IS_APP` derlemesinde çalışır; eklentiler dinamik
 * yüklenir, web paketine girmez. Oyun kodu `@capacitor/*` paketlerini doğrudan içe aktarmaz, buradan geçer.
 *
 * - API: uygulama `capacitor://localhost` kökeninden açılır; `/api/*` ve skor kartı canlı siteye gider (`fetch` sarmalı).
 *   Sunucu bu kökene CORS açar (`proxy.web.ts`), CSRF denetimi onu kabul eder (`lib/sameOrigin.ts`).
 * - Kayıt: iOS, WebView'ın localStorage'ını yer daralınca silebilir. Bütün localStorage bir kopya olarak
 *   Preferences'a (UserDefaults) da yazılır; açılışta localStorage boşsa kopyadan geri yüklenir (`restoreStorage`).
 * - Titreşim: WKWebView'da `navigator.vibrate` yok; Taptic Engine (`@capacitor/haptics`).
 * - Açılış ekranı ve durum çubuğu: oyun hazır olunca açılış ekranı kalkar; durum çubuğu oyunun üstünde saydam.
 */
import { IS_APP, SITE } from './site'

const REMOTE = ['/api/', '/score/card']
const BACKUP_KEY = 'seksek:yedek'
/** yarım koşunun yeri (`pausedRun.ts`): burada durur, çünkü bu modül açılışta yüklenir ve bölüm verisini çekmez */
export const YARIM_KEY = 'seksek:yarim'

let fetchPatched = false
/** Göreli `/api/…` isteklerini canlı siteye yönlendirir (bir kez, modül yüklenince) */
function patchFetch() {
  if (fetchPatched || typeof window === 'undefined') return
  fetchPatched = true
  const orig = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) =>
    orig(typeof input === 'string' && REMOTE.some((p) => input.startsWith(p)) ? SITE + input : input, init)
}
if (IS_APP) patchFetch()

/** yedeğe girmeyenler: hayalet koşular kaydın yüzlerce katı yer tutar, kaybolunca yeniden koşulur */
const HEAVY = /^(seksek|memleket):ghost:/
const SAVE = 'seksek:v1'
const readable = (text: string | null | undefined) => {
  try {
    return !!text && typeof JSON.parse(text) === 'object'
  } catch {
    return false
  }
}

export const snapshot = () => {
  const all: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && !HEAVY.test(k)) all[k] = localStorage.getItem(k) ?? ''
  }
  return JSON.stringify(all)
}

let backupTimer: ReturnType<typeof setTimeout> | null = null
/** localStorage'ın kopyasını yazar (değişiklikten 1,5 sn sonra, art arda yazımlar tek kopya) */
function scheduleBackup(now = false) {
  if (backupTimer) clearTimeout(backupTimer)
  const run = async () => {
    backupTimer = null
    // kayıt yok ya da okunmuyorsa sağlam yedeğin üstüne yazılmaz
    if (!readable(localStorage.getItem(SAVE))) return
    try {
      const { Preferences } = await import('@capacitor/preferences')
      await Preferences.set({ key: BACKUP_KEY, value: snapshot() })
    } catch {
      // yedek yazılamadıysa oyun yine localStorage'la sürer
    }
  }
  if (now) void run()
  else backupTimer = setTimeout(run, 1500)
}

/** localStorage yazımlarını izler: her değişiklik yedeği tazeler */
function watchStorage() {
  const proto = Storage.prototype
  const set = proto.setItem
  const remove = proto.removeItem
  const clear = proto.clear
  proto.setItem = function (k: string, v: string) {
    set.call(this, k, v)
    // yarım koşu her bayrakta yazılır: oyun akarken bütün kaydın kopyası çıkarılmaz (arka plana geçerken yedek zaten alınır)
    if (this === localStorage && k !== YARIM_KEY && !HEAVY.test(k)) scheduleBackup()
  }
  proto.removeItem = function (k: string) {
    remove.call(this, k)
    if (this === localStorage) scheduleBackup()
  }
  proto.clear = function () {
    clear.call(this)
    if (this === localStorage) scheduleBackup()
  }
}

/**
 * Açılış: kayıt yoksa (iOS silmiş) ya da okunmuyorsa yedekten geri yükler, sonra yazımları izlemeye başlar. Oyun ekranı bu iş bitince
 * açılır (`NativeShell`), böylece ilk okuma geri yüklenmiş kaydı görür.
 */
export async function restoreStorage() {
  try {
    if (!readable(localStorage.getItem(SAVE))) {
      const { Preferences } = await import('@capacitor/preferences')
      const { value } = await Preferences.get({ key: BACKUP_KEY })
      if (value) {
        const all = JSON.parse(value) as Record<string, unknown>
        for (const [k, v] of Object.entries(all)) if (typeof v === 'string') localStorage.setItem(k, v)
      }
    }
  } catch {
    // bozuk yedek: boş kayıtla başlanır
  }
  watchStorage()
}

/** Uygulama arka plana geçince yedeği hemen yazar (iOS uygulamayı orada kapatabilir) */
export async function onAppPause() {
  const { App } = await import('@capacitor/app')
  await App.addListener('pause', () => scheduleBackup(true))
}

/** Oyun ilk kez çizildi: açılış ekranı kalkar, durum çubuğu açık renk yazıyla oyunun üstünde durur */
export async function appReady() {
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar')
    await StatusBar.setStyle({ style: Style.Dark })
    await StatusBar.setOverlaysWebView({ overlay: true })
  } catch {
    // durum çubuğu ayarı olmasa da oyun açılır
  }
  const { SplashScreen } = await import('@capacitor/splash-screen')
  await SplashScreen.hide({ fadeOutDuration: 200 })
}

/**
 * Titreşim deseni (ms: titreş, dur, titreş…) Taptic Engine'de: her titreşim parçası bir darbe; kısa parça hafif, uzun güçlü.
 * `components/ui.tsx` `haptic` uygulamada bunu çağırır.
 */
export function tapticPattern(parts: number[]) {
  void import('@capacitor/haptics').then(({ Haptics, ImpactStyle }) => {
    let at = 0
    parts.forEach((d, i) => {
      if (i % 2 === 0) {
        const style = d < 15 ? ImpactStyle.Light : d < 35 ? ImpactStyle.Medium : ImpactStyle.Heavy
        setTimeout(() => void Haptics.impact({ style }).catch(() => {}), at)
      }
      at += d
    })
  })
}
