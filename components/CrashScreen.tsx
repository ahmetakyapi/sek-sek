'use client'

/** Beklenmedik hata ekranı (`app/error.tsx`, `app/global-error.tsx`). Oyunun kendisi çöktüğü için dil ve kayıt okunmaz: iki dilde yazar. */
export default function CrashScreen() {
  return (
    <main style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', padding: 24, background: '#0c142b', color: '#fff3dc', textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 460 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>Yolda Bir Taşa Takıldık</h1>
        <p style={{ marginTop: 10, lineHeight: 1.5 }}>Sayfayı yenile. Bu cihazdaki kaydın silinmedi.</p>
        <p lang="en" style={{ marginTop: 6, lineHeight: 1.5, opacity: 0.75 }}>We tripped on something. Reload the page; the save on this device was not deleted.</p>
        <button type="button" onClick={() => location.reload()} style={{ marginTop: 20, minHeight: 48, padding: '0 24px', border: 0, background: '#d9a441', color: '#0c142b', fontSize: 17, fontWeight: 700 }}>
          Yenile · <span lang="en">Reload</span>
        </button>
      </div>
    </main>
  )
}
