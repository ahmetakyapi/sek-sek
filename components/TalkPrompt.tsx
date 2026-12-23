import { ALL_LEVELS } from '@/game/levels'
import { useT } from '@/lib/i18n'

/** Şehir insanının kayıt anahtarı: Türkçe adı (levels.ts'teki özgün ad); yurt dışı defterlerinin insanları da (ALL_LEVELS) */
export const npcKey = (levelId: string, i: number) => ALL_LEVELS.find((l) => l.id === levelId)?.npcs[i]?.name ?? ''

/** "Konuş" göstergesi: yakındaki kişiye, tuş / dokunma ile */
export function TalkPrompt({ name, touch, onTalk }: { name: string; touch: boolean; onTalk: () => void }) {
  const t = useT()
  return (
    <button className="pixel-btn primary absolute bottom-[26%] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap px-4 py-2 text-[15px] short:bottom-[22%] short:py-1" onClick={onTalk} aria-label={`${t('Konuş')}: ${name}`}>
      {touch ? '' : <kbd className="mr-2 border-2 border-ink/50 bg-cream/20 px-1.5 text-[13px]">E</kbd>}
      {t('Konuş')} · {name}
    </button>
  )
}
