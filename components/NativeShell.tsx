'use client'

import { useEffect, useState } from 'react'
import { appReady, onAppPause, restoreStorage } from '@/lib/native'
import { IS_APP } from '@/lib/site'

/**
 * iOS uygulamasında sayfanın kabuğu: kayıt yedekten geri yüklenmeden oyun açılmaz (ilk okuma doğru kaydı görsün), sonra
 * açılış ekranı kalkar. Web derlemesinde `IS_APP` sabit `false`: çocukları olduğu gibi döner, hiçbir eklenti yüklenmez.
 */
export default function NativeShell({ children }: { children: React.ReactNode }) {
  return IS_APP ? <AppShell>{children}</AppShell> : <>{children}</>
}

function AppShell({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    document.documentElement.dataset.app = 'ios'
    void restoreStorage().then(() => setReady(true))
    void onAppPause()
  }, [])
  useEffect(() => {
    if (ready) void appReady()
  }, [ready])
  return ready ? <>{children}</> : null
}
