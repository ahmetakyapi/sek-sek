'use client'

import BtnIcon from '@/components/BtnIcon'
import { useT } from '@/lib/i18n'
import { useEffect, useState } from 'react'
import { cleanName } from '@/lib/playerName'
import Link from 'next/link'
import { IS_APP } from '@/lib/site'
import { useAccountRequest, useNameCheck } from './useNameCheck'
import type { Player } from '@/lib/storage'

const field = 'w-full min-w-0 rounded-xl border border-line bg-ink/60 px-3 py-2.5 text-cream outline-none focus:border-gold focus:ring-2 focus:ring-gold/25'

/** Üye ol / giriş yap: kullanıcı adı + şifre. Oturum anahtarı cihazda kalır, tekrar giriş gerekmez. */
export default function AuthForm({ onDone, initialMode = 'signup', suggestion = '', autoFocus = true }: { onDone: (p: Player) => void; initialMode?: 'signup' | 'login'; suggestion?: string; autoFocus?: boolean }) {
  const t = useT()
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const { busy, send } = useAccountRequest()
  const [err, setErr] = useState('')
  const clean = cleanName(name)

  const { state: avail, retry, taken } = useNameCheck(mode === 'signup' ? clean : '')
  useEffect(() => { setErr('') }, [clean, mode, password])

  const passOk = password.length >= 6 && password.length <= 64
  const ready = mode === 'signup' ? avail === 'free' && passOk : clean.length > 0 && password.length > 0

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!ready || busy) return
    setErr('')
    const response = await send(mode === 'signup' ? '/api/players' : '/api/players/login', 'POST', { name: clean, password })
    if (response === undefined) return
    if (!response) return setErr(t('Bağlantı kurulamadı. Tekrar dene.'))
    const { res, data } = response
    if (!res.ok || !data.id || !data.token) {
      if (mode === 'signup' && res.status === 409) taken()
      else setErr(data.error ? t(data.error) : t('Bir sorun çıktı, tekrar dene'))
      return
    }
    onDone({ id: data.id, name: data.name ?? clean, token: data.token })
  }

  const nameHint = mode === 'login' ? '' : {
    idle: t('Bu ad profilinde ve sıralamada görünür.'),
    invalid: t('2–16 karakter: harf, rakam, boşluk, - _ .'),
    checking: t('Kontrol ediliyor…'),
    free: t('Bu adı kullanabilirsin.'),
    taken: t('Bu ad kullanılıyor. Hesap seninse giriş yap.'),
    blocked: t('Bu kullanıcı adı kullanılamaz, başka bir ad dene'),
    offline: t('Şu an kontrol edilemiyor.'),
  }[avail]

  return (
    <form onSubmit={submit} className="grid gap-3">
      <div className="seg grid grid-cols-2 gap-1 p-1" role="tablist" aria-label={t('Oyuncu Hesabı')}>
        {(['signup', 'login'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            tabIndex={mode === m ? 0 : -1}
            className="min-h-10 py-1.5 text-sm font-semibold"
            disabled={busy}
            onKeyDown={(e) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
              e.preventDefault()
              e.stopPropagation()
              const other = e.key === 'Home' ? 'signup' : e.key === 'End' ? 'login' : m === 'login' ? 'signup' : 'login'
              setMode(other)
              const tabs = e.currentTarget.parentElement?.querySelectorAll('button')
              tabs?.[other === 'signup' ? 0 : 1].focus()
            }}
            onClick={() => setMode(m)}
          >
            {m === 'signup' ? t('Üye Ol') : t('Giriş Yap')}
          </button>
        ))}
      </div>
      <label className="grid gap-1">
        <span className="text-[13px] font-semibold text-muted">{t('Kullanıcı Adı')}</span>
        <input
          value={name}
          readOnly={busy}
          onChange={(e) => setName(e.target.value)}
          maxLength={16}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          placeholder={mode === 'signup' ? suggestion || t('Adın') : undefined}
          className={`${field} font-display text-xl`}
        />
        {/* varsayılan açıklama yalnız geniş ekranda; telefonda yalnız durum (boşta, alınmış, geçersiz) görünür: form ekrana sığsın */}
        {nameHint && (
          <span className={`text-[13px] ${avail === 'free' ? 'text-teal' : avail === 'taken' || avail === 'blocked' || avail === 'invalid' ? 'text-coral' : 'text-muted'} ${avail === 'idle' ? 'hidden sm:inline short:hidden' : ''}`} aria-live="polite">
            {nameHint}
          </span>
        )}
      </label>
      {avail === 'offline' && mode === 'signup' && (
        <button type="button" className="pixel-btn hit justify-center text-sm" onClick={retry}><BtnIcon kind="retry" />{t('Tekrar Dene')}</button>
      )}
      <label className="grid gap-1">
        <span className="text-[13px] font-semibold text-muted">{t('Şifre')}</span>
        <span className="flex gap-2">
          <input
            type={show ? 'text' : 'password'}
            value={password}
            readOnly={busy}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={64}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            enterKeyHint="go"
            placeholder={mode === 'signup' ? t('En az 6 karakter') : ''}
            className={`${field} text-base placeholder:text-muted/70`}
          />
          <button type="button" className="pixel-btn shrink-0 px-3 text-[13px]" onClick={() => setShow((v) => !v)} aria-pressed={show}>
            <BtnIcon kind="eye" />
            {show ? t('Gizle') : t('Göster')}
          </button>
        </span>
        {mode === 'signup' && password && !passOk && <span className="text-[13px] text-accent-2">{t('En az 6 karakter.')}</span>}
        {mode === 'signup' && passOk && <span className="text-[13px] text-muted">{t('Şifreni bir yere yaz: yeni cihazda ilerlemeni yalnız o açar.')}</span>}
      </label>
      {err && (
        <p className="text-[13px] text-coral" aria-live="polite">
          {err}
        </p>
      )}
      <button className="pixel-btn primary justify-center" disabled={!ready || busy}>
        <BtnIcon kind="enter" />
        {busy ? (mode === 'signup' ? t('Hesap açılıyor…') : t('Giriş yapılıyor…')) : mode === 'signup' ? t('Üye Ol') : t('Giriş Yap')}
      </button>
      {mode === 'signup' && (
        <p className="text-center text-[13px] text-muted">
          {t('Üye olarak kuralları kabul edersin:')}{' '}
          {/* uygulamada düz bağlantı oyunu baştan yükler (Capacitor) */}
          {IS_APP ? (
            <Link className="text-accent-2 underline underline-offset-4" href="/kosullar">
              {t('Koşullar')}
            </Link>
          ) : (
            <a className="text-accent-2 underline underline-offset-4" href="/kosullar" target="_blank" rel="noopener">
              {t('Koşullar')}
            </a>
          )}
        </p>
      )}
    </form>
  )
}
