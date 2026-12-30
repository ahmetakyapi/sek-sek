'use client'

import BtnIcon from '@/components/BtnIcon'
import { useT } from '@/lib/i18n'
import { useEffect, useRef, useState } from 'react'
import { cleanName } from '@/lib/playerName'
import Link from 'next/link'
import { IS_APP } from '@/lib/site'
import { useAccountRequest, useNameCheck } from './useNameCheck'
import type { Player } from '@/lib/storage'
import styles from './AuthForm.module.css'

/** Üye olurken kabul edilen kurallar; hesap ekranı kısa telefonda bunu alt şeride alır (`terms={false}`) */
export function Terms({ className = '' }: { className?: string }) {
  const t = useT()
  return (
    <p className={`text-[13px] leading-snug text-muted ${className}`}>
      {t('Üye olarak kuralları kabul edersin:')}{' '}
      {/* uygulamada düz bağlantı oyunu baştan yükler (Capacitor) */}
      {IS_APP ? (
        <Link className="text-accent-2 underline underline-offset-4" href="/terms">
          {t('Koşullar')}
        </Link>
      ) : (
        <a className="text-accent-2 underline underline-offset-4" href="/terms" target="_blank" rel="noopener">
          {t('Koşullar')}
        </a>
      )}
    </p>
  )
}

export interface Draft { mode: 'signup' | 'login'; name: string; free: boolean }

/**
 * Üye ol / giriş yap: kullanıcı adı + şifre. Oturum anahtarı cihazda kalır, tekrar giriş gerekmez. Düğme hep basılabilir durur:
 * eksik varsa o alana gider ve ne istediğini söyler. `onDraft` yazılanı yolcu belgesine taşır (`Passport`).
 */
export default function AuthForm({ onDone, onDraft, initialMode = 'signup', autoFocus = true, terms = true }: { onDone: (p: Player) => void; onDraft?: (d: Draft) => void; initialMode?: 'signup' | 'login'; autoFocus?: boolean; terms?: boolean }) {
  const t = useT()
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const { busy, send } = useAccountRequest()
  const [err, setErr] = useState('')
  const clean = cleanName(name)

  const { state: avail, retry, taken } = useNameCheck(mode === 'signup' ? clean : '')
  useEffect(() => { setErr('') }, [clean, mode, password, avail])
  const nameRef = useRef<HTMLInputElement>(null)
  const passRef = useRef<HTMLInputElement>(null)
  const draftRef = useRef(onDraft)
  draftRef.current = onDraft
  useEffect(() => draftRef.current?.({ mode, name: clean, free: avail === 'free' }), [mode, clean, avail])

  const passOk = password.length >= 6 && password.length <= 64

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    const lost = (box: React.RefObject<HTMLInputElement | null>, text: string) => {
      box.current?.focus()
      setErr(text)
    }
    if (!clean) return lost(nameRef, t('Önce kullanıcı adını yaz.'))
    if (mode === 'signup' && avail === 'offline') return retry()
    if (mode === 'signup' && avail !== 'free') return lost(nameRef, avail === 'checking' ? t('Ad kontrol ediliyor, bir an bekle.') : t('Önce kullanıcı adını düzelt.'))
    if (mode === 'signup' ? !passOk : !password) return lost(passRef, mode === 'signup' ? t('Şifren en az 6 karakter olsun.') : t('Şifreni yaz.'))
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
    taken: t('Bu ad kullanılıyor.'),
    blocked: t('Bu kullanıcı adı kullanılamaz, başka bir ad dene'),
    offline: t('Şu an kontrol edilemiyor.'),
  }[avail]

  const bad = avail === 'taken' || avail === 'blocked' || avail === 'invalid'
  const signup = mode === 'signup'

  return (
    <form onSubmit={submit} noValidate className="grid gap-3 short:gap-2">
      <div className="seg grid grid-cols-2 gap-1 p-1" role="tablist" aria-label={t('Oyuncu Hesabı')}>
        {(['signup', 'login'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            tabIndex={mode === m ? 0 : -1}
            className="min-h-10 py-1.5 text-sm font-semibold short:min-h-9"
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
      <div className="grid gap-1">
        <label className={`${styles.field} ${styles.name}`} data-tone={!signup ? undefined : avail === 'free' ? 'ok' : bad ? 'bad' : undefined}>
          <BtnIcon kind="user" />
          <input
            ref={nameRef}
            value={name}
            readOnly={busy}
            onChange={(e) => setName(e.target.value)}
            maxLength={16}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            autoFocus={autoFocus}
            aria-label={t('Kullanıcı Adı')}
            placeholder={t('Kullanıcı Adı')}
          />
          {signup && avail === 'checking' && <span className={styles.mark}><i className={styles.wait} /></span>}
          {signup && (avail === 'free' || bad) && <span className={styles.mark} data-tone={bad ? 'bad' : 'ok'}><BtnIcon kind={bad ? 'close' : 'check'} /></span>}
        </label>
        {/* varsayılan açıklama yalnız geniş ekranda; telefonda yalnız durum (boşta, alınmış, geçersiz) görünür: form ekrana sığsın */}
        {nameHint && (
          <p className={`flex flex-wrap items-center gap-x-2 px-1 text-[13px] ${avail === 'free' ? 'text-teal' : bad ? 'text-coral' : 'text-muted'} ${avail === 'idle' ? 'hidden sm:flex short:hidden' : avail === 'free' ? 'short:hidden' : ''}`} aria-live="polite">
            {nameHint}
            {avail === 'taken' && <button type="button" className={styles.link} onClick={() => (setMode('login'), passRef.current?.focus())}>{t('Bu Benim, Giriş Yap')}</button>}
          </p>
        )}
      </div>
      {avail === 'offline' && signup && (
        <button type="button" className="pixel-btn hit justify-center text-sm" onClick={retry}><BtnIcon kind="retry" />{t('Tekrar Dene')}</button>
      )}
      <div className={`grid gap-1.5 ${styles.pass}`}>
        <div className={styles.field} data-tone={signup && passOk ? 'ok' : undefined}>
          <BtnIcon kind="key" />
          <input
            ref={passRef}
            type={show ? 'text' : 'password'}
            value={password}
            readOnly={busy}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={64}
            autoComplete={signup ? 'new-password' : 'current-password'}
            enterKeyHint="go"
            aria-label={t('Şifre')}
            placeholder={signup ? t('Şifre, en az 6 karakter') : t('Şifre')}
          />
          <button type="button" className={styles.eye} onClick={() => setShow((v) => !v)} aria-pressed={show} aria-label={show ? t('Şifreyi Gizle') : t('Şifreyi Göster')}>
            <BtnIcon kind="eye" />
          </button>
        </div>
        {signup && password && (
          <div className={styles.notches} data-full={passOk} aria-hidden>
            {Array.from({ length: 6 }, (_, i) => <i key={i} data-on={password.length > i} />)}
          </div>
        )}
        {signup && passOk && <span className="px-1 text-[13px] text-muted short:hidden">{t('Şifreni bir yere yaz: yeni cihazda ilerlemeni yalnız o açar.')}</span>}
      </div>
      {err && (
        <p className="px-1 text-[14px] text-coral" role="alert">
          {err}
        </p>
      )}
      <button className="pixel-btn primary cta justify-center text-lg short:py-2" disabled={busy}>
        <BtnIcon kind="enter" />
        {busy ? (mode === 'signup' ? t('Hesap açılıyor…') : t('Giriş yapılıyor…')) : mode === 'signup' ? t('Üye Ol') : t('Giriş Yap')}
      </button>
      {signup && terms && <Terms className="text-center" />}
    </form>
  )
}
