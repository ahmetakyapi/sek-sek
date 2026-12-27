'use client'

import BtnIcon from '@/components/BtnIcon'
import { useEffect, useState, type ComponentType } from 'react'
import { Overlay, ic } from '@/components/ui'
import { loadEnglish } from '@/lib/english'
import { useT } from '@/lib/i18n'
import { warmParts } from '@/lib/warm'

/**
 * İlk sayfayla inmeyen ekranlar (22 Aralık 2026). `next/dynamic` yerine kendi sarmalayıcımız: `dynamic` hazır parçada bile bir
 * kare boş çizer (Suspense) ve inemeyen parçada oyunu düşürür. Burada inmiş ekran aynı karede çizilir, inemeyen ekran Geri
 * düğmeli bir bekleme paneli gösterir. Ekrandan yalnız tip ya da küçük yardımcı isteyen kod onu buradan değil `lib/`den alır;
 * doğrudan `@/components/…` içe aktarmak parçayı ilk yüke geri sokar (`tests/lazyScreens.test.ts`).
 */
function part<M>(load: () => Promise<M>) {
  let mod: M | null = null
  let pending: Promise<void> | null = null
  const start = () =>
    (pending ??= load().then(
      (m) => void (mod = m),
      (err) => {
        pending = null
        throw err
      },
    ))
  return { start, get: () => mod }
}

/** İnemeyen parça açık ekranda bu aralıkla yeniden istenir; ağ açıkken üst üste düşerse sayfa yenileme önerilir (yeni sürüm yayınlanmış olabilir) */
const RETRY_MS = 5000

/** `inline`: kartın içine gömülü parça beklerken yalnız kendi yerini tutar, ekranı örtmez */
function screen<M, P extends object>(p: { start: () => Promise<void>; get: () => M | null }, pick: (m: M) => ComponentType<P>, inline = false) {
  return function LazyScreen(props: P) {
    const [fails, setFails] = useState(0)
    const [, redraw] = useState(0)
    const m = p.get()
    useEffect(() => {
      if (p.get()) return
      let live = true
      let timer = 0
      const load = () => {
        window.clearTimeout(timer)
        p.start().then(
          () => live && redraw((n) => n + 1),
          () => {
            if (!live) return
            setFails((n) => n + 1)
            timer = window.setTimeout(load, RETRY_MS)
          },
        )
      }
      load()
      window.addEventListener('online', load)
      return () => {
        live = false
        window.clearTimeout(timer)
        window.removeEventListener('online', load)
      }
    }, [])
    if (!m) {
      if (inline) return fails > 0 ? <WaitText failed /> : null
      const exit = props as { onBack?: () => void; onQuit?: () => void; onClose?: () => void; onModes?: () => void; onMenu?: () => void; onTitle?: () => void; onList?: () => void }
      return <ScreenWait fails={fails} onBack={exit.onBack ?? exit.onQuit ?? exit.onClose ?? exit.onModes ?? exit.onMenu ?? exit.onTitle ?? exit.onList} />
    }
    const C = pick(m)
    return <C {...props} />
  }
}

function WaitText({ failed }: { failed: boolean }) {
  const t = useT()
  return <p className="text-[15px] text-cream" role="status">{t(failed ? 'Bu ekran yüklenemedi. Bağlantı gelince kendiliğinden açılır.' : 'Yükleniyor…')}</p>
}

/** Parça inerken: ilk çeyrek saniye hiçbir şey, sonra küçük panel; inemezse nedeni ve Geri */
function ScreenWait({ fails, onBack }: { fails: number; onBack?: () => void }) {
  const t = useT()
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setSlow(true), 250)
    return () => window.clearTimeout(id)
  }, [])
  if (!slow && !fails) return null
  return (
    <Overlay>
      <div className="pixel-panel flex max-w-sm flex-col items-center gap-3 p-5 text-center">
        <WaitText failed={fails > 0} />
        {fails > 1 && navigator.onLine && (
          <button className="pixel-btn" onClick={() => location.reload()}>
            <BtnIcon kind="retry" />
            {t('Sayfayı Yenile')}
          </button>
        )}
        {onBack && (
          <button data-back className="pixel-btn back-btn" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
        )}
      </div>
    </Overlay>
  )
}

const modes = part(() => import('@/components/Modes'))
const shop = part(() => import('@/components/Shop'))
const story = part(() => import('@/components/StoryMode'))
const coop = part(() => import('@/components/Coop'))
const race = part(() => import('@/components/Race'))
const tournament = part(() => import('@/components/Tournament'))
const event = part(() => import('@/components/Etkinlik'))
const tasks = part(() => import('@/components/Gorevler'))
const chain = part(() => import('@/components/Chain'))
const kum = part(() => import('@/components/KumSaati'))
const kupa = part(() => import('@/components/Kupa'))
const cark = part(() => import('@/components/Cark'))
const quiz = part(() => import('@/components/Quiz'))
const about = part(() => import('@/components/About'))
const bestiary = part(() => import('@/components/Bestiary'))
const editor = part(() => import('@/components/Editor'))
const gallery = part(() => import('@/components/MapGallery'))
const notebook = part(() => import('@/components/Defter'))
const bookMap = part(() => import('@/components/BookMap'))
const bookEnd = part(() => import('@/components/BookEnding'))
const courses = part(() => import('@/components/Challenges'))

export const ModesHub = screen(modes, (m) => m.ModesHub)
export const RuleSetup = screen(modes, (m) => m.RuleSetup)
export const DailyEnd = screen(modes, (m) => m.DailyEnd)
export const DuelSetup = screen(modes, (m) => m.DuelSetup)
export const DuelTurn = screen(modes, (m) => m.DuelTurn)
export const DuelEnd = screen(modes, (m) => m.DuelEnd)
export const Shop = screen(shop, (m) => m.default)
export const StorySetup = screen(story, (m) => m.StorySetup)
export const StoryTalk = screen(story, (m) => m.StoryTalk)
export const MetView = screen(story, (m) => m.default, true)
export const Coop = screen(coop, (m) => m.default)
export const CoopSetup = screen(coop, (m) => m.CoopSetup)
export const CoopEnd = screen(coop, (m) => m.CoopEnd)
export const Race = screen(race, (m) => m.default)
export const TournamentHub = screen(tournament, (m) => m.TournamentHub)
export const TournamentEnd = screen(tournament, (m) => m.TournamentEnd)
export const EventHub = screen(event, (m) => m.EventHub)
export const GorevlerHub = screen(tasks, (m) => m.GorevlerHub)
export const ChainSetup = screen(chain, (m) => m.ChainSetup)
export const ChainEnd = screen(chain, (m) => m.ChainEnd)
export const KumSetup = screen(kum, (m) => m.KumSetup)
export const KumEnd = screen(kum, (m) => m.KumEnd)
export const KupaSetup = screen(kupa, (m) => m.KupaSetup)
export const KupaEnd = screen(kupa, (m) => m.KupaEnd)
export const CarkScreen = screen(cark, (m) => m.CarkScreen)
export const QuizScreen = screen(quiz, (m) => m.QuizScreen)
export const About = screen(about, (m) => m.default)
export const Bestiary = screen(bestiary, (m) => m.default, true)
export const BestiaryStrip = screen(bestiary, (m) => m.BestiaryStrip, true)
export const Editor = screen(editor, (m) => m.default)
export const MapGallery = screen(gallery, (m) => m.default)
export const Defter = screen(notebook, (m) => m.default)
export const BookMapScreen = screen(bookMap, (m) => m.BookMapScreen)
export const BookEnding = screen(bookEnd, (m) => m.default)
export const ChallengeList = screen(courses, (m) => m.ChallengeList)
export const ChallengeEnd = screen(courses, (m) => m.ChallengeEnd)

/** Mücadele koşusu başlarken sonuç ekranını indirir; inemezse ekran açılınca kendisi yeniden dener */
export const loadCourses = () => void courses.start().catch(() => {})

/** Sık açılanlar önce, öbür dil en sonda */
export const warmScreens = (busy: () => boolean) =>
  warmParts([...[bookMap, modes, notebook, courses, shop, bestiary, coop, story, tournament, event, tasks, race, chain, kum, kupa, cark, quiz, about, gallery, bookEnd, editor].map((p) => p.start), loadEnglish], busy)
