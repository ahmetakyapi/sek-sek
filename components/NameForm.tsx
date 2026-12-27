'use client'

import BtnIcon from '@/components/BtnIcon'
import { useT } from '@/lib/i18n'
import { useState } from 'react'
import { cleanName, nameFold, validName } from '@/lib/playerName'
import { useAccountRequest, useNameCheck } from './useNameCheck'
import type { Player } from '@/lib/storage'

/** Kullanıcı adını değiştir: yazdıkça uygunluğu sorar, oturum anahtarıyla kaydeder. */
export default function NameForm({ player, onDone }: { player: Player; onDone: (p: Player) => void }) {
  const t = useT()
  const [name, setName] = useState(player.name)
  const { busy: saving, send } = useAccountRequest()
  const [err, setErr] = useState('')
  const clean = cleanName(name)
  const mine = nameFold(clean) === nameFold(player.name) && validName(clean)
  const { state, retry, taken } = useNameCheck(mine ? '' : clean)
  const ready = !saving && clean !== player.name && (mine || state === 'free')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!ready) return
    setErr('')
    const response = await send('/api/players', 'PATCH', { id: player.id, token: player.token, name: clean })
    if (response === undefined) return
    if (!response) return setErr(t('Bağlantı kurulamadı. Tekrar dene.'))
    const { res, data } = response
    if (!res.ok) {
      if (res.status === 409 && !mine) taken()
      else if (res.status === 409) setErr(t('Bu ad alınmış, başka bir ad dene.'))
      else setErr(data.error ? t(data.error) : t('Kaydedilemedi'))
      return
    }
    onDone({ ...player, name: data.name ?? clean })
  }

  const hint = err || {
    idle: t('Bu ad profilinde ve sıralamada görünür.'),
    invalid: t('2–16 karakter: harf, rakam, boşluk, - _ .'),
    checking: t('Kontrol ediliyor…'),
    free: t('Bu adı kullanabilirsin.'),
    taken: t('Bu ad alınmış, başka bir ad dene.'),
    blocked: t('Bu kullanıcı adı kullanılamaz, başka bir ad dene'),
    offline: t('Şu an kontrol edilemiyor.'),
  }[state]

  return (
    <form onSubmit={submit} className="grid gap-2">
      <label htmlFor="yolcu-adi" className="sr-only">
        {t('Yolcu Adı')}
      </label>
      <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:gap-2">
        <input
          id="yolcu-adi"
          value={name}
          readOnly={saving}
          onChange={(e) => { setErr(''); setName(e.target.value) }}
          maxLength={16}
          autoComplete="nickname"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          placeholder={t("Adın")}
          className="min-w-0 flex-1 rounded-xl border border-line bg-ink/60 px-3 py-2.5 font-display text-xl text-cream outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
        />
        {state === 'offline' ? (
          <button type="button" className="pixel-btn shrink-0 justify-center" onClick={retry}><BtnIcon kind="retry" />{t('Tekrar Dene')}</button>
        ) : (
          <button className="pixel-btn shrink-0 justify-center" disabled={!ready}>
            <BtnIcon kind="save" />
            {saving ? t('Kaydediliyor…') : t('Adı Kaydet')}
          </button>
        )}
      </div>
      <p className={`text-[13px] ${err || state === 'taken' || state === 'blocked' || state === 'invalid' ? 'text-coral' : state === 'free' ? 'text-teal' : 'text-muted'}`} aria-live="polite">
        {hint}
      </p>
    </form>
  )
}
