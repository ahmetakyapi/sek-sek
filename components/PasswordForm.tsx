'use client'

import BtnIcon from '@/components/BtnIcon'
import { useT } from '@/lib/i18n'
import { useState } from 'react'
import { useAccountRequest } from './useNameCheck'
import type { Player } from '@/lib/storage'

/** Yeni şifre belirle: oturum açıkken eski şifre sorulmaz, unutan oyuncu çıkmadan önce hesabını kurtarır. */
export default function PasswordForm({ player }: { player: Player }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const { busy, send } = useAccountRequest()
  const ready = !busy && password.length >= 6

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!ready) return
    setNote(null)
    const response = await send('/api/players', 'PATCH', { id: player.id, token: player.token, password })
    if (response === undefined) return
    if (!response) return setNote({ ok: false, text: t('Bağlantı kurulamadı. Tekrar dene.') })
    if (!response.res.ok) return setNote({ ok: false, text: response.data.error ? t(response.data.error) : t('Kaydedilemedi') })
    setPassword('')
    setOpen(false)
    setNote({ ok: true, text: t('Yeni şifren kaydedildi.') })
  }

  return (
    <div className="grid gap-2">
      {open ? (
        <form onSubmit={submit} className="grid gap-2">
          <input type="text" autoComplete="username" value={player.name} readOnly hidden />
          <label htmlFor="yeni-sifre" className="text-[14px] font-semibold text-muted">{t('Yeni Şifre')}</label>
          <div className="flex gap-2">
            {/* yazılan görünür: unutulan şifrenin yenisi yanlış yazılıp ikinci kez kaybolmasın */}
            <input
              id="yeni-sifre"
              value={password}
              readOnly={busy}
              onChange={(e) => (setNote(null), setPassword(e.target.value))}
              maxLength={64}
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              autoFocus
              placeholder={t('En az 6 karakter')}
              className="w-full min-w-0 flex-1 rounded-xl border border-line bg-ink/60 px-3 py-2.5 text-base text-cream outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
            />
            <button className="pixel-btn shrink-0 justify-center" disabled={!ready}><BtnIcon kind="save" />{busy ? t('Kaydediliyor…') : t('Şifreyi Kaydet')}</button>
          </div>
        </form>
      ) : (
        // kaydedilince söz düğmenin yerine geçer: kısa ekranda satır eklenmez
        !note?.ok && <button type="button" className="pixel-btn hit justify-center text-[13px]" onClick={() => (setNote(null), setOpen(true))}><BtnIcon kind="key" />{t('Yeni Şifre Belirle')}</button>
      )}
      {note && <p role="status" className={`text-[13px] ${note.ok ? 'text-teal' : 'text-coral'}`}>{note.text}</p>}
    </div>
  )
}
