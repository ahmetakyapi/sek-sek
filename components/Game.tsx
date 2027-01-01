'use client'

import BtnIcon from '@/components/BtnIcon'
import MedalTimeline from '@/components/MedalTimeline'
import { cityThumb } from '@/game/paintings'
import { InGameNavContext, type InGameNav } from '@/components/InGameNav'
import Link from 'next/link'
import { ProfileLink } from '@/components/ProfileLink'
import DeleteAccount from '@/components/DeleteAccount'
import { toggleBlock, useBlocked } from '@/lib/blocked'
import { IS_APP } from '@/lib/site'
import { capsName } from '@/lib/capsName'
import { watchAppHeight } from '@/lib/appHeight'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import TouchControls from '@/components/TouchControls'
import Portrait, { PortraitFace, PortraitTile } from '@/components/Portrait'
import TurkeyMap from '@/components/TurkeyMap'
import { BossFigure } from '@/components/Figures'
import PortraitCard from '@/components/PortraitCard'
import CityMarks from '@/components/CityMarks'
import CityBanner, { Choice, CompactToggles, Level, Toggle } from '@/components/CityBanner'
import DaytimePicker from '@/components/DaytimePicker'
import NameForm from '@/components/NameForm'
import PasswordForm from '@/components/PasswordForm'
import SyncStatus from '@/components/SyncStatus'
import AuthForm, { Terms, type Draft } from '@/components/AuthForm'
import Passport from '@/components/Passport'
import TitleMenu from '@/components/TitleMenu'
import { ActionIcon, ItemIcon, Key, keyNames, KeyHints, MenuIcon, ThingIcon, TutorialHint, type TutorialStep } from '@/components/HudBits'
import { About, Bestiary, BestiaryStrip, BookEnding, BookMapScreen, WheelScreen, ChallengeEnd, ChallengeList, Coop, CoopEnd, CoopSetup, DailyEnd, DuelEnd, DuelSetup, DuelTurn, Editor, EventHub, QuestsHub, HourglassEnd, HourglassSetup, CupEnd, CupSetup, MapGallery, ModesHub, Notebook, QuizScreen, Race, RuleSetup, Shop, StorySetup, StoryTalk, TournamentEnd, TournamentHub, loadCourses, warmScreens } from '@/components/lazyScreens'
import { recommend } from '@/lib/modeHints'
import { earlyTap } from '@/lib/earlyTap'
import CityScores, { CityScoreChip } from '@/components/CityScores'
import HeroPicker from '@/components/HeroPicker'
import ScoreBoard, { Board } from '@/components/ScoreBoard'
import { PlusEnd, PlusHub, plusToday, type PlusResult } from '@/components/DailyPlus'
import { gunlukParkur } from '@/game/dailyCourses'
import { PLUS_HEAD, PLUS_MODES, PLUS_NAME, dailyGauntlet, harvestScore, isParkur, plusOpen, twistScore, type PlusMode } from '@/lib/dailyPlus'
import type { DailyResult } from '@/components/Modes'
import { DNF, duelLevel, duelTerms, type DuelSetupValue } from '@/lib/duel'
import type { ChallengeResult } from '@/components/Challenges'
import { nextChallenge } from '@/lib/challengeGuide'
import type { TournamentResult } from '@/components/Tournament'
import { applyRun, dealKey, dealRefund, eventFor, markEvent, mondayOf, rewardCoins, rewardScarves, seasonPoints, taskBoard, tierOf, vitrinFor, type Deal, type RunReport, type TaskDone, type TaskPlace } from '@/lib/quests'
import { forgetScroll, keepScroll } from '@/lib/keepScroll'
import { CalmSetup } from '@/components/FunModes'
import { MENU_COURSES } from '@/lib/challengeGuide'
import type { HourglassResult } from '@/components/Hourglass'
import type { CupResult } from '@/components/RegionCup'
import { regionLegs } from '@/lib/regionCupLegs'
import { REGIONS, isKupaRecord, kupaDone, kupaMark, kupaMedal, kupaNext, kupaTally, startKupa as newKupa, type KupaRun, type RegionId } from '@/lib/regionCup'
import { RULE_ART } from '@/components/RuleArt'
import { carkCities, carkCoins, carkLeft, spinMark, winMark } from '@/lib/wheel'
import { QUIZ_MIN, draftCity, markQuiz, quizCoins } from '@/lib/quiz'
import { TalkPrompt, npcKey } from '@/components/TalkPrompt'
import { STORY_KEYS } from '@/game/stories/keys'
import { ASK_BIT, GIFT_BIT, MET_BIT, mark as markStory } from '@/lib/storyRules'
import Ending from '@/components/Ending'
import { CUSTOM_KEY, lookKey, normalizeLook, optionsFor, type Axis } from '@/game/looks'
import { customLocksNeeded, customLocksPrice } from '@/lib/wardrobe'
import { bundleStatus, kitParts, partKey, setOutfit, toOutfit } from '@/game/sets'
import { ACCESSORIES, HEROES, NO_KIT, earned, kitKey, ownedKey, walletOf, type AccessoryId, type Hero, type Kit } from '@/game/accessories'
import { customLevel, decodeMap } from '@/lib/customLevel'
import type { BookId, LevelDef, Npc } from '@/game/types'
import { LangProvider, characterFor, localize, makeT, storyFor, useLang, useLoadedLang, useT } from '@/lib/i18n'
import { useListRanks } from '@/lib/listRanks'
import { RankTag } from '@/components/RankTag'
import { invalidateRanks } from '@/lib/listRanks'
import { useScore, type ScoreJob } from '@/lib/useScore'
import type { ScoreBody } from '@/lib/sendScore'
import ScoreError from '@/components/ScoreError'
import { LevelComplete, type RunResult as Result } from '@/components/LevelComplete'
import { CITY_FILTERS, CityStats, FilterHint, cityMatches, type CityFilter } from '@/components/CityList'
import NewsSheet from '@/components/NewsSheet'
import { MedalBadge, SectionTitle, SetRow, SetSection, MenuScene, Overlay, displayName, haptic, ic, medalFor, setHapticScale } from '@/components/ui'
import { sfxName, Sound } from '@/game/audio'
import { CHARACTERS, CHARACTER_IDS, heroOpen, playableHero, type CharacterId } from '@/game/characters'
import NewHero from '@/components/NewHero'

/** yolcu başına değer (Mağaza ve kılık): bütün yolcular için tek yazım */
const byHero = <T,>(f: (h: Hero) => T) => Object.fromEntries(HEROES.map((h) => [h, f(h)])) as Record<Hero, T>
import { DANCE_KEY, InputManager, danceKeyFree, keyLabel, mirrorInput, normalizeDuo, normalizeKeys } from '@/game/input'
import PhotoMode from '@/components/PhotoMode'
import TouchPlace from '@/components/TouchPlace'
import KeyRemap, { DuoRemap } from '@/components/KeyRemap'
import type { CoopPlan, CoopResult } from '@/components/Coop'
import { coopKey } from '@/lib/coopKey'
import { useInstallPrompt } from '@/lib/useInstallPrompt'
import { USTA_TEXT, ustaDone, ustaTask } from '@/lib/cityMasters'
import { BOSSES } from '@/game/boss'
import { Coach, type CoachAct } from '@/game/coach'
import { cardCovers, cardLoad, touchCovers } from '@/game/touchCover'
import { briefTip, nextTip, tipMs, type Tip } from '@/game/tips'
import { noteFall, signLine, type StuckState, type StuckTip } from '@/lib/stuckHint'
import { ALL_CHALLENGES, CHALLENGES, MASTER_COURSES, RAGE_COURSES, challengeLevel, type Challenge as MapChallenge } from '@/game/challenges'
import { CITY_FACTS } from '@/game/cityFacts'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS, bookById, bookOpen, bookPlace, cityOpenAt, nextInBook, plateOf, rushArena, type RushVariant, FIRST_BOOK } from '@/game/levels'
import { Renderer } from '@/game/render'
import { FramePace, ScreenBeat, type Graphics } from '@/game/graphics'
import type { CbMode } from '@/game/colorBlind'
import CbPreview from '@/components/CbPreview'
import { World } from '@/game/sim'
import { STORY, fill } from '@/game/story'
import { emptyInput } from '@/game/types'
import { bindCookie, createSaveSync, restorePlayer, signOutPlayer, syncBests } from '@/lib/cloud'
import { IDLE_GRACE, RUSH_NEEDS, livesLeft, settleTournamentRun, CHALLENGE_TEXT, DAILY_RULES, completes, dailyChallenge, dailyAdjust, dailyNet, dailyRun, dailyScore, dailyTaken, netTime, PICKUP_SECONDS, dailyTryKey, ruleText, extraMissing, duelFirst, duelResult, duelScoreWith, travellerTitle, emptyStats, addStats, istanbulDay, liveStreak, markDaily, scarfFor, weeklyChallenge, type Challenge, type DailyRun, type DailyRule, type DuelRounds, type DuelRun, ruleKey, ruleFits, ruleLevel, ruleLimit, rushPlan, markTournament, tournamentIds, markTrio, settleTrio, trioCount, trioParts, dailyBoss, dailyMini, swapPhase, tournamentWeek, RAGE_RULES, type RageRule } from '@/lib/extras'
import { flagMoment } from '@/game/flagMoments'
import { LANE_MS, laneMs, pickLane } from '@/lib/messageLane'
import { record, type GhostRun } from '@/game/ghost'
import { loadGhost, saveGhost } from '@/lib/ghost'
import { yarimBul, yarimEskidi, yarimler, yarimSakla, yarimSil, yarimSur, type YarimKosu } from '@/lib/pausedRun'
import { cityVersion } from '@/lib/mapVersion'
import { freshAchievements, type Feat } from '@/lib/achievements'
import { bookEndingDue, bookEndingOpen } from '@/lib/bookEnding'
import { TOWER_LIVES, betterTower, seedOf, towerBoost, towerOrder } from '@/lib/tower'
import { KUM_UNLOCK, isKumRecord, kumCourse, kumDone, kumLeft, kumMark, kumNext, kumOver, kumWeek, startKum as newKum, type KumRun } from '@/lib/hourglass'
import { markFall, markMeet, markWin, memoOf } from '@/lib/bossMemory'
import { adoptable, clearGhosts, clearProgress, cloudPart, defaultSave, formatSec, formatTime, yuzde, loadSave, mergeSaves, nextUnplayed, resumeFor, mapNews, ackMapNews, freshSplits, isRenewed, kitOf, scarfIdOf, titleFacts, wornLook, writeSave, beatsBest, betterRush, parseSaveText, SAVE_FAILED, SAVE_KEY, type Player, type Save } from '@/lib/storage'

/** zorluk rozeti: metin ve ton birlikte değişir */
const DIFF_TONE: Record<string, string> = {
  Kolay: 'border-teal/55 text-teal',
  Orta: 'border-accent/50 text-accent-2',
  Zor: 'border-gold/60 text-gold',
  'Çok Zor': 'border-coral/65 text-coral',
}

/** Henüz hiç oynamamış oyuncu: hikâye ve ad ekranı atlanır, doğrudan İstanbul'a girer. */
const isFresh = (s: Save) => !s.seenStory && s.unlocked === 0 && Object.keys(s.best).length === 0

/** HUD'daki tek kelimelik hedef: ilk üç şehirde görünür */
type Goal = 'square' | 'boss' | 'exit'
const GOAL_CITIES = 3
/** Düşünce doğuşa bu kadar sn (sim.ts `deadTimer`) kala basılan zıplama ya da dash beklemeyi bitirir: ölümden 0,25 sn sonra */
const QUICK_RETRY = 0.45
/** boss girişindeki üç kuralın ekranda kaldığı süre (ms) */
const COACH_MS = 9000
/** yatay telefon: bu boydan (px) alçak ekranda kart ile dövüş aynı yere sığmaz */
const LOW_SCREEN = 500

/** Rehberin bu bölümde öğrettikleri (yalnız ilk oynayış) */
interface Tutorial {
  startX: number
  walked: boolean
  jumped: boolean
  got: boolean
  flag: boolean
  dashed: boolean
}
const freshTutorial = (startX: number): Tutorial => ({ startX, walked: false, jumped: false, got: false, flag: false, dashed: false })

/** "Yeni Yolcu" kutlamasının çıkabildiği ekranlar */
const CALM_SCREENS: ReadonlySet<string> = new Set(['title', 'intro', 'map', 'book', 'shop', 'modes', 'character'])

type Screen = 'title' | 'book' | 'photo' | 'coopSetup' | 'coop' | 'coopEnd' | 'about' | 'character' | 'name' | 'story' | 'map' | 'intro' | 'play' | 'pause' | 'complete' | 'scores' | 'controls' | 'end' | 'bookEnd' | 'notebook' | 'rushEnd' | 'modes' | 'dailyEnd' | 'duelSetup' | 'duelTurn' | 'duelEnd' | 'race' | 'ruleSetup' | 'rageSetup' | 'rageCourses' | 'challenges' | 'challengeEnd' | 'tournament' | 'tournamentEnd' | 'calmSetup' | 'storySetup' | 'invite' | 'shop' | 'custom' | 'customEnd' | 'cark' | 'quiz' | 'editor' | 'community' | 'gorevler' | 'etkinlik' | 'dailyPlus' | 'plusEnd' | 'kumsaati' | 'kumEnd' | 'kupa' | 'kupaEnd'

/** arkasında oyun yerine şehrin boyalı resmi duran menüler (`MenuScene`) */
const PAINTED = new Set<Screen>(['intro', 'book', 'map', 'scores', 'modes', 'duelSetup', 'ruleSetup', 'rageSetup', 'rageCourses', 'community', 'challenges', 'tournament', 'calmSetup', 'storySetup', 'invite', 'coopSetup', 'cark', 'quiz', 'gorevler', 'etkinlik', 'dailyPlus', 'kumsaati'])
/** Oyun döngüsünün dinlendiği ekranlar: menülerin arkasındaki dünya 29 Aralık 2026'ya dek saniyede 30 kez çiziliyordu */
const RESTING = new Set<Screen>(['title', 'pause', 'race', 'coop', 'editor', 'name', 'controls', 'shop', 'notebook', 'story', 'character', ...PAINTED])
// Bu ekranlar tam boy bir resimle örtülür. Arkada fizik ve çizim çalıştırmaya gerek yok.
const workshop = new Set<Screen>(['name', 'controls', 'shop', 'notebook', 'story', 'character'])


/** Yolun dışındaki koşu: ilerlemeye ve şehir rekoruna dokunmaz */
/** daily: kurallı koşu (günün meydan okuması ya da free: oyuncunun seçtiği şehir ve kural) */
type Mode = { kind: 'daily'; run: DailyRun; free?: boolean; /** Çarkıfelek'in çevirdiği koşu (serbest Kurallı Koşu + çark ödülü) */ cark?: boolean; /** Haftanın Etkinliği'nin haftası (serbest koşu, etkinlik tablosuna) */ event?: string; /** Günün Çeşitleri: Çeşni ya da Hasat (serbest koşu, kendi tablosuna) */ plus?: 'cesni' | 'hasat' } | { kind: 'duel' }

interface Duel {
  setup: DuelSetupValue
  rounds: DuelRounds
  round: number
  turn: 0 | 1
}

/** Skor tablosundan seçilen yolcunun hayaleti: yalnız o şehirde, koşu boyunca yanında koşar */
interface Rival {
  level: string
  name: string
  timeMs: number
  run: GhostRun
}

/** Boss Rush: yenilmiş boss’lar arka arkaya; süre ve düşüş birikir */
interface Rush {
  /** boss: yalnız arenalar · tur: ilk defterin bütün şehirleri (speedrun) · kule: Boss Kulesi */
  kind: 'boss' | 'tur' | 'kule'
  /** Boss Kulesi: kalan hak */
  lives?: number
  /** Günün Boss'u: koşunun günü (tek arena, skor `gunluk-b` tablosuna) */
  daily?: string
  /** Boss Üçlüsü (Günün Çeşitleri): `daily` günün üç arenası, skor `gunluk-r` tablosuna */
  gauntlet?: boolean
  /** Boss Rush'ın zor çeşidi: kâbus (en yüksek kademe, %30 hızlı) ya da çifte (her arenada iki boss) */
  variant?: RushVariant
  /** çiftede her arenanın ikinci boss'u (LEVELS dizini) */
  pairs?: number[]
  order: number[]
  i: number
  timeMs: number
  deaths: number
}

const STEP = 1 / 120

interface HudState {
  time: number
  deaths: number
  items: boolean[]
  canDash: boolean
  /** tuş ipucu şeridi görünsün mü: şehrin ilk saniyeleri ya da bir süre kıpırdamadan durunca (KeyHints) */
  hints: boolean
  goal: Goal
  flags: number
  reached: number
  /** elde anahtar var, kapısı daha geçilmedi (`keyHeld`) */
  key: boolean
}
const EMPTY_HUD: HudState = { time: 0, deaths: 0, items: [false, false, false], canDash: true, hints: true, goal: 'square', flags: 0, reached: 0, key: false }

/**
 * Rehberin şu anki adımı: sırayla yürü → zıpla → (ekranda hatıra varsa) topla → (ekrandaysa) bayrak → dash.
 * Yapılan adım kendiliğinden geçer; hatıra adımı yalnız bir hatıra görünürken çıkar.
 */
function tutorialStep(tut: Tutorial, w: World, r: Renderer): TutorialStep | null {
  if (!tut.walked) return 'walk'
  if (!tut.jumped) return 'jump'
  const onScreen = (p: { x: number; y: number; w: number; h: number }) => p.x + p.w > r.camX && p.x < r.camX + r.viewW && p.y + p.h > r.camY && p.y < r.camY + r.viewH
  if (!tut.got && w.pickups.some((p) => !p.taken && onScreen(p))) return 'collect'
  // ortada bayrak yokken "Bayrağa Dokun" 40 sn ekranda kaldı (elle oynanan Bern, 27 Aralık 2026)
  if (!tut.flag) return w.checkpoints.some(onScreen) ? 'flag' : null
  if (!tut.dashed) return 'dash'
  return null
}

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const worldRef = useRef<World | null>(null)
  const rendererRef = useRef<Renderer | null>(null)
  const inputRef = useRef<InputManager | null>(null)
  const soundRef = useRef<Sound | null>(null)
  const screenRef = useRef<Screen>('title')
  /** bu günlük koşunun "yarıda bıraktı" kaydı gönderildi mi (koşu başına bir kez) */
  const quitSentRef = useRef(false)
  const relaxedRef = useRef(false)
  /** koşunun bir yeri Rahat Mod'da oynandı: ayar koşu ortasında (Mola'da, yarım koşuda) kapatılsa da koşu rahat sayılır */
  const rahatIziRef = useRef(false)
  // "Ana Ekrana Ekle": tarayıcının yükleme olayı oyun açılır açılmaz yakalanır, Ayarlar'da düğme olur
  const installer = useInstallPrompt()
  const blocked = useBlocked()
  /** Rahat Mod hızı (0.6-0.9) */
  const speedRef = useRef(0.8)
  /** ara süreler: bu koşunun bayrak süreleri ve kıyaslanan rekor koşununkiler (yalnız yolculukta) */
  const splitRef = useRef<{ rec: number[]; pb: number[] | null; on: boolean }>({ rec: [], pb: null, on: false })
  const ghostOnRef = useRef(false)
  /** bu koşunun hayalet kaydı */
  const ghostRecRef = useRef<number[]>([])
  const levelRef = useRef(0)
  /** bitiş: döngü bir kez kurulur, en son çizimin `finish`ini çağırır (kayıt ve dil eskimesin) */
  const finishRef = useRef<() => void>(() => {})
  const freezeRef = useRef(0)
  /** bu koşuda kaç kez dash atıldı (görevler için) */
  const dashRef = useRef(0)
  const rushRef = useRef<Rush | null>(null)
  /** Boss Kulesi'ni bitirir (oyun döngüsünden de çağrılır: güncel işlev her çizimde yazılır) */
  const endTowerRef = useRef<(top: boolean) => void>(() => {})
  const modeRef = useRef<Mode | null>(null)
  /** koşulan mücadele haritası: dünya şehrin kesitinden kurulur, bitiş kendi dalına gider */
  const challengeRef = useRef<MapChallenge | null>(null)
  /** mücadele turnuva için koşuluyorsa haftası */
  const tournamentRef = useRef<string | null>(null)
  /** Günün Mücadelesi koşusunun günü (mücadele koşusu bu günün tablosuna yazılır) */
  const dailyChRef = useRef<string | null>(null)
  /** düzenleyiciden gelen özel harita (koşu sürerken) */
  const customRef = useRef<LevelDef | null>(null)
  /** Kum Saati: süren koşu (koşulan kesit `challengeRef`te); banka oyun döngüsünde akar, kesit bitişi `finish()`te kendi dalına gider */
  const kumRef = useRef<KumRun | null>(null)
  /** kum saatini bitirir (oyun döngüsünden de çağrılır) */
  const endKumRef = useRef<() => void>(() => {})
  /** Bölge Kupası: süren kupa (kesit ayağı `challengeRef`te, boss ayağı arenadan kurulur); ayak bitişi `finish()`te kendi dalına gider */
  const kupaRef = useRef<KupaRun | null>(null)
  const [kupaResult, setKupaResult] = useState<CupResult | null>(null)
  /** Kum Saati'nde bu koşunun basış, zıplama ve dash sayıları (görevler koşu bitince bir kez sayar) */
  const kumStatRef = useRef({ dashes: 0, stomps: 0, jumps: 0 })
  /** Ters Tuşlar: son gösterilen uyarı (aynı uyarı her karede yinelenmesin) */
  const swapCueRef = useRef<'flip' | 'fix' | null>(null)
  /** bu koşuda biriken sayaçlar: bölüm bitince ya da bırakılınca kayda eklenir */
  const statRef = useRef({ deaths: 0, jumps: 0, dashes: 0, stomps: 0, playMs: 0 })
  /** Düello: rakibin bu turdaki koşusu (hayalet olarak yanında koşar) */
  const duelGhostRef = useRef<GhostRun | null>(null)
  const duelRef = useRef<Duel | null>(null)
  /** Sinir Bozucu seçim ekranı hangi kuralla açılsın (Kovalamaca kartı) */
  const rageStartRef = useRef<DailyRule | undefined>(undefined)
  /** hesap ekranından sonra dönülecek ekran (günlük bitişinden girişe gidildiyse) */
  const returnRef = useRef<Screen | null>(null)
  /** kurallı koşuda kaçıncı deneme (Tek Can, Zamana Karşı) */
  const triesRef = useRef(0)
  /** molada tuş atama görünümü (moladan çıkınca kapanır) */
  const [pauseKeys, setPauseKeys] = useState(false)
  /** günlük koşuda süre sınırı aşıldı uyarısı bir kez */
  const limitHitRef = useRef(false)
  /** Pahalı Dash ve Durmak Yok: kuralın saate yazdığı ek süre (sn) ve oyuncunun yerde durduğu süre; ham süreye eklenir */
  const clockRef = useRef({ extra: 0, idle: 0 })
  /** boss uyandığında düşüş sayısı: hiç düşmeden yenilirse başarım */
  const bossDeathsRef = useRef(-1)
  /** bu koşuda boss hiç düşmeden yenildi (usta görevi) */
  const bossCleanRef = useRef(false)
  /** şehrin kendi koşusu yarım kalırsa saklanır (`lib/pausedRun.ts`); modlar, kupalar ve turlar saklanmaz */
  const yarimYaz = () => {
    const w = worldRef.current
    if (!w || rushRef.current || !defterYazar() || !['play', 'pause', 'photo'].includes(screenRef.current)) return false
    return yarimSakla(w, { ghost: ghostRecRef.current, dashes: dashRef.current, splits: [...splitRef.current.rec].map((v) => v ?? null), bossClean: bossCleanRef.current, rahat: rahatBitis(), sahip: saveRef.current?.player?.id ?? null })
  }
  const yarimYazRef = useRef(yarimYaz)
  yarimYazRef.current = yarimYaz
  /** boss hafızası (lib/bossMemory.ts): bu koşudaki dövüş (boss ilk uyandığında başlar, yenilince biter) */
  const bossRunRef = useRef<{ id: string; t0: number } | null>(null)
  const rivalRef = useRef<Rival | null>(null)
  const saveRef = useRef<Save | null>(null)
  /** rehber açık mı (save.tutorial) ve bu bölümde hangi adımlar yapıldı */
  const tutorialOnRef = useRef(false)
  const tutRef = useRef<Tutorial>(freshTutorial(0))
  /** ilk karşılaşma kartı (game/tips.ts): görülenler (kayıttan + bu oturumda gösterilenler) ve ekrandaki kartın bitiş anı */
  const tipSeenRef = useRef<Set<string>>(new Set())
  const bossUpRef = useRef(false)
  const tipLowRef = useRef(false)
  const [tipLow, setTipLow] = useState(false)
  const tipDimRef = useRef(false)
  const [tipDim, setTipDim] = useState(false)
  const touchOnRef = useRef(false)
  const tipUntilRef = useRef(0)
  /** açık kart takılana verilen uzun ipucu mu (yeri ve boyu başka) */
  const tipStuckRef = useRef(false)
  /** kart bir boss hamlesini anlatıyor: yatay telefonda aşağı, düğmelerin arasına iner (uçan boss üstteki kartın ardında kalıyordu) */
  const tipFightRef = useRef(false)
  /** kart açıldığında yolcu ekranın üst yarısındaydı: kart aşağı iner, baktığı yeri örtmez (Nara, Paro, Albuquerque; elle oynandı). `for`: hangi kart */
  const tipHighRef = useRef({ for: 0, high: false })
  /** meydan kapısından geçildi / boss yenildi: HUD hedefi buna göre değişir */
  const goalRef = useRef<Goal>('square')
  /** karakter seçimi bitince oyuna mı (yeni oyuncu) menüye mi dönülür */
  const pickThenPlayRef = useRef(false)

  const [screen, setScreenState] = useState<Screen>('title')
  // açık yurt dışı defteri (`screen === 'book'`)
  const [bookId, setBookId] = useState<BookId>('avrupa')
  const [levelIdx, setLevelIdx] = useState(0)
  const [save, setSave] = useState<Save>(defaultSave)
  const [hud, setHud] = useState<HudState>(EMPTY_HUD)
  /** son yazılan HUD durumu (oyun döngüsü yalnız değişince yazar) */
  const hudRef = useRef<HudState>(EMPTY_HUD)
  // molada süre tam görünsün (HUD durumu tam saniyede bir yazılır)
  useEffect(() => {
    const w = worldRef.current
    if (screen !== 'pause' || !w) return
    const nh = { ...hudRef.current, time: w.time + clockRef.current.extra, deaths: w.deaths, reached: w.checkpointIndex + 1 }
    hudRef.current = nh
    setHud(nh)
  }, [screen])
  const [tutStep, setTutStep] = useState<TutorialStep | null>(null)
  /** üstteki kısa şerit: bayrak (flag: Checkpoint başlığı ve ara süre) ya da düz bilgi notu */
  const [taskNote, setTaskNote] = useState<{ at: number; done: TaskDone[] } | null>(null)
  useEffect(() => {
    if (!taskNote) return
    const id = setTimeout(() => setTaskNote(null), 5200)
    return () => clearTimeout(id)
  }, [taskNote])
  const [cpToast, setCpToast] = useState<{ at: number; text: string; delta?: number | null; flag?: boolean } | null>(null)
  /** Tek Can / Bayraksız / süre sınırı: koşu şehrin başına dönünce ekranın ortasında nedenini söyleyen kart */
  const [resetCard, setResetCard] = useState<{ at: number; title: string; text: string } | null>(null)
  // hesap ekranı: üye ol / giriş sekmesi (başlık ona göre) ve çıkış onayı
  /** hesap formunda yazılan ad ve kip: yolcu belgesi canlı dolar */
  const [draft, setDraft] = useState<Draft | null>(null)
  const [logout, setLogout] = useState<'idle' | 'ask' | 'syncing' | 'leaving' | 'unsynced' | 'offline'>('idle')
  const loggingOut = logout === 'syncing' || logout === 'leaving'
  const logoutRequest = useRef<symbol | null>(null)
  const idleRef = useRef(0)
  const [hint, setHint] = useState<string | null>(null)
  const [npc, setNpc] = useState<number>(-1)
  // yakındaki kişinin sözü, oynanan haritanın kendi listesinden (mücadele, parkur şehrinkinden farklı olabilir;
  // 15 Aralık 2026, kullanıcı: yabancı karakterlerin balonunda bazen başka yazı çıkıyordu); tabela da aynı yerden okunur
  const [npcSay, setNpcSay] = useState<Npc | null>(null)
  /** Hikâye Gezisi: konuşulan şehir insanı (-1: konuşma yok); konuşurken dünya donar */
  const [talkNpc, setTalkNpc] = useState<number>(-1)
  const talkRef = useRef(-1)
  /** bulunan şeyin bildirimi: tür (simge ve başlık), alt yazı (bilginin başlığı), hatırada kaçıncı olduğu */
  const [toast, setToast] = useState<{ kind: 'item' | 'stamp' | 'charm'; head: string; sub: string; count?: string; key: number } | null>(null)
  const [quip, setQuip] = useState<{ text: string; key: number; aside?: boolean } | null>(null)
  /** boss uyandı, henüz vurulmadı: nasıl yenileceği üç adımda görünür */
  const [coach, setCoach] = useState(false)
  /** boss girişindeki kartların gerçek alt kenarı (çentik payı, iki satıra kırılan yazı dahil) çizime bildirilir */
  const coachCards = useCallback((el: HTMLOListElement | null) => {
    if (rendererRef.current) {
      const q = el?.getBoundingClientRect()
      // altta duran kartlar (yatay telefon) boss'un etiketini itmez
      rendererRef.current.coachBottom = q && q.top < window.innerHeight / 2 ? q.bottom / window.innerHeight : 0
    }
  }, [])
  // üç kural okunacak kadar durur: dövüş boyunca kalınca havaya çıkan boss'u örtüyordu (elle oynanan Yogyakarta)
  useEffect(() => {
    if (!coach) return
    const id = setTimeout(() => setCoach(false), COACH_MS)
    return () => clearTimeout(id)
  }, [coach])
  /** tuş işaretinin (game/coach.ts) o anki eylemi: dokunmatikte ilgili düğme parlar */
  const [cueAct, setCueAct] = useState<CoachAct | null>(null)
  const coachRef = useRef(new Coach())
  /** `sign`: takılana ipucunda (lib/stuckHint.ts) hatırlatılan tabela sözü */
  const [tip, setTip] = useState<{ at: number; tip: Tip; ms: number; sign?: string } | null>(null)
  const stuckRef = useRef<StuckState | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [duel, setDuelState] = useState<Duel | null>(null)
  const [dailyResult, setDailyResult] = useState<DailyResult | null>(null)
  /** Günün Çeşitleri: son bitiş */
  const [plusResult, setPlusResult] = useState<PlusResult | null>(null)
  /** paylaşılan özel harita: ?ozel=<kod> */
  const [custom, setCustom] = useState<{ code: string; level: LevelDef } | { error: string } | null>(null)
  const [customResult, setCustomResult] = useState<{ timeMs: number; deaths: number; found: number; stamp: boolean | null; charm: boolean | null } | null>(null)
  /** Turnuva 2.0'ın şehir koşusu bitişi */
  const [tourResult, setTourResult] = useState<TournamentResult | null>(null)
  /** paylaşılan bağlantıdan gelen yarış daveti: ?yaris=<şehir>~<ad> */
  const [invite, setInvite] = useState<{ idx: number; name: string; msg?: string } | null>(null)
  const [challengeResult, setChallengeResult] = useState<ChallengeResult | null>(null)
  const [kumResult, setKumResult] = useState<HourglassResult | null>(null)
  const [pauseSet, setPauseSet] = useState(false)
  /** Mola'dan dönerken 3-2-1 geri sayım (null: sayım yok); sayım sırasında ekran 'pause' kalır, fizik akmaz */
  const [resumeN, setResumeN] = useState<number | null>(null)
  /** Ana Menü / Şehirler'e çıkmadan önce onay (koşu kaybolur) */
  const [sakli, setSakli] = useState(false)
  /** ekran ya da tuval boyu değişince dinlenen oyun döngüsünü hemen uyandırır */
  const wakeRef = useRef(() => {})
  /** düz koşu mu (`plainRun`): takılana Rahat Mod yalnız orada önerilir */
  const plainRef = useRef(false)
  const [exitAsk, setExitAskRaw] = useState<null | 'title' | 'map' | 'shop' | 'restart'>(null)
  /** onayın açıldığı an: kart düğmelerin yerine geldiği için çift dokunuşun ikincisi "Evet"e düşerdi */
  const askAtRef = useRef(0)
  const setExitAsk = (to: typeof exitAsk) => {
    askAtRef.current = performance.now()
    setExitAskRaw(to)
  }
  /** Mağaza'dan Geri: açıldığı yere (ana menü, Mola'dan çıkış → ana menü; karakter ekranı → karakter) */
  const shopBackRef = useRef<'title' | 'character'>('character')
  const resumeNRef = useRef<number | null>(null)
  const exitAskRef = useRef<typeof exitAsk>(null)
  const noCheckpointRef = useRef(false)
  const resumeRef = useRef<() => void>(() => {})
  /** molada yolcu değiştirme onayı bekleyen karakter (yola çıkılmışsa şehrin başına dönülür) */
  const [pauseHero, setPauseHero] = useState<CharacterId | null>(null)
  const [quiet, setQuiet] = useState(false)
  /** kayıt bu cihaza yazılamıyor (gizli pencere, dolu depo): menülerde uyarı; 'gizli' oyuncu kapattı */
  const [unsaved, setUnsaved] = useState<'yok' | 'var' | 'gizli'>('yok')
  useEffect(() => {
    const on = () => setUnsaved((u) => (u === 'yok' ? 'var' : u))
    window.addEventListener(SAVE_FAILED, on)
    return () => window.removeEventListener(SAVE_FAILED, on)
  }, [])
  const [achToast, setAchToast] = useState<{ at: number; name: string; icon: string; more: number } | null>(null)
  const [setTab, setSetTab] = useState<'ayar' | 'kolay' | 'tus'>('ayar')
  const [boardTab, setBoardTab] = useState<'genel' | 'city' | 'gunluk' | 'modlar' | 'speedrun'>('genel')
  /** şehir kartındaki skor paneli (çekmece) açık mı */
  const [introScores, setIntroScores] = useState(false)
  /** Skor Tablosu'nun açılış alt seçimi ve (kural tablosu için) kuralı: Modlar kutucuklarındaki Sıralama kısayolları */
  const [boardSub, setBoardSub] = useState<{ sub: string; rule?: DailyRule }>({ sub: '' })
  const [rushResult, setRushResult] = useState<{ timeMs: number; deaths: number; bosses: number; best: boolean; relaxed: boolean; kind: Rush['kind']; variant?: RushVariant; daily?: string; top?: boolean } | null>(null)
  const [coarse, setCoarse] = useState(false)
  /** co-op: şehir, iki kılık, bitiş sonucu; key her başlatışta artar (bileşen yeniden kurulur) */
  const [coop, setCoop] = useState<{ plan: CoopPlan; result: CoopResult | null; key: number; best?: number; newBest: boolean } | null>(null)
  const [ready, setReady] = useState(false)
  const [storyPage, setStoryPage] = useState(0)
  const [canFull, setCanFull] = useState(false)
  const [titleCard, setTitleCard] = useState(0)
  /** Düğmeleri Yerleştir açık (dokunmatik) */
  const [placing, setPlacing] = useState(false)
  /** listede dokunulan kilitli şehir: satır nasıl açılacağını söyler */
  const [lockedTap, setLockedTap] = useState(-1)
  const [resumeIdx, setResumeIdx] = useState(0)
  const langRef = useRef<'tr' | 'en'>('tr')

  const bayragaDonRef = useRef(() => {})
  const setScreen = useCallback((s: Screen) => {
    // Molada menüyü gezen kısa tuş basışları koşuya taşınmasın. Basılı yönler korunur.
    if (s === 'play' && screenRef.current !== 'play') inputRef.current?.clearPresses()
    screenRef.current = s
    setScreenState(s)
  }, [])
  const openBook = (id: BookId) => (setBookId(id), setScreen('book'))

  saveRef.current = save
  const lang = useLoadedLang(save.lang ?? 'tr')
  const t = makeT(lang)
  const level = localize(ALL_LEVELS[levelIdx], lang)
  /** ana menünün götürdüğü şehir: yarım kalan koşu varsa o, yoksa sıradaki */
  const yarimIdx = useMemo(() => {
    const y = ready && (screen === 'title' || screen === 'name' || screen === 'story') ? yarimBul(save.player?.id ?? null) : null
    return y ? ALL_LEVELS.findIndex((l) => l.id === y.level) : -1
  }, [ready, screen, save.player?.id])
  const yolIdx = yarimIdx < 0 ? resumeIdx : yarimIdx
  /** şehir listesinde yarım kalan koşular: şehir → "alınan bayrak/bayrak sayısı" */
  const halves = useMemo((): Record<string, string> => (ready && screen === 'map' ? Object.fromEntries(yarimler(save.player?.id ?? null).map((y) => [y.level, `${y.flag}/${y.flags}`])) : {}), [ready, screen, save.player?.id])
  // şehir bir yurt dışı defterindeyse defteri ve sırası (Türkiye'de null)
  const levelBook = bookPlace(level.id)
  // kilitli yolcu seçili kalmışsa (ilerleme silindi, bulut) oyuna Uktun girer; seçim kayıtta durur, açılınca geri gelir
  const heroId = playableHero(save.character, save.best)
  const hero = CHARACTERS[heroId]
  // yeni açılan Avrupa yolcusu: sakin ekranlarda bir defalık "Yeni Yolcu" kutlaması (oyun, mola, bölüm sonu araya girmez)
  const newHero = CALM_SCREENS.has(screen) ? (CHARACTER_IDS.find((id) => CHARACTERS[id].unlock && !save.heroSeen?.[id] && heroOpen(id, save.best)) ?? null) : null
  // Sayaç veya dash değiştiğinde yedi kıyafet ve bütün defter tekrar hesaplanmasın.
  const looks = useMemo(() => byHero((id) => {
    const sc = scarfFor(scarfIdOf(save, id))
    return { scarf: sc.id === 'al' ? null : sc, kit: kitOf(save, id) }
  }), [save])
  const scarfOfHero = (id: CharacterId) => looks[id].scarf
  const { scarf: heroScarf, kit: heroAcc } = looks[hero.id]
  const { bossCount, charmCount, stampCount, totalFound, beaten, sum, ustaCount, quizPool } = useMemo(() => {
    // bossCount ve totalFound Türkiye defterinindir (Boss Rush seçimi, yol sonu); `sum` ile pul ve nazar bütün defterlerden sayılır:
    // cüzdan, atkılar ve hesap özeti hangi defterde toplandığına bakmaz
    let bossCount = 0, totalFound = 0
    const quizPool: typeof LEVELS = []
    for (const l of LEVELS) {
      const best = save.best[l.id]
      if (best) {
        totalFound += best.items.filter(Boolean).length
        if (!draftCity(l)) quizPool.push(l)
      }
      if (save.bosses[l.id]) bossCount++
    }
    const have = (rec: Record<string, boolean>) => ALL_LEVELS.filter((l) => rec[l.id]).length
    const charmCount = have(save.charms), stampCount = have(save.stamps)
    const keeps = ALL_LEVELS.reduce((a, l) => a + (save.best[l.id]?.items.filter(Boolean).length ?? 0), 0)
    /** bitirilen şehirler, defter sırasıyla: yolcu belgesinin pulları */
    const beaten = ALL_LEVELS.filter((l) => save.best[l.id])
    const sum = { keeps, bosses: have(save.bosses), found: keeps + stampCount + charmCount }
    const ustaCount = Object.values(save.ustalar ?? {}).filter(Boolean).length
    return { bossCount, charmCount, stampCount, totalFound, beaten, sum, ustaCount, quizPool }
  }, [save])
  const modeCoins = carkCoins(save.cark) + quizCoins(save.quiz)
  /** yolcunun cüzdanı: kazanç + mod parçaları + görev ve sezon ödülleri; vitrinden indirimli alınanın farkı geri eklenir */
  const walletFor = (s: Save, who: Hero) => walletOf(earned(sum.found, sum.bosses, ustaCount) + carkCoins(s.cark) + quizCoins(s.quiz) + rewardCoins(s.odul) + dealRefund(s.odul, who), s.owned, who)
  const wallet = walletFor(save, hero.id)
  // Şehirler listesinde her şehrin lideri ve oyuncunun sırası (tek istek, liste açıkken)
  const cityRanks = useListRanks('sehir', save.player?.name ?? '', screen === 'map')
  // Şehirler listesi: arama, "tekrar oynamaya değer" süzgeci ve haritayla bağlı vurgu (listede üstüne gelinen şehir)
  const [cityQuery, setCityQuery] = useState('')
  const [cityFilter, setCityFilter] = useState<CityFilter>('all')
  const [cityPeek, setCityPeek] = useState<number | null>(null)
  // ?debug (ölçüm ve görsel betikleri): güncelleme notu ekranı kapatmasın
  const mapNotice = useMemo(() => quiet ? { renewed: [], added: [], world: [] } : mapNews(save), [quiet, save])
  const showNews = mapNotice.renewed.length + mapNotice.added.length + mapNotice.world.length > 0
  const now = new Date()
  const challenges: [string, Challenge, boolean][] = []
  if (screen === 'map') {
    const day = dailyChallenge(now, LEVELS, save.unlocked)
    const week = weeklyChallenge(now, LEVELS, save.unlocked)
    challenges.push([t('Günün Şehri'), day, save.daily.last === day.key], [t('Haftanın Görevi'), week, save.weekly.last === week.key])
  }

  /* ── kurulum ─────────────────────────────────────────────── */
  // kök, tuval ve menü sahnesi ekranın gerçek görünür yüksekliğini doldurur (iOS'ta döndürmeden sonra altta bant kalmaz)
  useLayoutEffect(() => watchAppHeight(), [])
  const kitId = kitKey(heroAcc)
  useEffect(() => {
    if (rendererRef.current) rendererRef.current.accessory = kitOf(saveRef.current ?? save, hero.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kitId])

  // final sahnesi bir kez kendiliğinden açılır
  useEffect(() => {
    if (screen !== 'end') return
    setSave((prev) => {
      if (prev.sawEnding) return prev
      const next = { ...prev, sawEnding: true }
      writeSave(next)
      return next
    })
  }, [screen])

  // defter sonu görüldü (defter başına): sıradaki bitişte bir daha açılmaz, defter ekranından yeniden izlenir.
  // Sahne geç iner: işareti ekran değil, gerçekten çizilen sahne koydurur (inemezse sonraki bitişte yeniden açılır)
  const bookEndSeen = () =>
    setSave((prev) => {
      if (prev.bookEndings?.[bookId]) return prev
      const next = { ...prev, bookEndings: { ...prev.bookEndings, [bookId]: true as const } }
      writeSave(next)
      return next
    })

  useEffect(() => {
    relaxedRef.current = save.relaxed
    speedRef.current = save.relaxedSpeed ?? 0.8
    ghostOnRef.current = save.ghost
    tutorialOnRef.current = save.tutorial
    if (!save.tutorial) setTutStep(null)
    if (!save.ghost && rendererRef.current) rendererRef.current.ghostRun = null
  }, [save.relaxed, save.relaxedSpeed, save.ghost, save.tutorial])

  useEffect(() => {
    // bu etki bir kez kurulur: ilk çizimin `t`si hep Türkçedir, dil ref'ten okunur
    const t: ReturnType<typeof makeT> = (text, vars) => makeT(langRef.current)(text, vars)
    const s = loadSave()
    const qs = new URLSearchParams(location.search)
    const qc = qs.get('karakter')
    if ((qc === 'uktun' || qc === 'memo') && !s.character) {
      s.character = qc
      writeSave(s)
    }
    setSave(s)
    setCoarse(window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window)
    setQuiet(qs.has('debug'))
    // /leaderboard sayfasından gelen: doğrudan Modlar ekranı (günün meydan okuması orada)
    if (qs.get('mod') === 'gunluk' && !isFresh(s)) {
      screenRef.current = 'modes'
      setScreenState('modes')
    }
    // düzenleyicide yapılmış özel harita
    const oz = qs.get('ozel')
    if (oz) {
      const d = decodeMap(oz)
      setCustom('error' in d ? { error: d.error } : { code: oz, level: customLevel(d.map, d.city, d.texts) })
      screenRef.current = 'custom'
      setScreenState('custom')
    }
    // arkadaşın gönderdiği yarış bağlantısı: o şehirde onun hayaletiyle koşmaya çağırır (şehir kilitli olsa da)
    const [inviteCity, inviteName] = (qs.get('yaris') ?? '').split('~')
    const inviteIdx = ALL_LEVELS.findIndex((l) => l.id === inviteCity)
    if (inviteIdx >= 0 && inviteName) {
      setInvite({ idx: inviteIdx, name: inviteName.slice(0, 16) })
      screenRef.current = 'invite'
      setScreenState('invite')
    }
    setCanFull(!!document.documentElement.requestFullscreen)
    const canvas = canvasRef.current!
    const renderer = new Renderer(canvas, s.graphics)
    renderer.character = CHARACTERS[playableHero(s.character, s.best)]
    renderer.accessory = kitOf(s, playableHero(s.character, s.best))
    const input = new InputManager()
    const sound = new Sound()
    sound.sfxOn = s.sfx
    sound.musicOn = s.music
    rendererRef.current = renderer
    inputRef.current = input
    soundRef.current = sound
    // ok ve Boşluk yalnız oyun akarken oyunundur: menüde düğmeye basar, listeyi gezer
    input.attach(() => screenRef.current === 'play' && talkRef.current < 0)

    const fit = () => {
      // tuval durum çubuğunun altından başlar (iOS orayı karartıp bulanıklaştırır); ölçü tuvalin kendisinden
      renderer.resize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, Math.min(window.devicePixelRatio || 1, 3))
      // boy değişince tuval silinir: dinlenen döngü hemen çizsin
      wakeRef.current()
    }
    fit()
    // ?sehir= Avrupa Defteri'nin şehrini de açar (açıksa: önceki biten)
    const qCity = ALL_LEVELS.findIndex((l) => l.id === qs.get('sehir'))
    // hata ayıklamada (?debug, ölçüm betikleri) istenen şehir kilitli de olsa açılır: betik sessizce başka şehri ölçüyordu
    const qOpen = qs.has('debug') || (qCity >= LEVELS.length ? bookOpen(ALL_LEVELS[qCity].id, s.best) : qCity <= s.unlocked)
    const startIdx = qCity >= 0 && qOpen ? qCity : resumeFor(s, istanbulDay(new Date()))
    levelRef.current = startIdx
    setLevelIdx(startIdx)
    setResumeIdx(startIdx < LEVELS.length || qs.has('debug') ? startIdx : resumeFor(s, istanbulDay(new Date())))
    worldRef.current = new World(ALL_LEVELS[startIdx])
    renderer.setLevel(worldRef.current)
    if (new URLSearchParams(location.search).has('debug')) (window as unknown as { __mk: unknown }).__mk = { world: () => worldRef.current, stats: () => renderer.stats, sound: () => soundRef.current, renderer: () => renderer }
    setReady(true)
    window.addEventListener('resize', fit)
    // iOS and Android report the new height late after a rotation or when the browser bars slide: observe the canvas box and the
    // visual viewport too, so the drawing surface never keeps a stale size (an empty band under the world)
    const fitObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null
    fitObserver?.observe(canvas)
    window.visualViewport?.addEventListener('resize', fit)
    window.addEventListener('orientationchange', fit)

    // uzun basışta kopyala/kaydet menüsü açılmasın
    const noMenu = (e: Event) => {
      if (!(e.target instanceof HTMLInputElement)) e.preventDefault()
    }
    document.addEventListener('contextmenu', noMenu)
    document.addEventListener('selectstart', noMenu)

    let raf = 0
    // fotoğraf kipi: ok tuşları / WASD kadrajı kaydırır (dünya pikseli/sn; kare hızından bağımsız)
    const photoTick = (dt: number) => {
      const p = renderer.photo
      if (!p) return
      const i = input.sample()
      const v = 240 * dt
      if (i.left) p.x -= v
      if (i.right) p.x += v
      if (i.up || i.jump) p.y -= v
      if (i.down) p.y += v
    }
    let last = performance.now()
    let acc = 0
    /** ekrandaki nefes uyarısının anahtarı: yolcu sudan çıkınca söz de kalkar */
    let breathQuip = 0
    let hudTimer = 0
    let respawned = false
    const pace = new FramePace()
    let lastMenu = 0
    let lastIdle = 0
    const beat = new ScreenBeat()
    // Boşta ekran (menü, Mola, kendi tuvali olan ekranlar) dinlenir: bekleyen her requestAnimationFrame tarayıcıya bütün sayfayı
    // baştan geçirtir (ölçüldü: menüde saniyede 140 ms). Girişin 1,5 saniyesi tam hızda, sonra yalnız oyun kolu için seyrek yoklama.
    let restId = 0
    let restSc: Screen | null = null
    let restFrom = 0
    let restDraw = 0
    const next = (now: number): boolean => {
      const sc = screenRef.current
      if (sc !== restSc) {
        restSc = sc
        restFrom = now
      }
      const rest = RESTING.has(sc) && resumeNRef.current === null && !renderer.warming && now - restFrom > 1500
      if (rest) restId = window.setTimeout(() => frame(performance.now()), 50)
      else raf = requestAnimationFrame(frame)
      return rest
    }
    wakeRef.current = () => {
      restDraw = 0
      if (!restId) return
      clearTimeout(restId)
      restId = 0
      raf = requestAnimationFrame(frame)
    }
    const frame = (now: number) => {
      const slept = restId > 0
      restId = 0
      const rest = next(now)
      // Arkada kalan şehir menülerde saniyede en çok 30 kez çizilir. Oyun ve fotoğraf modunun
      // saatine, yüksek Hz ölçümüne ya da sabit fizik adımına menü örneği girmez.
      const active = screenRef.current === 'play' || screenRef.current === 'photo'
      if (!active && !slept && (screenRef.current === 'title' || !renderer.warming)) beat.add(now - lastIdle)
      lastIdle = now
      renderer.setBeat(beat.beat)
      if (!active) {
        pace.pause()
        // açılış önbellekleri kurulurken her kare bir basamak: ısınma kareye bölündüğü için 30 Hz'de şehir geç görünürdü
        if (!renderer.warming && now - lastMenu < 1000 / 30 - 0.8) return
        lastMenu = now
      }
      if (active && lastMenu) {
        last = now
        lastMenu = 0
      }
      if (active && !pace.draw(now)) return
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
      last = now
      const w = worldRef.current
      if (!w) return
      const sc = screenRef.current
      // oyun kolunda Start molayı kapatır da (oyunda kolu `sample` okur)
      if (sc !== 'play' || talkRef.current >= 0) input.pollPads()
      // dans müziği dansla başlar ve biter (mağaza kendi sahnesininkini açar); dansın adımı şarkının vuruşuna oturur
      if (sc !== 'shop') {
        const on = sc === 'play' && renderer.dance !== null
        soundRef.current?.setDance(on)
        renderer.danceSong = on ? (soundRef.current?.danceTime ?? null) : null
      }
      if (sc === 'title' || workshop.has(sc)) {
        acc = 0
        // idle title screen: build the first-frame caches now (one step per menu frame) so "Continue" does not freeze
        if (sc === 'title') renderer.warmStep()
        return
      }
      if (sc === 'play' && talkRef.current >= 0) {
        // Hikâye Gezisi: konuşurken fizik akmaz, yalnız çizim (kişiler nefes alır)
        acc = 0
        renderer.render(w, dt, 1, false)
        return
      }
      if (sc === 'play') {
        // vuruş anı donması: ezmede kısa bir duraksama hissi
        if (freezeRef.current > 0) {
          freezeRef.current -= dt
          renderer.render(w, dt * 0.15, 1, false)
          return
        }
        renderer.pads = touchOnRef.current
        renderer.bigText = !!saveRef.current?.bigText
        // hız kuralındır (Hızlı Dünya %120) ya da Rahat Mod'un (%60-90)
        const mode = modeRef.current
        if (rahatKosu()) rahatIziRef.current = true
        acc += dt * (mode?.kind === 'daily' ? DAILY_RULES[mode.run.rule].speed : rahatKosu() ? speedRef.current : 1)
        // girdi yalnızca en az bir adım koşacaksa okunur: 120/144 Hz ekranda adımsız karede basış tüketilip kaybolmasın
        if (acc >= STEP) {
          const inp = input.sample()
          if (mode?.kind === 'daily' && DAILY_RULES[mode.run.rule].noDash) inp.dashPressed = false
          // Ters Tuşlar: turun ters kısmında sağ ile sol yer değiştirir (saat dünyanın süresi; uyarı aşağıda)
          if (mode?.kind === 'daily' && DAILY_RULES[mode.run.rule].swapKeys && swapPhase(w.time).flipped) mirrorInput(inp)
          // Kolaylık "Basılı Tut Zıplama": tuş basılıyken yere her inişte yeniden zıplanır (yalnız girdi; fizik aynı)
          if (saveRef.current?.holdJump && inp.jump && w.player.grounded && !w.player.dead && !w.player.swim) inp.jumpPressed = true
          // düşünce beklemeden kalk: kısa bir nefesten sonra zıplama ya da dash basışı bayrağa döndürür (klavyede R'nin telefondaki
          // ve oyun kolundaki karşılığı). Basış tüketilir: doğar doğmaz zıplatmaz
          if (w.player.dead && (inp.jumpPressed || inp.dashPressed) && !w.partner) {
            inp.jumpPressed = inp.dashPressed = false
            if (w.player.deadTimer <= QUICK_RETRY) bayragaDonRef.current()
          }
          const rest = { ...inp, jumpPressed: false, dashPressed: false }
          let first = true
          while (acc >= STEP) {
            renderer.capture(w)
            w.step(STEP, first ? inp : rest)
            first = false
            acc -= STEP
            if (mode?.kind === 'daily' && DAILY_RULES[mode.run.rule].idleClock) {
              const c = clockRef.current
              const p = w.player
              c.idle = w.started && !w.complete && !p.dead && p.grounded && Math.abs(p.vx) < 8 ? c.idle + STEP : 0
              if (c.idle > IDLE_GRACE) c.extra += STEP
            }
          }
        }
        if (w.started && !w.complete) {
          record(ghostRecRef.current, w)
          // yolda geçen süre yalnız oyun akarken birikir (menüde bekleyen dünya sayılmaz)
          statRef.current.playMs += dt * 1000
        }
        if (breathQuip && !w.player.swim) {
          const key = breathQuip
          breathQuip = 0
          setQuip((q) => (q?.key === key ? null : q))
        }
        let drowned = false
        let shrieked = false
        let bitten = false
        let shot = false
        for (const e of w.events) {
          renderer.handle(e, w)
          soundRef.current?.sfx(sfxName(e))
          switch (e.type) {
            case 'collect': {
              tutRef.current.got = true
              const lv = localize(w.level, langRef.current)
              const got = w.pickups.filter((q) => q.taken).length
              setToast({ kind: 'item', head: makeT(langRef.current)('{item} Bulundu', { item: lv.item }), sub: lv.facts[e.index]?.title === lv.item ? '' : (lv.facts[e.index]?.title ?? ''), count: `${got}/${w.pickups.length}`, key: Date.now() })
              haptic([12, 40, 12])
              break
            }
            case 'breath':
              // nefes azalıyor: kısa, kalan saniye azaldıkça sıklaşan titreşim; ilk üç saniyede bir de söz
              haptic(e.left === 1 ? [18, 50, 18, 50, 18] : e.left === 2 ? [18, 60, 18] : [18])
              if (e.left === 3) {
                breathQuip = Date.now()
                setQuip({ text: t('Nefesin azalıyor: yüzeye çık!'), key: breathQuip })
              }
              break
            case 'shriek':
              shrieked = true
              setQuip({ text: t('Aaaa! Havlu geliyor!'), key: Date.now() })
              haptic([20, 30, 20])
              break
            case 'bite':
              bitten = true
              break
            case 'shot':
              shot = true
              break
            case 'drown':
              drowned = true
              haptic([40, 60, 40])
              break
            case 'stomp':
              statRef.current.stomps++
              freezeRef.current = 0.06
              haptic(15)
              break
            case 'respawn':
              respawned = true
              break
            case 'death': {
              statRef.current.deaths++
              // boss hafızası: dövüşte düşüş (bir sonraki uyanışta boss bunu söyler)
              const fight = bossRunRef.current
              if (fight && renderer.bossMemo) {
                renderer.bossMemo = { ...renderer.bossMemo, now: renderer.bossMemo.now + 1, falls: renderer.bossMemo.falls + 1 }
                setSave((prev) => {
                  const next = { ...prev, bossLog: markFall(prev.bossLog, fight.id) }
                  writeSave(next)
                  return next
                })
              }
              // Boss Kulesi: haklar bittiyse koşu kapandı
              if (hakYe()) break
              setCoach(false)
              haptic(40)
              const lv = localize(w.level, langRef.current)
              // takılana ipucu: aynı bayraktan 5. ve 10. düşüşte nedenine göre kart; yalnız gösterim, skora dokunmaz
              // (Co-op'ta eşin düşüşü sayılmaz)
              const stuck = w.player.dead ? noteFall(stuckRef.current, w, drowned ? 'drown' : shrieked ? 'shriek' : bitten ? 'bite' : null, plainRef.current && !saveRef.current?.relaxed, !Object.keys(saveRef.current?.best ?? {}).length) : null
              if (stuck) stuckRef.current = stuck.state
              if (stuck?.tip && saveRef.current?.keyHints !== false) {
                const st: StuckTip = stuck.tip
                const sign = signLine(lv.hints[st.sign] ?? '', st.cause) ?? undefined
                const at = performance.now()
                const ms = tipMs(st, langRef.current === 'en') + (sign ? 2000 : 0)
                tipUntilRef.current = at + ms + 700
                tipStuckRef.current = true
                tipFightRef.current = st.cause.startsWith('boss:')
                setTip({ at, tip: st, ms, sign })
                setQuip(null)
                break
              }
              const q = lv.quips
              // boğulma düşüşten ayrı anlaşılsın: neden olduğu ve ne yapılacağı yazar
              if (drowned) setQuip({ text: t('Nefesin bitti: başın suyun üstündeyken nefes dolar.'), key: Date.now() })
              // küçük ekranda ok gözden kaçar: şehrin rastgele sözü başka bir neden sandırıyordu (elle oynanan Montreal)
              else if (shot) setQuip({ text: t('Ok çarptı: biri geçince hemen ilerle.'), key: Date.now() })
              // ipucu kartı açıkken laf atılmaz: iki yazı üst üste biniyordu (elle oynanan Buenos Aires); boss'ta yol sözü yakışmaz
              else if (!shrieked && !(w.boss && w.boss.state !== 'sleep' && w.boss.state !== 'down') && performance.now() >= tipUntilRef.current && Math.random() < 0.4) setQuip({ text: q[Math.floor(Math.random() * q.length)], key: Date.now(), aside: true })
              break
            }
            case 'checkpoint': {
              tutRef.current.flag = true
              haptic(10)
              // yazma işi oyun karesinin dışında
              setTimeout(() => yarimYazRef.current(), 250)
              const m = flagMoment(w.level.city, e.index, w.checkpoints.length, { cols: w.checkpoints.map((c) => Math.floor(c.x / 16)), parts: w.level.parts, gate: w.warp ? Math.floor(w.warp.x / 16) : undefined })
              // ara süre: bu bayrağa ilk varış, rekor koşudaki aynı bayrakla kıyaslanır
              const sp = splitRef.current
              let delta: number | null = null
              if (sp.on && sp.rec[e.index] === undefined) {
                sp.rec[e.index] = Math.round(w.time * 1000)
                if (sp.pb?.[e.index] !== undefined) delta = sp.rec[e.index] - sp.pb[e.index]
              }
              // Tek Can / Bayraksız: bayrak kayıt tutmaz; oyuncu bayrağı görünce bunu bilsin
              const md = modeRef.current
              const dr = md?.kind === 'daily' ? DAILY_RULES[md.run.rule] : null
              if (dr?.oneLife || dr?.noFlags) setCpToast({ at: Date.now(), flag: true, text: makeT(langRef.current)(dr.oneLife ? 'Tek Can: bu bayrak seni kurtarmaz, düşersen şehrin başına dönersin.' : 'Bayraksız: bayraklar çalışmıyor, düşersen şehrin başına dönersin.') })
              // dövüş başladıysa sessiz yanar: söz bekçinin adım kartlarının üstüne binmesin
              else if (!w.boss || w.boss.state === 'sleep') setCpToast({ at: Date.now(), text: m ? m[langRef.current === 'en' ? 1 : 0] : '', delta, flag: true })
              break
            }
            case 'stamp': {
              haptic([30, 40, 30, 40, 60])
              const lv = localize(w.level, langRef.current)
              setToast({ kind: 'stamp', head: makeT(langRef.current)('Gizli Pul Bulundu!'), sub: lv.secret.title, key: Date.now() })
              if (!defterYazar()) break
              setSave((prev) => {
                const next = { ...prev, stamps: { ...prev.stamps, [lv.id]: true } }
                writeSave(next)
                return next
              })
              break
            }
            case 'charm': {
              haptic([20, 30, 20, 30, 50])
              const tr = makeT(langRef.current)
              setToast({ kind: 'charm', head: tr('Nazar Boncuğu Bulundu!'), sub: tr('Bulana nazar değmez.'), key: Date.now() })
              if (!defterYazar()) break
              setSave((prev) => {
                const next = { ...prev, charms: { ...prev.charms, [w.level.id]: true } }
                writeSave(next)
                return next
              })
              break
            }
            case 'bossWake':
              // boss hafızası: bu koşunun ilk uyanışı yeni bir dövüştür (düşüp dönünce aynı dövüş sürer)
              if (!bossRunRef.current && renderer.bossMemo) {
                const id = w.level.bossOf ?? w.level.city
                bossRunRef.current = { id, t0: w.time }
                setSave((prev) => {
                  const next = { ...prev, bossLog: markMeet(prev.bossLog, id) }
                  writeSave(next)
                  return next
                })
              }
              bossDeathsRef.current = w.deaths
              setCoach(true)
              setQuip(null)
              haptic([30, 60, 30])
              break
            case 'bossHit':
              setCoach(false)
              freezeRef.current = 0.09
              haptic([25, 30, 45])
              break
            case 'bossRage':
              haptic([60, 40, 60])
              break
            case 'bossDown':
              goalRef.current = 'exit'
              freezeRef.current = 0.14
              if (bossDeathsRef.current === w.deaths) {
                addFeat('cleanBoss')
                bossCleanRef.current = true
              }
              bossDeathsRef.current = -1
              haptic([40, 50, 40, 50, 90])
              {
                // boss hafızası: yenildi, dövüşün süresi (ilk uyanıştan) son süre olur
                const fight = bossRunRef.current
                bossRunRef.current = null
                if (fight) {
                  const ms = (w.time - fight.t0) * 1000
                  setSave((prev) => {
                    const next = { ...prev, bossLog: markWin(prev.bossLog, fight.id, ms) }
                    writeSave(next)
                    return next
                  })
                }
              }
              if (!defterYazar()) break
              setSave((prev) => {
                if (prev.bosses[w.level.id]) return prev
                const next = { ...prev, bosses: { ...prev.bosses, [w.level.id]: true } }
                writeSave(next)
                return next
              })
              break
            case 'warp':
              goalRef.current = 'boss'
              haptic(18)
              break
            case 'dash':
              tutRef.current.dashed = true
              statRef.current.dashes++
              dashRef.current++
              if (mode?.kind === 'daily') clockRef.current.extra += DAILY_RULES[mode.run.rule].dashCost ?? 0
              haptic(6)
              break
            case 'spring':
              haptic(12)
              break
            case 'key':
              haptic([12, 30, 12])
              break
            case 'chest':
              haptic([20, 40, 30])
              break
            // boss'un ağır vuruşları elde de duyulur
            case 'bossSlam':
              haptic(28)
              break
            case 'bossFx':
              if (e.what === 'quake' || e.what === 'crush') haptic(32)
              else if (e.what === 'fury') haptic([24, 40, 24])
              break
            case 'jump':
            case 'walljump':
              if (e.type === 'walljump') haptic(6)
              statRef.current.jumps++
              tutRef.current.jumped = true
              break
            case 'complete':
              haptic([20, 60, 20, 60, 40])
              finishRef.current()
              break
          }
        }
        w.events.length = 0
        // Kum Saati: banka oynarken akar; kum biterse koşu biter (kesit o karede bittiyse finish() zaten saydı)
        const kr = kumRef.current
        if (kr && challengeRef.current && !w.complete && kumOver(kr, w.time * 1000)) endKumRef.current()
        // Tek Can / Bayraksız: düşüp yeniden doğunca koşu şehrin başına döner; Zamana Karşı: süre dolunca
        const rule = mode?.kind === 'daily' ? DAILY_RULES[mode.run.rule] : null
        // günlük (sıralamalı) koşuda tek hak: baştan dönülür ama süre ve düşüş sürer; süre sınırı bir kez uyarır
        const ranked = mode?.kind === 'daily' && !mode.free
        const lim = mode?.kind === 'daily' ? ruleLimit(mode.run.rule, w.level) : null
        const over = lim !== null && w.time > lim && !w.complete
        if (ranked && over && !limitHitRef.current) {
          limitHitRef.current = true
          setCpToast({ at: Date.now(), text: makeT(langRef.current)('Süre doldu: bronz süreyi geçtin, koşu sürüyor') })
        }
        const timeUp = over && !ranked
        // Üç Can: canlar bitince (her `lives`inci düşüş) şehrin başı; aradaki düşüşte kalan can yazılır
        const spent = !!rule?.lives && respawned && w.deaths % rule.lives === 0
        if (rule?.lives && respawned && !spent && !w.complete) setCpToast({ at: Date.now(), text: makeT(langRef.current)('{n} canın kaldı', { n: rule.lives - (w.deaths % rule.lives) }) })
        if (rule && !w.complete && ((respawned && (rule.oneLife || rule.noFlags)) || spent || timeUp)) {
          const w2 = new World(w.level)
          if ((rule.noFlags || spent || ranked) && !timeUp) {
            w2.time = w.time
            w2.deaths = w.deaths
            w2.started = true
          } else {
            ghostRecRef.current = []
            clockRef.current = { extra: 0, idle: 0 }
          }
          triesRef.current++
          worldRef.current = w2
          renderer.setLevel(w2)
          goalRef.current = 'square'
          setCoach(false)
          const tt = makeT(langRef.current)
          setCpToast(null)
          setResetCard({
            at: Date.now(),
            title: tt(timeUp ? 'Süre Doldu' : rule.name),
            text: timeUp
              ? tt('Süre doldu: baştan')
              : spent
                ? tt('Canların bitti: şehrin başından, {n} canla. Süre ve düşüş sürüyor.', { n: rule.lives! })
                : ranked
                ? tt(rule.oneLife ? 'Düştün: Tek Can’da bayraklar seni kurtarmaz, şehrin başına dönüyorsun. Süre ve düşüş sürüyor.' : 'Düştün: bayraklar çalışmıyor, şehrin başına dönüyorsun. Süre ve düşüş sürüyor.')
                : rule.oneLife
                  ? tt('Düştün: baştan · {n}. deneme', { n: triesRef.current + 1 })
                  : tt('Bayrak yok: şehrin başından'),
          })
        }
        respawned = false
        // Ters Tuşlar: dönmeden ve düzelmeden önce bir kez uyarı
        if (rule?.swapKeys && w.started && !w.complete) {
          const ph = swapPhase(w.time)
          const cue = ph.warn ? (ph.flipped ? 'fix' : 'flip') : null
          if (cue && cue !== swapCueRef.current) setCpToast({ at: Date.now(), text: makeT(langRef.current)(cue === 'flip' ? '⇄ Tuşlar Ters Dönüyor!' : '⇄ Tuşlar Düzeliyor') })
          swapCueRef.current = cue
        }
        hudTimer += dt
        const canDash = w.dashReady()
        if (hudTimer > 0.1) {
          hudTimer = 0
          // boss uyanıkken müzik yoğunlaşır (usule ek vuruşlar); yenilince ya da uyurken sakinleşir
          const bs = w.boss?.state
          const fighting = !!bs && bs !== 'sleep' && bs !== 'down'
          soundRef.current?.setIntense(fighting)
          // boss uyanınca yoldan kalan kart kapanır: sırayı tutup hamle kartını geciktirmesin
          if (fighting && !bossUpRef.current) {
            tipUntilRef.current = 0
            setTip(null)
          }
          bossUpRef.current = fighting
          const moving = Math.abs(w.player.vx) > 5 || !w.player.grounded
          idleRef.current = moving ? 0 : idleRef.current + 0.1
          // HUD süreyi tam saniyeyle gösterir: durum yalnız gösterilen bir şey değişince yazılır (eskiden saniyede 10 kez
          // yazılıyor, koca Game bileşeni her seferinde baştan çiziliyordu; 30 Kasım 2026 profil: oynanışta işin ~%18'i)
          const ph = hudRef.current
          const shown = w.time + clockRef.current.extra
          const hints = w.time < 5 || idleRef.current > 4
          const reached = w.checkpointIndex + 1
          const key = keyHeld(w)
          const itemsChanged = w.pickups.length !== ph.items.length || w.pickups.some((p, i) => p.taken !== ph.items[i])
          if (Math.floor(shown) !== Math.floor(ph.time) || (shown < 0.05) !== (ph.time < 0.05) || w.deaths !== ph.deaths || canDash !== ph.canDash || hints !== ph.hints || goalRef.current !== ph.goal || reached !== ph.reached || key !== ph.key || itemsChanged) {
            hudRef.current = { time: shown, deaths: w.deaths, items: itemsChanged ? w.pickups.map((p) => p.taken) : ph.items, canDash, hints, goal: goalRef.current, flags: w.checkpoints.length, reached, key }
            setHud(hudRef.current)
          }
          if (tutorialOnRef.current && !rushRef.current && !modeRef.current && !challengeRef.current) {
            const tut = tutRef.current
            if (Math.abs(w.player.x - tut.startX) >= 32) tut.walked = true
            const step = tutorialStep(tut, w, renderer)
            setTutStep(step)
            if (!step && tut.walked && tut.jumped && tut.got && tut.flag && tut.dashed) endTutorial()
          }
          // ilk karşılaşma: mekanik ekrana ilk kez girince ya da boss hamlesi ilk kez başlayınca kısa kart (oyuncu başına bir kez)
          const nowMs = performance.now()
          // konuşma ya da tabela açıkken kart sırasını bekler: üst üste binmesin, okunmadan süresi dolmasın
          if (w.started && !w.complete && !renderer.dialogUp && nowMs >= tipUntilRef.current) {
            const first = nextTip(w, { x: renderer.camX, y: renderer.camY, w: renderer.viewW, h: renderer.viewH }, tipSeenRef.current)
            if (first) {
              const nt = briefTip(first, w.level.city, Math.max(w.boss?.def.tier ?? 1, w.boss2?.def.tier ?? 1))
              const ms = tipMs(nt, langRef.current === 'en')
              tipSeenRef.current.add(nt.id)
              tipUntilRef.current = nowMs + ms + 700
              tipStuckRef.current = false
              tipFightRef.current = nt.id.startsWith('boss:')
              setTip({ at: nowMs, tip: nt, ms })
              setSave((prev) => {
                const next = { ...prev, tips: [...new Set([...(prev.tips ?? []), nt.id])] }
                writeSave(next)
                return next
              })
            }
          }
          // düşünce açılan kartın yeri yolcu bayrakta doğana dek her karede yeniden seçilir: kadraj ölünen yerdeyken seçilen yer doğulan yerdeki dikeni örtüyordu
          if (nowMs < tipUntilRef.current && (tipHighRef.current.for !== tipUntilRef.current || w.player.dead)) {
            const flip = canvasRef.current?.style.transform ?? ''
            const [top, bottom] = [cardLoad(w, renderer, flipRect(TIP_TOP, flip)), cardLoad(w, renderer, flipRect(TIP_LOW, flip))]
            const y = seenY(w.player, renderer, flip)
            tipHighRef.current = { for: w.player.dead ? 0 : tipUntilRef.current, high: (bottom < top && y < 0.76) || (bottom === top && y < 0.45) }
          }
          const low = w.player.inv || ((tipFightRef.current || tipHighRef.current.high) && nowMs < tipUntilRef.current && window.innerHeight <= LOW_SCREEN && window.innerWidth > window.innerHeight)
          renderer.topBusy = nowMs < tipUntilRef.current && !low && (window.innerWidth > window.innerHeight ? (tipStuckRef.current ? 'long' : 'short') : 'tall')
          // tavanda koşarken kart aşağıya iner; yolcu kartın ardına girerse kart soluklaşır
          if (tipLowRef.current !== low) setTipLow((tipLowRef.current = low))
          // altta duran kart, yolcu düşerken ineceği yeri örtmesin diye soluklaşır
          // halatta ve uçurtmada bırakılacak an okunur: kart orada da soluklaşır
          const dim = nowMs < tipUntilRef.current && (w.player.hang >= 3 || (low ? !tipFightRef.current && !w.player.inv && !w.player.grounded && w.player.vy > 60 : tipCovers(w.player, renderer, canvasRef.current?.style.transform ?? '', tipStuckRef.current)))
          if (tipDimRef.current !== dim) setTipDim((tipDimRef.current = dim))
          if (touchOnRef.current) clearButtons(w, renderer, canvasRef.current?.style.transform ?? '', nowMs)
          // tuş işareti: mekaniğin yanında yolcunun üstünde basılacak tuş; bir kez başarılınca öğrenilmiş sayılır
          const guide = coachRef.current
          renderer.coachOn = !w.partner && saveRef.current?.keyHints !== false
          const cue = saveRef.current?.keyHints === false || tutorialOnRef.current ? null : guide.step(w, 0.1, tipSeenRef.current, !touchOnRef.current && normalizeKeys(saveRef.current?.keys).jump.includes('ArrowUp'))
          if (cue || renderer.coach) renderer.coach = cue ? { cue, keys: touchOnRef.current ? null : keyNames(saveRef.current?.keys, langRef.current), card: performance.now() < tipUntilRef.current } : null
          setCueAct(cue?.act ?? null)
          if (guide.learned) {
            const id = `do:${guide.learned}`
            tipSeenRef.current.add(id)
            setSave((prev) => {
              const next = { ...prev, tips: [...new Set([...(prev.tips ?? []), id])] }
              writeSave(next)
              return next
            })
          }
          setHint(w.nearSign >= 0 ? (localize(w.level, langRef.current).hints[w.nearSign] ?? null) : null)
          setNpc(w.nearNpc)
          setNpcSay(w.nearNpc >= 0 ? (localize(w.level, langRef.current).npcs[w.nearNpc] ?? null) : null)
        } else if (hudRef.current.canDash !== canDash) {
          // İkinci dash'in havadaki kısa penceresi, 100 ms'lik sayaç yenilemesini bekleyemez.
          hudRef.current = { ...hudRef.current, canDash }
          setHud(hudRef.current)
        }
      } else if (sc === 'map' || sc === 'scores' || sc === 'modes' || sc === 'duelSetup' || sc === 'ruleSetup' || sc === 'rageSetup' || sc === 'rageCourses' || sc === 'community' || sc === 'challenges' || sc === 'tournament' || sc === 'calmSetup' || sc === 'storySetup' || sc === 'invite' || sc === 'coopSetup' || sc === 'cark' || sc === 'quiz' || sc === 'gorevler' || sc === 'etkinlik' || sc === 'dailyPlus' || sc === 'kumsaati') {
        if (!rest) w.step(dt, emptyInput())
        w.events.length = 0
      } else if (sc === 'photo') {
        acc = 0
        photoTick(dt)
      } else {
        acc = 0
        // yan yana yarışın kendi iki tuvali ve döngüsü var: arkadaki dünya boşuna çizilmez
        // düzenleyici ekranı bütün ekranı kaplar ve kendi tuvalini çizer: arkadaki dünya boşuna çizilmez
        if (sc === 'race' || sc === 'coop' || sc === 'editor') return
      }
      // a freshly loaded level builds its first-frame caches over a few menu frames instead of one long frame
      if (sc !== 'play' && sc !== 'photo' && !renderer.warmStep()) return
      // adımlar arası ara değerleme yalnız oyun akarken: menüde dünya değişken adımla ilerler
      // Mola'da dünya donuk: pencere boyu değişirse diye saniyede iki kez çizmek yeter
      if (rest && now - restDraw < 500) return
      restDraw = now
      renderer.render(w, rest ? 0 : dt, sc === 'play' ? acc / STEP : 1, sc === 'play')
    }
    raf = requestAnimationFrame(frame)

    // sekme değişince, uygulama arka plana geçince ya da pencere odağı gidince (alt-tab) oyun Mola'ya geçer; Mola'dan dönüşün
    // 3-2-1 sayımı sürüyorsa durur: oyuncu dönünce Devam Et'e kendisi basar (21 Aralık 2026, kullanıcı)
    const away = () => {
      yarimYazRef.current()
      if (screenRef.current === 'play') {
        inputRef.current?.clear()
        screenRef.current = 'pause'
        setScreenState('pause')
      } else if (screenRef.current === 'pause' && resumeNRef.current !== null) setResumeN(null)
    }
    const onVis = () => {
      sound.setHidden(document.hidden)
      if (document.hidden) away()
    }
    // tarayıcının geri düğmesi oyunu silmez: ilk basış Mola'yı açar, ikincisi sayfadan çıkar
    const onBack = () => {
      if (screenRef.current === 'play') away()
    }
    window.addEventListener('popstate', onBack)
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('blur', away)
    // telefon döndürülünce kadraj ve düğmeler yer değiştirir: oyun Mola'da bekler. Pencere boyutu değil yön dinlenir (tarayıcı çubuğu yönü değiştirmez)
    const turned = window.matchMedia('(orientation: portrait)')
    const onTurn = () => {
      if (touchOnRef.current) away()
    }
    turned.addEventListener('change', onTurn)
    const gidiyor = () => void yarimYazRef.current()
    window.addEventListener('pagehide', gidiyor)
    // tarayıcı sesi ilk dokunuşa dek kilitli tutar: ilk tık ya da tuşta açılır, bekleyen jenerik başlar
    // Dinleyici kalıcıdır: Safari ilk dokunuşun basışını değil kalkışını sayar, kulaklık çıkınca da ses yeniden açılmalı
    const touch = () => sound.unlock()
    const TOUCHES = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const
    for (const k of TOUCHES) window.addEventListener(k, touch, { passive: true })
    // menüde her düğme aynı kısa tıkı verir (aynı efekt 60 ms içinde yinelenmez)
    const tap = (e: MouseEvent) => {
      if (screenRef.current !== 'play' && (e.target as Element | null)?.closest?.('button, a, summary, [role="tab"]')) sound.sfx('ui')
    }
    window.addEventListener('click', tap)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(restId)
      input.detach()
      sound.stopMusic()
      window.removeEventListener('resize', fit)
      fitObserver?.disconnect()
      window.visualViewport?.removeEventListener('resize', fit)
      window.removeEventListener('orientationchange', fit)
      window.removeEventListener('popstate', onBack)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', away)
      turned.removeEventListener('change', onTurn)
      window.removeEventListener('pagehide', gidiyor)
      for (const k of TOUCHES) window.removeEventListener(k, touch)
      window.removeEventListener('click', tap)
      document.removeEventListener('contextmenu', noMenu)
      document.removeEventListener('selectstart', noMenu)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.onPause = () => {
      if (screenRef.current === 'play') setScreen('pause')
      else if (screenRef.current === 'pause') resumeRef.current()
      else if (screenRef.current === 'photo') closePhoto()
    }
    input.onRetry = () => {
      if (screenRef.current === 'play') bayragaDon()
    }
    // Shift + R: baştan başla (oyunda ya da molada); günlükte tek hak: süre ve düşüş sürer
    input.onKeyTrouble = (kind) => {
      if (screenRef.current !== 'play' || worldRef.current?.partner) return
      const dash = normalizeKeys(saveRef.current?.keys).dash.slice(0, 5)
      const t = makeT(langRef.current)
      const list = (kind === 'blocked' ? dash.filter((c) => c !== 'Space') : dash).map((c) => keyLabel(c, langRef.current === 'en' ? 'en' : 'tr')).join(', ')
      setQuip({ text: kind === 'shift' ? t('Shift dash atmaz. Dash tuşların: {list}', { list }) : t('Klavyen bu üç tuşu birlikte göndermiyor. Dash için şunları dene: {list}', { list }), key: Date.now() })
    }
    input.onRestart = () => {
      if (screenRef.current !== 'play' && screenRef.current !== 'pause') return
      restartRef.current()
    }
  }, [setScreen, ready])

  // menülerde Esc geri götürür: ekrandaki Geri düğmesine (data-back) basar. Oyun, mola, fotoğraf, Co-op ve yarışta
  // Esc'in kendi işi var (mola); yazı alanındayken de dokunmaz
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      if (['play', 'pause', 'photo', 'coop', 'race', 'intro', 'editor'].includes(screenRef.current)) return
      const el = document.activeElement
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return
      const backs = [...document.querySelectorAll<HTMLButtonElement>('[data-back]')].filter((b) => b.offsetParent !== null && !b.disabled)
      const b = backs[backs.length - 1]
      if (b) {
        e.preventDefault()
        b.click()
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  // şehir kartındaki skor çekmecesi: Esc kapatır; kart kapanınca çekmece de kapanır
  useEffect(() => {
    if (screen !== 'intro') return setIntroScores(false)
    if (!introScores) return
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      setIntroScores(false)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [screen, introScores])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), LANE_MS.item)
    return () => clearTimeout(id)
  }, [toast])

  // checkpoint / mode note and the restart reason leave on their own timer (the old render-time age check only hid them on the next HUD tick)
  useEffect(() => {
    if (!save.tips) tipSeenRef.current.clear()
    for (const id of save.tips ?? []) tipSeenRef.current.add(id)
  }, [save.tips])
  useEffect(() => {
    if (!tip) return
    const id = setTimeout(() => setTip((c) => (c === tip ? null : c)), tip.ms)
    return () => clearTimeout(id)
  }, [tip])
  useEffect(() => {
    if (!cpToast) return
    const id = setTimeout(() => setCpToast((c) => (c === cpToast ? null : c)), laneMs(cpToast.flag ? 'flag' : 'note', cpToast.text))
    return () => clearTimeout(id)
  }, [cpToast])
  useEffect(() => {
    if (!resetCard) return
    const id = setTimeout(() => setResetCard((c) => (c === resetCard ? null : c)), laneMs('reset', resetCard.text))
    return () => clearTimeout(id)
  }, [resetCard])

  useEffect(() => {
    if (!quip) return
    // uzun söz (boğulmanın açıklaması gibi) okunacak kadar kalır
    const id = setTimeout(() => setQuip(null), laneMs('quip', quip.text))
    return () => clearTimeout(id)
  }, [quip])

  /** Bir anda kazanılan başarım: kayda yazılır (bildirimi aşağıdaki etki gösterir) */
  const addFeat = useCallback((f: Feat) => {
    setSave((prev) => {
      if (prev.feats?.[f]) return prev
      const next = { ...prev, feats: { ...(prev.feats ?? {}), [f]: true } }
      writeSave(next)
      return next
    })
  }, [])

  /**
   * Kaydı yazar. İşlev verilirse en güncel kayıttan türetilir: ekranın elindeki eski kopya (bölüm sonu, giriş, ayar)
   * yeni yazılmış bir rekoru ya da hatırayı ezemez. Kısmi değişiklikler için `patch`.
   */
  const persist = useCallback((next: Save | ((s: Save) => Save)) => {
    setSave((prev) => {
      const n = typeof next === 'function' ? next(prev) : next
      writeSave(n)
      return n
    })
  }, [])
  const patch = useCallback((part: Partial<Save>) => persist((s) => ({ ...s, ...part })), [persist])

  // Hikâye Gezisi: konuşma açılır (E / Enter, dokunma, oyun kolunda LB-RB), kapanır; kayıt her seferinde en güncel hâlinden türer
  const closeTalk = useCallback(() => {
    talkRef.current = -1
    setTalkNpc(-1)
  }, [])
  const storyBits = useCallback(
    (bits: number) => {
      const key = npcKey(ALL_LEVELS[levelRef.current].id, talkRef.current)
      if (STORY_KEYS.includes(key)) persist((s) => ({ ...s, story: markStory(s.story, key, bits) }))
    },
    [persist],
  )
  const meetNpc = useCallback(() => storyBits(MET_BIT), [storyBits])
  const pressDance = useCallback(() => {
    if (talkRef.current < 0) rendererRef.current?.pressDance()
  }, [])
  const askNpc = useCallback((i: number) => storyBits(ASK_BIT[i]), [storyBits])
  const giftNpc = useCallback(() => storyBits(GIFT_BIT), [storyBits])
  useEffect(() => {
    const open = () => {
      const w = worldRef.current
      if (screenRef.current !== 'play' || !customRef.current?.story || !w || talkRef.current >= 0 || w.nearNpc < 0 || w.player.dead) return
      talkRef.current = w.nearNpc
      setTalkNpc(w.nearNpc)
    }
    const onKey = (e: KeyboardEvent) => {
      // M: dans; her basış sıradaki dans, müziği ve ışığıyla (yalnız görünüş; kıpırdayınca biter)
      if (e.code === DANCE_KEY && !e.repeat && !e.ctrlKey && !e.metaKey && screenRef.current === 'play' && danceKeyFree(saveRef.current?.keys)) pressDance()
      if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat && !e.ctrlKey && !e.metaKey) open()
    }
    let down = false
    let danceDown = false
    const poll = () => {
      if (screenRef.current !== 'play') return
      const p = navigator.getGamepads?.().find((g) => g?.connected)
      // oyun kolunda Select (Görünüm) düğmesi dans
      const d = !!p?.buttons[8]?.pressed
      if (d && !danceDown) pressDance()
      danceDown = d
      if (!customRef.current?.story) return
      const now = !!(p?.buttons[4]?.pressed || p?.buttons[5]?.pressed)
      if (now && !down) open()
      down = now
    }
    window.addEventListener('keydown', onKey)
    const id = setInterval(poll, 50)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearInterval(id)
    }
  }, [pressDance])
  useEffect(() => wakeRef.current(), [screen])
  useEffect(() => {
    if (ready) earlyTap()
  }, [ready])
  // parmakla oynarken odak çerçevesi çizilmez: ekran açılınca kendiliğinden odaklanan düğme kalın krem çerçeveyle geliyordu
  useEffect(() => {
    const root = document.documentElement
    const touch = (e: PointerEvent) => {
      root.toggleAttribute('data-parmak', e.pointerType === 'touch')
      // sözün "Devam" tuşu tuvaldedir: dokunuş joystick'e gitmeden söze ulaşır
      if (screenRef.current === 'play' && worldRef.current && rendererRef.current?.tapDialog(e.clientX, e.clientY, worldRef.current.player)) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    const key = () => root.removeAttribute('data-parmak')
    window.addEventListener('pointerdown', touch, true)
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('pointerdown', touch, true)
      window.removeEventListener('keydown', key, true)
      key()
    }
  }, [])
  useEffect(() => {
    if (screen === 'play' || screen === 'pause') return
    closeTalk()
    if (rendererRef.current) rendererRef.current.coach = null
  }, [screen, closeTalk])

  // Yalnız açılışta yerel oturumu doğrula veya çerezden geri al.
  const startup = useRef<AbortController | null>(null)
  useEffect(() => {
    if (!ready) return
    const ctl = new AbortController()
    startup.current = ctl
    const player = saveRef.current?.player
    queueMicrotask(async () => {
      if (ctl.signal.aborted) return
      if (player) {
        const valid = await bindCookie(player, ctl.signal)
        if (!valid && !ctl.signal.aborted && saveRef.current?.player?.token === player.token) {
          setLogout('idle')
          persist((s) => s.player?.token === player.token ? { ...s, player: null } : s)
        }
      } else {
        const restored = await restorePlayer(ctl.signal)
        if (restored && !ctl.signal.aborted && !saveRef.current?.player) {
          persist((s) => s.player ? s : { ...s, player: restored, skippedName: false })
        }
      }
    })
    return () => ctl.abort()
  }, [ready, persist])

  /** Rahat Mod bu koşuyu yavaşlatıyor mu: günlükte, kurallı koşuda, etkinlikte ve düelloda hız kuralındır, koşu tam sayılır */
  function rahatKosu() {
    return relaxedRef.current && !modeRef.current
  }
  /** Biten koşu rahat mı sayılır (rekor ve skor yazılmaz) */
  function rahatBitis() {
    return rahatKosu() || (rahatIziRef.current && !modeRef.current)
  }
  /** Bulunan pul, nazar ve yenilen boss deftere yazılır mı: şehrin kendi koşusunda ve aynı haritaları koşan Tam Tur'da (öteki modlar ilerlemeye dokunmaz, `modes.md`) */
  function defterYazar() {
    if (rushRef.current && rushRef.current.kind !== 'tur') return false
    return [modeRef, challengeRef, customRef, kupaRef, kumRef, tournamentRef].every((r) => !r.current)
  }
  /** Boss Kulesi: düşen (ya da bayrağa, başa kendisi dönen) yolcu bir hak yitirir; haklar bittiyse koşu kapanır, true */
  function hakYe(): boolean {
    const t = makeT(langRef.current)
    const kule = rushRef.current?.kind === 'kule' ? rushRef.current : null
    if (kule?.lives === undefined) return false
    kule.lives--
    kule.deaths++
    if (kule.lives <= 0) endTowerRef.current(false)
    else setCpToast({ at: Date.now() + 1, text: t('Kat {i} · {lives}', { i: kule.i + 1, lives: '♥'.repeat(kule.lives) }) })
    return kule.lives <= 0
  }
  /** Bayrağa ya da başa elle dönüş de haktan yer (yola çıkılmadıysa ya da düşüş zaten sayıldıysa yemez) */
  function donusHakki(w: World): boolean {
    return w.started && !w.complete && !w.player.dead && hakYe()
  }
  /** Checkpoint'e Dön (R, moladaki düğme): son bayraktan sürer */
  bayragaDonRef.current = bayragaDon
  function bayragaDon() {
    const w = worldRef.current
    if (!w || noCheckpointRef.current || donusHakki(w)) return
    w.retryFromCheckpoint()
    if (screenRef.current === 'pause') setScreen('play')
  }

  // İlk okumadan önce yerel kayıt buluta gitmez. Oturum değişince zamanlayıcılar ve eski yanıtlar da bırakılır.
  const syncRef = useRef<ReturnType<typeof createSaveSync> | null>(null)
  const ensureRead = useRef<(() => Promise<void>) | null>(null)
  const playerId = save.player?.id
  const playerToken = save.player?.token
  useLayoutEffect(() => {
    startup.current?.abort()
    logoutRequest.current = null
    const player = saveRef.current?.player
    if (!player || player.id !== playerId || player.token !== playerToken) return
    const sync = createSaveSync(player)
    syncRef.current = sync
    let reading: Promise<void> | null = null
    let first = true
    let tries = 0
    let retry: ReturnType<typeof setTimeout> | undefined
    const read = async () => {
      const current = saveRef.current
      if (!current || current.player?.token !== playerToken || syncRef.current !== sync) return
      clearTimeout(retry)
      const merged = await sync.read(current)
      const latest = saveRef.current
      if (syncRef.current !== sync || !latest || latest.player?.token !== playerToken) return
      if (!merged) {
        if (first && tries < 3) retry = setTimeout(() => void refresh(), [5000, 15000, 45000][tries++])
        return
      }
      const initial = first
      first = false
      const combine = (cur: Save) => ({ ...mergeSaves(adoptable(cur, player.id), merged), owner: player.id })
      const snapshot = combine(latest)
      // cihazda başka bir hesabın ilerlemesi vardı: hayaletleri de onun
      if (adoptable(latest, player.id) !== latest) clearGhosts()
      sync.queue(snapshot)
      setSave((cur) => {
        if (cur.player?.token !== playerToken || syncRef.current !== sync) return cur
        const next = cur === latest ? snapshot : combine(cur)
        if (!initial && JSON.stringify(cloudPart(next)) === JSON.stringify(cloudPart(cur))) return cur
        writeSave(next)
        setResumeIdx(resumeFor(next, istanbulDay(new Date())))
        return next
      })
      if (initial) void syncBests(snapshot)
    }
    const refresh = () => {
      reading ??= read().finally(() => { reading = null })
      return reading
    }
    ensureRead.current = () => first ? refresh() : Promise.resolve()
    const visible = () => {
      if (document.visibilityState === 'visible' && !logoutRequest.current) void refresh()
    }
    const flush = () => { void sync.flush() }
    const online = () => {
      visible()
      flush()
    }
    const visibility = () => document.visibilityState === 'hidden' ? flush() : visible()
    const interval = setInterval(visible, 60_000)
    window.addEventListener('pagehide', flush)
    window.addEventListener('focus', visible)
    window.addEventListener('online', online)
    document.addEventListener('visibilitychange', visibility)
    // Strict Mode'un ilk kurup kaldırdığı oturum ağ isteği başlatmasın.
    queueMicrotask(() => void refresh())
    return () => {
      ensureRead.current = null
      syncRef.current = null
      sync.close()
      clearTimeout(retry)
      clearInterval(interval)
      window.removeEventListener('pagehide', flush)
      window.removeEventListener('focus', visible)
      window.removeEventListener('online', online)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [playerId, playerToken])
  useLayoutEffect(() => {
    syncRef.current?.queue(save)
  }, [save])

  // Başka sekmedeki çıkış veya hesap değişimi eski hesabın verisini yeni oturuma taşımamalı.
  useEffect(() => {
    const on = (e: Pick<StorageEvent, 'key' | 'newValue'>) => {
      if (e.key !== SAVE_KEY) return
      const other = parseSaveText(e.newValue)
      if (!other) return
      try {
        if (localStorage.getItem(SAVE_KEY) !== e.newValue) return
      } catch {
        // Depo erişimi kısıtlandıysa son geçerli olay kullanılır.
      }
      if (saveRef.current?.player?.token !== other.player?.token) {
        startup.current?.abort()
        setSave(other)
        setResumeIdx(resumeFor(other, istanbulDay(new Date())))
        setLogout('idle')
        returnRef.current = null
        setScreen('title')
        return
      }
      const current = saveRef.current
      if (current && screenRef.current === 'title') {
        const reset = (other.timesReset ?? 0) > (current.timesReset ?? 0)
        setResumeIdx(resumeFor(reset ? other : mergeSaves(other, current), istanbulDay(new Date())))
      }
      setSave((cur) => {
        if (cur.player?.token !== other.player?.token) return cur
        const reset = (other.timesReset ?? 0) > (cur.timesReset ?? 0)
        // Tercihler son yazan sekmeden, rekorlar ve koleksiyonlar ikisinin birleşiminden.
        const next = reset ? other : mergeSaves(other, cur)
        const text = JSON.stringify(next)
        if (text !== JSON.stringify(other) && text !== JSON.stringify(cur)) writeSave(next)
        return next
      })
    }
    // geri kaydırma önbelleğinden dönen sayfa aradaki yazımların olayını almadı: eski hâliyle yeni kaydı ezmesin
    const back = (e: PageTransitionEvent) => {
      if (!e.persisted) return
      try {
        on({ key: SAVE_KEY, newValue: localStorage.getItem(SAVE_KEY) })
      } catch {
        // depo kapalı: karşılaştıracak kayıt yok
      }
    }
    window.addEventListener('pageshow', back)
    window.addEventListener('storage', on)
    return () => {
      window.removeEventListener('storage', on)
      window.removeEventListener('pageshow', back)
    }
  }, [setScreen])

  const ui = () => soundRef.current?.sfx('ui')
  /** Mağaza satın alma: makamdan iki sakin çan (mevcut `collect` olayı) */
  const buyChime = () => soundRef.current?.sfx('collect')

  /** Biriken sayaçları kayda ekler (bölüm bitince, yeniden başlayınca, menüye dönünce) */
  const flushStats = useCallback((runs = 0) => {
    const st = statRef.current
    const playMs = Math.round(st.playMs)
    if (!runs && !st.deaths && !st.jumps && !st.dashes && !st.stomps && playMs < 1000) return
    const add = { runs, deaths: st.deaths, jumps: st.jumps, dashes: st.dashes, stomps: st.stomps, playMs }
    statRef.current = { deaths: 0, jumps: 0, dashes: 0, stomps: 0, playMs: 0 }
    setSave((prev) => {
      const next = { ...prev, stats: addStats(prev.stats ?? emptyStats(), add) }
      writeSave(next)
      return next
    })
  }, [])

  const openPhoto = () => {
    rendererRef.current?.photoStart()
    inputRef.current?.clear()
    setScreen('photo')
  }
  const closePhoto = () => {
    if (rendererRef.current) rendererRef.current.photo = null
    setScreen('pause')
  }

  const loadLevel = useCallback(
    (idx: number, toScreen: Screen = 'intro') => {
      flushStats()
      levelRef.current = idx
      setLevelIdx(idx)
      const rush = rushRef.current
      // çok bölümlü koşunun sonraki bölümü ilk bölümün izini taşır
      if (!(rush?.i || kupaRef.current?.i || kumRef.current?.i)) rahatIziRef.current = false
      const ch = challengeRef.current?.level === ALL_LEVELS[idx].id ? challengeRef.current : null
      const cu = customRef.current?.city === ALL_LEVELS[idx].city ? customRef.current : null
      const md = modeRef.current
      const duelSetup = md?.kind === 'duel' ? duelRef.current?.setup : undefined
      const base = md?.kind === 'daily' ? ruleLevel(md.run.rule, ALL_LEVELS[idx]) : duelSetup ? duelLevel(duelSetup) : ALL_LEVELS[idx]
      const kl = kupaRef.current?.legs[kupaRef.current.i]
      const kupaBoss = kl?.kind === 'boss' && kl.level === ALL_LEVELS[idx].id
      const w = new World(cu ?? (ch ? challengeLevel(ch) : kupaBoss ? rushArena(ALL_LEVELS[idx]) : rush?.kind === 'boss' ? rushArena(ALL_LEVELS[idx], rush.variant, rush.pairs?.[rush.i]) : rush?.kind === 'kule' ? { ...rushArena(ALL_LEVELS[idx]), bossBoost: towerBoost(rush.i) } : base))
      worldRef.current = w
      ghostRecRef.current = []
      dashRef.current = 0
      limitHitRef.current = false
      clockRef.current = { extra: 0, idle: 0 }
      bossCleanRef.current = false
      const plain = !rush && !ch && !cu && !modeRef.current && !kupaBoss
      const pbSplit = saveRef.current?.splitTimes?.[ALL_LEVELS[idx].id]
      splitRef.current = { rec: [], pb: plain && pbSplit?.v === cityVersion(ALL_LEVELS[idx].id) ? pbSplit.t : null, on: plain && saveRef.current?.splits !== false }
      // zor modun görüntü değişikliği (karanlık, baş aşağı, ayna): her bölüm yüklenişinde yeniden kurulur, modsuz koşuda sıfırlanır
      const view = md?.kind === 'daily' ? DAILY_RULES[md.run.rule].view : undefined
      const r0 = rendererRef.current
      if (r0) {
        r0.dark = !!view?.dark
        r0.hiddenSpikes = !!view?.hiddenSpikes
        r0.ghostGround = !!view?.ghostGround
        r0.quake = !!view?.quake
        // kadraj değişince tuval yeniden ölçülür (Dar Kadraj)
        if (r0.zoom !== (view?.zoom ?? 1)) {
          r0.zoom = view?.zoom ?? 1
          window.dispatchEvent(new Event('resize'))
        }
      }
      if (canvasRef.current) canvasRef.current.style.transform = view?.flipX || view?.flipY ? `scale(${view.flipX ? -1 : 1}, ${view.flipY ? -1 : 1})` : ''
      bossRunRef.current = null
      if (rendererRef.current) {
        rendererRef.current.setLevel(w)
        // boss hafızası: dövüş başlamadan önceki iz (uyanış lafı ve adın üstündeki etiket buna göre)
        rendererRef.current.bossMemo = w.boss && !cu ? memoOf(saveRef.current?.bossLog, w.level.bossOf ?? w.level.city) : null
        const mode = modeRef.current
        const rival = rivalRef.current?.level === ALL_LEVELS[idx].id ? rivalRef.current.run : null
        rendererRef.current.ghostRun = mode ? (mode.kind === 'duel' ? duelGhostRef.current : null) : rival ?? (!rush && !ch && !cu && !kupaBoss && ghostOnRef.current && !saveRef.current?.best[ALL_LEVELS[idx].id]?.stale ? loadGhost(ALL_LEVELS[idx].id) : null)
      }
      inputRef.current?.clear()
      hudRef.current = { ...EMPTY_HUD, flags: w.checkpoints.length }
      setHud(hudRef.current)
      goalRef.current = 'square'
      tutRef.current = freshTutorial(w.player.x)
      setTutStep(null)
      setToast(null)
      setHint(null)
      setNpc(-1)
      setNpcSay(null)
      setCoach(false)
      setResult(null)
      setScreen(toScreen)
    },
    [setScreen, flushStats],
  )

  const beginPlay = useCallback(() => {
    const snd = soundRef.current
    snd?.unlock()
    inputRef.current?.clear()
    setTitleCard(Date.now())
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    // yeni oyuncu oyuna girdi: hikâye ve ad ekranı bir daha kendiliğinden açılmaz (ad, bölüm sonunda sorulur)
    setSave((prev) => {
      if (!isFresh(prev)) return prev
      const next = { ...prev, seenStory: true, skippedName: prev.player ? prev.skippedName : true }
      writeSave(next)
      return next
    })
    setScreen('play')
  }, [setScreen])

  /** Yarım kalan koşu son bayraktan sürer; bu sürümde açılamıyorsa şehir baştan başlar */
  const surYarim = (y: YarimKosu) => {
    const w = yarimSur(y)
    loadLevel(levelRef.current, 'play')
    if (w) {
      worldRef.current = w
      rendererRef.current?.setLevel(w)
      ghostRecRef.current = [...y.ghost]
      dashRef.current = y.dashes
      y.splits.forEach((v, i) => { if (v !== null) splitRef.current.rec[i] = v })
      bossCleanRef.current = y.bossClean
      rahatIziRef.current = y.rahat
      if (w.boss?.state === 'down') goalRef.current = 'exit'
      else if (w.arrival && w.checkpoints[w.checkpointIndex].x >= w.arrival.x) goalRef.current = 'boss'
      setCpToast({ at: Date.now() + 1, text: t('Bayrak {i}/{n}: kaldığın yerden, bir düşüş yazıldı', { i: y.flag, n: y.flags }) })
    } else yarimSil(y.level)
    beginPlay()
  }

  /** Rehber bitti: bir daha gösterilmez. */
  function endTutorial() {
    tutorialOnRef.current = false
    setTutStep(null)
    setSave((prev) => {
      if (!prev.tutorial) return prev
      const next = { ...prev, tutorial: false }
      writeSave(next)
      return next
    })
  }

  /** İlk açılış: İstanbul giriş kartı atlanır, oyun hemen başlar. */
  const firstPlay = () => {
    loadLevel(0, 'play')
    beginPlay()
  }

  /** Bölge Kupası'nın sıradaki ayağı: kesit `challengeRef`ten, boss ayağı `loadLevel`de arenadan kurulur */
  const runKupaLeg = () => {
    const run = kupaRef.current
    const leg = run?.legs[run.i]
    if (!run || !leg) return
    challengeRef.current = leg.kind === 'kesit' ? (CHALLENGES.find((c) => c.id === leg.id) ?? null) : null
    loadLevel(LEVELS.findIndex((l) => l.id === leg.level), 'play')
    beginPlay()
    const rName = REGIONS.find((r) => r.id === run.region)?.name ?? ''
    setCpToast({ at: Date.now() + 1, text: `${t(rName)} · ${t('Ayak {i}/{n}', { i: run.i + 1, n: run.legs.length })}` })
  }
  /**
   * Bölge Kupası (lib/regionCup.ts): bölgenin bitirilmiş şehirlerinden boss arenaları ve kesitler arka arkaya; tek süre, düşüş
   * madalyayı düşürür. İlerlemeye, şehir ve mücadele rekorlarına dokunmaz; rekor bölge başına `save.kupa`.
   */
  const startKupa = (region: RegionId) => {
    const legs = regionLegs(region, (id) => !!save.best[id])
    if (!legs.length) return
    soundRef.current?.unlock()
    ui()
    modeRef.current = null
    rushRef.current = null
    customRef.current = null
    tournamentRef.current = null
    dailyChRef.current = null
    kumRef.current = null
    kupaRef.current = newKupa(region, legs)
    runKupaLeg()
  }
  /** kupa bitti: madalya ve rekor */
  const endKupa = (run: KupaRun) => {
    kupaRef.current = null
    challengeRef.current = null
    const relaxed = rahatBitis()
    const mark = kupaMark(run)
    setSave((prev) => {
      const best = !relaxed && !!mark && isKupaRecord(mark, prev.kupa?.[run.region])
      setKupaResult({ region: run.region, legs: run.legs, splits: run.splits, ms: run.ms, deaths: run.deaths, medal: kupaMedal(run.deaths), best, relaxed })
      if (!best || !mark) return prev
      const next = { ...prev, kupa: { ...(prev.kupa ?? {}), [run.region]: mark } }
      writeSave(next)
      return next
    })
    setScreen('kupaEnd')
  }

  /** Speedrun tam turu: ilk defterin bütün şehirleri baştan sona. İlk defter bitince açılır. */
  const startTour = () => {
    if (!LEVELS.slice(0, FIRST_BOOK).every((l) => save.best[l.id])) return
    const order = [...Array(FIRST_BOOK).keys()]
    soundRef.current?.unlock()
    ui()
    modeRef.current = null
    rushRef.current = { kind: 'tur', order, i: 0, timeMs: 0, deaths: 0 }
    loadLevel(order[0], 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: t('Tam Tur: {n} şehir arka arkaya', { n: order.length }) })
  }

  /**
   * Boss Rush: yenilmiş boss'lar şehir sırasıyla, arka arkaya. Kâbus'ta her biri en yüksek kademede ve %30 hızlı; Çifte'de
   * boss'lar ikişer ikişer aynı arenaya çıkar (her arenada iki boss, arena sayısı yarıya iner).
   */
  const startRush = (variant?: RushVariant) => {
    const all = LEVELS.map((l, i) => (save.bosses[l.id] ? i : -1)).filter((i) => i >= 0)
    if (all.length < RUSH_NEEDS) return
    const plan = rushPlan(all, variant)
    soundRef.current?.unlock()
    ui()
    modeRef.current = null
    rushRef.current = { kind: 'boss', variant, order: plan.order, pairs: plan.pairs, i: 0, timeMs: 0, deaths: 0 }
    loadLevel(plan.order[0], 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: t('Boss {i}/{n}', { i: 1, n: plan.order.length }) })
  }

  /**
   * Boss Kulesi (lib/tower.ts): yenilmiş boss'larla kat kat; kat sırası haftanın tohumundan (o hafta herkes aynı kule),
   * her kat bir öncekinden hızlı, üç katta bir kademe artar. Üç hak: düşüş bir hak yer, bitince kule biter.
   */
  const startTower = () => {
    const all = LEVELS.map((l, i) => (save.bosses[l.id] ? i : -1)).filter((i) => i >= 0)
    if (all.length < RUSH_NEEDS) return
    const order = towerOrder(all, seedOf(`kule:${tournamentWeek(istanbulDay(new Date()))}`))
    soundRef.current?.unlock()
    ui()
    modeRef.current = null
    rushRef.current = { kind: 'kule', order, i: 0, timeMs: 0, deaths: 0, lives: TOWER_LIVES }
    loadLevel(order[0], 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: t('Kat {i} · {lives}', { i: 1, lives: '♥'.repeat(TOWER_LIVES) }) })
  }

  /** kule bitti (haklar tükendi ya da tepeye çıkıldı): sonuç ve rekor */
  endTowerRef.current = (top: boolean) => {
    const rush = rushRef.current
    if (rush?.kind !== 'kule') return
    rushRef.current = null
    const relaxed = rahatBitis()
    const total = { timeMs: Math.max(1, rush.timeMs), deaths: rush.deaths, bosses: rush.i }
    setSave((prev) => {
      const mark = total.bosses > 0 ? { floors: total.bosses, timeMs: total.timeMs } : null
      const best = !relaxed && !!mark && betterTower(mark, prev.kule) === mark && (!prev.kule || prev.kule.floors !== mark.floors || prev.kule.timeMs !== mark.timeMs)
      setRushResult({ ...total, best, relaxed, kind: 'kule', top })
      if (!best || !mark) return prev
      const next = { ...prev, kule: mark }
      writeSave(next)
      return next
    })
    setScreen('rushEnd')
  }

  /** Kum Saati'nin sıradaki kesitini açar (mücadele haritası yolu); kartta kesitin sırası ve bankaya ekleyeceği süre */
  const runKumCourse = () => {
    const run = kumRef.current
    const c = run && kumCourse(run.ids, run.i)
    if (!run || !c) return
    challengeRef.current = c
    loadLevel(ALL_LEVELS.findIndex((l) => l.id === c.level), 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: `${t('Kum Saati')} · ${t('{i}. Kesit', { i: run.i + 1 })} · ${t(c.name)} · ⧗ ${formatTime(run.bankMs).slice(0, -2)}` })
  }
  /**
   * Kum Saati (lib/hourglass.ts): haftanın kesitleri arka arkaya, tek zaman bankasıyla. İlerlemeye, şehir ve mücadele
   * rekorlarına dokunmaz; rekor haftalık `save.kumsaati`, skor `kumsaati:<hafta>`.
   */
  const startKumRun = () => {
    const run = newKum(kumWeek(istanbulDay(new Date())))
    if (!run) return
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    modeRef.current = null
    rivalRef.current = null
    tournamentRef.current = null
    dailyChRef.current = null
    customRef.current = null
    kumRef.current = run
    kumStatRef.current = { dashes: 0, stomps: 0, jumps: 0 }
    runKumCourse()
  }
  /** kum bitti (ya da en çok kesite varıldı): sonuç, haftalık rekor (Rahat Mod'da yazılmaz) ve görevler */
  endKumRef.current = () => {
    const run = kumRef.current
    if (!run) return
    kumRef.current = null
    challengeRef.current = null
    const relaxed = rahatBitis()
    const w = worldRef.current
    // bitmeyen kesitteki düşüşler ve sayaçlar da koşunun
    const deaths = run.deaths + (kumDone(run) ? 0 : (w?.deaths ?? 0))
    const st = statRef.current
    const ks = kumStatRef.current
    const mark = kumMark(run)
    const old = (saveRef.current ?? save).kumsaati
    const best = !relaxed && !!mark && isKumRecord(mark, old)
    setKumResult({ week: run.week, ids: run.ids, splits: run.splits, ms: run.ms, deaths, top: kumDone(run), best, relaxed })
    if (best && mark) persist((s) => (isKumRecord(mark, s.kumsaati) ? { ...s, kumsaati: mark } : s))
    if (run.i > 0) noteTasks(reportRun({ kind: 'kumsaati', segments: run.i, deaths, dashes: ks.dashes + st.dashes, stomps: ks.stomps + st.stomps, jumps: ks.jumps + st.jumps, items: 0, medal: 0, relaxed }))
    setScreen('kumEnd')
  }

  const today = istanbulDay(now)
  const daily = useMemo(() => dailyRun(today, ALL_LEVELS), [today])
  /** Haftanın Etkinliği ve Görevler girişinin özeti (Modlar'ın Bugün başlığı) */
  const eventNow = useMemo(() => eventFor(mondayOf(today)), [today])
  const taskSummary = useMemo(() => ({
    daily: taskBoard(save.gorev, save.odul, today).daily.filter((x) => x.done).length,
    tier: tierOf(seasonPoints(save.odul)[today.slice(0, 7)] ?? 0),
  }), [save.gorev, save.odul, today])
  /** Etkinlik ekranının Geri'si: Modlar'dan mı, Görevler'den mi gelindi */
  const returnFromEvent = useRef<Screen>('modes')
  /** Görevler satırından açılan ekranın Geri'si Görevler'e döner; koşu başlayınca ya da ana menüde bağ kopar */
  const fromTasks = useRef(false)
  const backFrom = (usual: Screen) => {
    const to = fromTasks.current ? 'gorevler' : usual
    // görevin açtığı süzgeç görevle kapanır
    if (fromTasks.current) setCityFilter('all')
    fromTasks.current = false
    setScreen(to)
  }
  /** Skor Tablosu'nun Geri'si geldiği ekrana döner (şehir kartı, Modlar, Görevler); başka yerden açıldıysa ana menüye */
  const lastScreen = useRef<Screen>('title')
  const scoresFrom = useRef<Screen>('title')
  useEffect(() => {
    if (screen === 'scores') scoresFrom.current = ['intro', 'modes', 'gorevler'].includes(lastScreen.current) ? lastScreen.current : 'title'
    lastScreen.current = screen
    if (screen === 'play' || screen === 'title') {
      if (fromTasks.current) setCityFilter('all')
      fromTasks.current = false
    }
    if (screen === 'title') {
      onWayRef.current = false
      forgetScroll()
    }
  }, [screen])
  // dar ekranda liste haritanın altında kalır: süzgeç seçilince sonuçların başı görünür
  const filterBox = useRef<HTMLDivElement>(null)
  const showFilter = useRef(false)
  const pickFilter = (f: CityFilter) => {
    showFilter.current = f !== 'all' && (f !== cityFilter || screen !== 'map')
    setCityFilter(f)
  }
  useEffect(() => {
    if (!showFilter.current || screen !== 'map') return
    showFilter.current = false
    filterBox.current?.scrollIntoView({ block: 'start' })
  }, [screen, cityFilter])
  /** bitmemiş göreve dokunuldu: görevin yapılacağı ekran, işe yarayan süzgeciyle açılır; kilitli mod yerine onu açan ekran gelir */
  const openTask = (place: TaskPlace) => {
    ui()
    const mode = place === 'kural' && !Object.keys(save.best).length ? 'yeni' : place === 'kum' && [...CHALLENGES, ...MASTER_COURSES].filter((c) => save.challenges?.[c.id]).length < KUM_UNLOCK ? 'mucadele' : place
    // Etkinlik ekranının Geri'si ayrıdır (`returnFromEvent`)
    fromTasks.current = mode !== 'gunluk' && mode !== 'etkinlik'
    if (mode === 'etkinlik') returnFromEvent.current = 'gorevler'
    if (mode === 'gunluk') setScreen('modes')
    else if (mode === 'dunya') openBook('avrupa')
    else if (mode === 'mucadele') setScreen('challenges')
    else if (mode === 'kural') setScreen('ruleSetup')
    else if (mode === 'kum') setScreen('kumsaati')
    else if (mode === 'etkinlik') setScreen('etkinlik')
    else {
      // bitmiş şehirlerde eksik hatıra yoksa hatıra yeni şehirde toplanır
      const anyMissing = LEVELS.some((l) => save.best[l.id]?.items.some((got) => !got))
      pickFilter(mode === 'eksik' && anyMissing ? 'missing' : mode === 'altinsiz' ? 'nogold' : 'new')
      setScreen('map')
    }
  }
  const dailyLevel = ALL_LEVELS.find((l) => l.id === daily.levelId)!

  if (pauseKeys && screen !== 'pause') setPauseKeys(false)
  /** iki kişilik tuşlar: oyuncunun ataması ya da varsayılan (WASD + F, oklar + Enter) */
  const duoKeys = normalizeDuo(save.duoKeys)

  /** bugünün hakkı kullanıldı mı: başlandıysa (yarıda bırakılsa da) ya da bitirildiyse */
  const dailyUsed = dailyTaken(today, save.dailyTry, save.meydan?.day)

  /** Günlük Meydan Okuma: herkes için aynı şehir ve kural; günde tek hak, ilerlemeye dokunmaz */
  const startDaily = () => {
    if (dailyUsed) {
      setCpToast({ at: Date.now() + 1, text: t('Bugünkü hakkını kullandın. Yarın yeni bir şehir.') })
      return
    }
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    triesRef.current = 0
    quitSentRef.current = false
    modeRef.current = { kind: 'daily', run: daily }
    loadLevel(ALL_LEVELS.findIndex((l) => l.id === daily.levelId), 'play')
    beginPlay()
    const miss = extraMissing(daily.rule, daily.day)
    setCpToast({ at: Date.now() + 1, text: `${t(DAILY_RULES[daily.rule].name)}: ${t(ruleText(daily.rule, true))}${miss ? ` ${t('Eksik her hatıra +{s} sn.', { s: miss })}` : dailyNet(daily.day) ? ` ${t('Her hatıra −{h} sn, pul ve nazar −{p} sn.', { h: PICKUP_SECONDS.item, p: PICKUP_SECONDS.stamp })}` : ''}` })
  }

  /** sıralamalı günlük koşu sürüyor mu (mola menüsü buna göre) */
  const rankedDaily = modeRef.current?.kind === 'daily' && !modeRef.current.free
  // tek hak kapıyı açınca değil yola çıkınca harcanır: bakıp çıkan yeni oyuncunun günü yanmasın
  const dailyMoved = rankedDaily && hud.time > 0
  const dailyDay = modeRef.current?.kind === 'daily' ? modeRef.current.run.day : ''
  useEffect(() => {
    if (dailyMoved) patch({ dailyTry: dailyTryKey(dailyDay) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dailyMoved, dailyDay])
  /**
   * Sıralamalı günlüğü yarıda bırakan yolcu: çıkana dek oynadığı süre ve düşüş skor tablosunun "Yarıda Bıraktı" listesine
   * bir kez gider (çıkış onayında ya da koşu sürerken sayfa kapanınca; bitiş ekranında gitmez, bitirince liste onu göstermez)
   */
  const sendDailyQuit = () => {
    const m = modeRef.current
    const w = worldRef.current
    const p = saveRef.current?.player
    if (quitSentRef.current || m?.kind !== 'daily' || m.free || !w || !p || w.time < 1 || (screenRef.current !== 'play' && screenRef.current !== 'pause')) return
    quitSentRef.current = true
    const body = JSON.stringify({ level: 'gunluk-y', day: m.run.day, timeMs: Math.round((w.time + clockRef.current.extra) * 1000), deaths: w.deaths, playerId: p.id, token: p.token })
    fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true })
      .catch(() => {})
      .finally(invalidateRanks)
  }
  const quitRef = useRef(sendDailyQuit)
  quitRef.current = sendDailyQuit
  useEffect(() => {
    const away = () => quitRef.current()
    window.addEventListener('pagehide', away)
    return () => window.removeEventListener('pagehide', away)
  }, [])
  /** baştan başlama süreyi ve düşüşü sıfırlamaz: günlükte tek hak, Kum Saati'nde banka akmaya devam eder */
  const keepRestart = rankedDaily || !!kumRef.current || !!kupaRef.current
  /** Tek Can / Bayraksız: checkpoint yok (R ve moladaki düğme kapalı; düşünce zaten şehrin başına dönülür) */
  const noCheckpoint = modeRef.current?.kind === 'daily' && !!(DAILY_RULES[modeRef.current.run.rule].oneLife || DAILY_RULES[modeRef.current.run.rule].noFlags)
  noCheckpointRef.current = noCheckpoint
  /** şehir kartında "Baştan Başla" bir kez basılan şehir: yarım koşu ancak ikinci basışta silinir */
  const [silAsk, setSilAsk] = useState<string | null>(null)
  useEffect(() => {
    if (screen !== 'intro') setSilAsk(null)
    if (screen === 'play' && !history.state?.oyun) history.pushState({ oyun: true }, '')
  }, [screen])
  useEffect(() => {
    if (screen !== 'pause') {
      setPauseHero(null)
      setPauseSet(false)
    }
  }, [screen])
  /** düz şehir koşusu (mod, parkur, Boss Rush, özel harita değil): molada yolcu burada değişebilir, baştan yükleme şehri yükler */
  const plainRun = !modeRef.current && !rushRef.current && !challengeRef.current && !customRef.current && !kupaRef.current
  resumeNRef.current = resumeN
  plainRef.current = plainRun
  exitAskRef.current = exitAsk
  /** Mola'dan devam: Esc / Devam Et. Sayım sürerken ya da çıkış onayı açıkken Esc yalnız onları kapatır */
  const resume = () => {
    if (screenRef.current !== 'pause') return
    if (exitAskRef.current) return setExitAsk(null)
    if (resumeNRef.current !== null) return setResumeN(null)
    // yola çıkılmamışsa (süre işlemiyor) sayıya gerek yok
    if (saveRef.current?.countdown === false || (worldRef.current?.time ?? 0) < 0.05) return setScreen('play')
    setResumeN(3)
  }
  resumeRef.current = resume
  useEffect(() => {
    if (resumeN === null) return
    if (resumeN <= 0) {
      setResumeN(null)
      setScreen('play')
      return
    }
    const id = setTimeout(() => setResumeN((n) => (n === null ? null : n - 1)), 650)
    return () => clearTimeout(id)
  }, [resumeN, setScreen])
  useEffect(() => {
    if (screen !== 'pause') {
      setResumeN(null)
      setExitAsk(null)
    }
  }, [screen])
  /** günlükte "Baştan Başla": şehrin başına döner, süre ve düşüş sürer (tek hak) */
  const restartKeep = () => {
    const w = worldRef.current
    if (!w) return
    const w2 = new World(w.level)
    w2.time = w.time
    w2.deaths = w.deaths
    w2.started = true
    worldRef.current = w2
    rendererRef.current?.setLevel(w2)
    setScreen('play')
  }

  /** mücadele bitişinde aynı öbekte sıradaki açık mücadele: turnuva ve günün mücadelesi kendi sırasını izler */
  const challengeNext =
    screen === 'challengeEnd' && challengeResult && !challengeResult.week && !challengeResult.daily
      ? nextChallenge(ALL_CHALLENGES.find((c) => c.id === challengeResult.id)!, new Set(Object.keys(save.best)), save.challenges ?? {})
      : null
  const restartRef = useRef<() => void>(() => {})
  restartRef.current = () => {
    const w = worldRef.current
    if (w && donusHakki(w)) return
    if (keepRestart) restartKeep()
    else {
      if (plainRun) yarimSil(w?.level.id ?? '')
      loadLevel(levelRef.current, 'play')
      // kulede kalan haklar yazar
      if (rushRef.current?.kind !== 'kule') setCpToast({ at: Date.now() + 1, text: challengeRef.current ? `▲ ${t(challengeRef.current.name)} · ${t('Baştan başladın')}` : t('Baştan başladın') })
    }
  }

  /**
   * Açık bitiş ekranının skoru (Rahat Mod yazmaz). Net süreli koşuda ham süre ve toplananlar gider, skoru sunucu hesaplar
   * (hile önleme ham süreye bakar); Kum Saati'ni lib/hourglass.ts kumCheck doğrular.
   */
  const skorIsi = ((): ScoreJob | null => {
    const is = (sonuc: object & { relaxed?: boolean }, body: ScoreBody): ScoreJob | null => (sonuc.relaxed ? null : { sonuc, body })
    if (screen === 'dailyEnd' && dailyResult) {
      const r = dailyResult
      const body = r.event ? { level: 'etkinlik', week: r.event, city: r.run.levelId } : r.free ? { level: 'kural', city: r.run.levelId, rule: r.run.rule } : { level: 'gunluk', day: r.run.day, ...(dailyNet(r.run.day) ? { rawMs: r.timeMs, stamp: !!r.stamp, charm: !!r.charm } : {}) }
      return is(r, { ...body, timeMs: r.scoreMs, deaths: r.deaths, items: r.found })
    }
    if (screen === 'plusEnd' && plusResult) {
      const r = plusResult
      const net = r.mode === 'cesni' || r.mode === 'hasat'
      return is(r, { level: PLUS_HEAD[r.mode], day: r.day, ...(net ? { rawMs: r.timeMs, stamp: !!r.stamp, charm: !!r.charm } : {}), timeMs: r.scoreMs, deaths: r.deaths, items: r.found })
    }
    if (screen === 'kumEnd' && kumResult?.splits.length) return is(kumResult, { level: 'kumsaati', week: kumResult.week, n: kumResult.splits.length, ms: kumResult.ms, deaths: Math.min(9999, kumResult.deaths) })
    if (screen === 'challengeEnd' && challengeResult) {
      const r = challengeResult
      const body = r.week ? { level: 'turnuva', week: r.week, challenge: r.id } : r.daily ? { level: 'gunluk-m', day: r.daily } : { level: `mucadele-${r.id}` }
      return is(r, { ...body, timeMs: r.timeMs, deaths: r.deaths, items: 0 })
    }
    if (screen === 'tournamentEnd' && tourResult) {
      const { run } = tourResult
      return is(tourResult, { level: 'turnuva', week: tourResult.week, city: tourResult.city, timeMs: run.raw, deaths: run.deaths, items: run.items, stamp: run.stamp, charm: run.charm })
    }
    if (screen === 'rushEnd' && rushResult && rushResult.kind !== 'kule') {
      const r = rushResult
      const body = r.kind === 'tur' ? { level: 'tur' } : r.daily ? { level: 'gunluk-b', day: r.daily } : { level: 'bossrush', variant: r.variant ?? 'duz', bosses: r.bosses }
      return is(r, { ...body, timeMs: r.timeMs, deaths: r.deaths, items: 0 })
    }
    return null
  })()
  // oturum artık geçerli değilse (hesap silinmiş, başka yerden çıkılmış) bitiş ekranı yeniden giriş ister
  const skor = useScore(skorIsi, save.player, (p) => persist((s) => (s.player?.token === p.token ? { ...s, player: null } : s)))
  const skorSira = skor.data.rank ?? null
  const skorHata = skor.hata ? <ScoreError hata={skor.hata} onRetry={skor.yeniden} /> : null

  /** Mücadele haritası: şehrin en sıkı kesiti; ilerlemeye ve şehir rekoruna dokunmaz */
  const startChallenge = (c: MapChallenge, week: string | null = null, dailyDay: string | null = null) => {
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    modeRef.current = null
    rivalRef.current = null
    // sonuç ekranı koşu sürerken insin: bitişte ağ kopuksa da açılır
    loadCourses()
    challengeRef.current = c
    tournamentRef.current = week
    dailyChRef.current = dailyDay
    loadLevel(ALL_LEVELS.findIndex((l) => l.id === c.level), 'play')
    beginPlay()
    setCpToast(c.power ? null : { at: Date.now() + 1, text: `${week ? `${t('Turnuva')} · ` : dailyDay ? `${t('Günün Mücadelesi')} · ` : '▲ '}${t(c.name)}` })
  }

  /**
   * Turnuva 2.0: haftanın üç şehrinden biri, tam şehir (hatıra, pul, nazar, boss). Kilitli şehir de koşulur (Günlük Meydan Okuma
   * gibi); ilerlemeye, şehir rekoruna ve hayaletine dokunmaz. Sınırsız deneme, en iyi net süre sayılır.
   */
  const startTournamentCity = (city: string, stage: number) => {
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    modeRef.current = null
    rivalRef.current = null
    challengeRef.current = null
    tournamentRef.current = tournamentWeek(today)
    dailyChRef.current = null
    customRef.current = null
    loadLevel(ALL_LEVELS.findIndex((l) => l.id === city), 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: `${t('Turnuva')} · ${t('{i}. Aşama', { i: stage + 1 })} · ${t('Her hatıra −{h} sn, pul ve nazar −{p} sn.', { h: PICKUP_SECONDS.item, p: PICKUP_SECONDS.stamp })}` })
  }

  /** Sakin Gezi: şehri düşüşsüz, süresiz gez; özel harita yolunu kullanır (ilerlemeye, rekora, deftere dokunmaz) */
  const startCalm = (idx: number) => {
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    modeRef.current = null
    rivalRef.current = null
    challengeRef.current = null
    tournamentRef.current = null
    customRef.current = { ...LEVELS[idx], calm: true }
    loadLevel(idx, 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: `${t('Sakin Gezi')} · ${LEVELS[idx].name}` })
  }

  /** Haftanın Şehri (Görevler): açık şehrin kartı düz şehir koşusu olarak açılır; ödül ve sıralama koşu sonunda kendiliğinden */
  const startWeekCity = (idx: number) => {
    if (!cityOpenAt(idx, save.unlocked, save.best)) return
    ui()
    rushRef.current = null
    modeRef.current = null
    rivalRef.current = null
    challengeRef.current = null
    tournamentRef.current = null
    dailyChRef.current = null
    customRef.current = null
    kumRef.current = null
    loadLevel(idx)
  }

  /** Hikâye Gezisi: Sakin Gezi yolu (düşüş sayılmaz, süre ve rekor yok) + şehir insanlarıyla konuşma */
  const startStory = (idx: number) => {
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    modeRef.current = null
    rivalRef.current = null
    challengeRef.current = null
    tournamentRef.current = null
    talkRef.current = -1
    setTalkNpc(-1)
    customRef.current = { ...LEVELS[idx], calm: true, story: true }
    loadLevel(idx, 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: `${t('Hikâye Gezisi')} · ${LEVELS[idx].name}` })
  }

  /** Günün Mücadelesi: bugünün kesiti, herkes için aynı; serbest tekrar, skor yalnız en iyisi */
  const startDailyMini = () => {
    const c = CHALLENGES.find((x) => x.id === dailyMini(today))
    if (c) startChallenge(c, null, today)
  }

  /** Günün Boss'u: bugünün şehrinin boss arenası; serbest tekrar, skor yalnız en iyisi */
  const startDailyBoss = () => {
    const idx = dailyBoss(today, LEVELS, ALL_LEVELS)
    soundRef.current?.unlock()
    ui()
    modeRef.current = null
    challengeRef.current = null
    tournamentRef.current = null
    dailyChRef.current = null
    rivalRef.current = null
    rushRef.current = { kind: 'boss', daily: today, order: [idx], i: 0, timeMs: 0, deaths: 0 }
    loadLevel(idx, 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: `${t('Günün Boss’u')} · ${LEVELS[idx].name}` })
  }

  /**
   * Günün Çeşitleri (lib/dailyPlus.ts): Boss Üçlüsü, Çeşni, Hasat ve üç Günün Parkuru. Serbest tekrar; günlük tek hakkına dokunmaz, skor
   * yalnız o günün en iyisi. Boss Üçlüsü `rushRef.gauntlet`, Çeşni ve Hasat serbest günlük koşusu (`Mode.plus`),
   * Günün Parkurları mücadele koşusu (`challengeRef.daily`).
   */
  /** bitişten sonra önerilecek çeşit: bugün henüz bitmemiş ilk çeşit (çeşidin kendisi hariç) */
  const nextPlus = (from: PlusMode): PlusMode | null => PLUS_MODES.find((m) => m !== from && !(save.trio?.day === today && save.trio[m] !== undefined)) ?? null
  const startPlus = (mode: PlusMode) => {
    if (!plusOpen(today)) return
    const info = plusToday(mode, today)
    if (!info.levelIds.length) return
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    modeRef.current = null
    challengeRef.current = null
    tournamentRef.current = null
    dailyChRef.current = null
    rivalRef.current = null
    triesRef.current = 0
    const name = t(PLUS_NAME[mode])
    if (mode === 'boss3') {
      const order = dailyGauntlet(today, LEVELS, ALL_LEVELS)
      rushRef.current = { kind: 'boss', daily: today, gauntlet: true, order, i: 0, timeMs: 0, deaths: 0 }
      loadLevel(order[0], 'play')
      beginPlay()
      setCpToast({ at: Date.now() + 1, text: `${name} · ${t('Boss {i}/{n}', { i: 1, n: order.length })}` })
      return
    }
    const idx = ALL_LEVELS.findIndex((l) => l.id === info.levelIds[0])
    if (idx < 0) return
    if (isParkur(mode)) challengeRef.current = gunlukParkur(mode, today)
    else {
      // Hasat kuralsız koşudur: tarafsız `ceza` kuralı yalnız dünyayı kurar, skoru `harvestScore` hesaplar
      modeRef.current = { kind: 'daily', free: true, plus: mode, run: { day: today, levelId: info.levelIds[0], rule: mode === 'cesni' ? info.rule! : 'ceza' } }
    }
    loadLevel(idx, 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: `${name} · ${isParkur(mode) ? info.levelIds.map((id) => localize(ALL_LEVELS.find((l) => l.id === id)!, lang).name).join(' · ') : ALL_LEVELS[idx].name}${mode === 'cesni' && info.rule ? ` · ${t(DAILY_RULES[info.rule].name)}` : ''}` })
  }

  /** oyun içi düzenleyici: kodla (ve kendi yayınının kimliğiyle) ya da kayıtlı çalışmayla açılır */
  const [editStart, setEditStart] = useState<{ code?: string; yayin?: number }>({})
  const openEditor = (code?: string, yayin?: number) => {
    ui()
    setEditStart({ code, yayin })
    setScreen('editor')
  }
  /** düzenleyiciden ya da galeriden gelen kodu oyunda aç: özel harita kartı (Başla ile oynanır) */
  const openCustomCode = (code: string) => {
    const d = decodeMap(code)
    setCustom('error' in d ? { error: d.error } : { code, level: customLevel(d.map, d.city, d.texts) })
    setScreen('custom')
  }
  const inGameNav: InGameNav = { play: openCustomCode, edit: openEditor, community: () => (ui(), setScreen('community')), back: () => setScreen('modes'), start: editStart }

  /** Özel harita: düzenleyiciden gelen kod; ilerlemeye ve rekorlara dokunmaz */
  const startCustom = () => {
    if (!custom || 'error' in custom) return
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    modeRef.current = null
    rivalRef.current = null
    challengeRef.current = null
    tournamentRef.current = null
    customRef.current = custom.level
    loadLevel(LEVELS.findIndex((l) => l.city === custom.level.city), 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: t('Özel Harita') })
  }

  /** Mağaza: parça karşılığı aksesuar alır ve o yolcuya takar (alınan parça yalnız o yolcunun olur) */
  const buyAccessory = (who: Hero, id: AccessoryId) => {
    const item = ACCESSORIES.find((a) => a.id === id)
    const cur = saveRef.current ?? save
    if (!item || item.seals !== undefined || (item.for && item.for !== CHARACTERS[who].pool) || walletFor(cur, who) < item.price) return
    buyChime()
    persist((s) => ({ ...s, owned: { ...(s.owned ?? {}), [ownedKey(who, id)]: true }, kits: { ...s.kits, [who]: { ...kitOf(s, who), [item.slot]: id } } }))
  }
  /** kombini yolcuya giydirir (yuva başına bir parça) ve görünümünü (saç, ten, kıyafet, ifade, duruş) kaydeder */
  const wearKit = (who: Hero, k: Kit) => {
    ui()
    persist((s) => ({ ...s, kits: { ...s.kits, [who]: { head: k.head, face: k.face, back: k.back } }, looks: { ...s.looks, [who]: wornLook(who, k.look) } }))
  }
  /** Mağaza: ücretli görünüm seçeneğini (saç stili, renk, desen, duruş…) alır ve o yolcuya takar */
  const buyLook = (who: Hero, axis: Axis, id: string) => {
    const o = optionsFor(who, axis).find((x) => x.id === id)
    const cur = saveRef.current ?? save
    if (!o || o.price <= 0 || walletFor(cur, who) < o.price) return
    buyChime()
    persist((s) => ({ ...s, owned: { ...(s.owned ?? {}), [lookKey(who, axis, id)]: true }, looks: { ...s.looks, [who]: normalizeLook(who, { ...s.looks?.[who], [axis]: id }) } }))
  }

  /**
   * Mağaza toplu alım (set ya da denenen kombin): eksik parçaların hepsini tek seferde alır, yarım alım yok
   * (game/sets.ts planBundleBuy); `wear` ise kombini de giydirir, değilse Mağaza "Seti Giy" sorar
   */
  const buyBundle = (who: Hero, k: Kit, wear: boolean) => {
    const cur = saveRef.current ?? save
    // serbest renk kilitleri (`#rrggbb`, eksen başına bir kez) aynı alımın parçasıdır: ya hepsi ya hiçbiri
    const locks = customLocksNeeded(who, k.look, cur.owned)
    const lockPrice = customLocksPrice(locks)
    const st = bundleStatus(who, kitParts(who, k), cur.owned, ustaCount)
    if (st.sealed.length || st.price + lockPrice > walletFor(cur, who) || (!st.missing.length && !locks.length)) return
    buyChime()
    persist((s) => ({
      ...s,
      owned: { ...(s.owned ?? {}), ...Object.fromEntries(st.missing.map((p) => [partKey(who, p), true])), ...Object.fromEntries(locks.map((ax) => [lookKey(who, ax, CUSTOM_KEY), true])) },
      ...(wear ? { kits: { ...s.kits, [who]: { head: k.head, face: k.face, back: k.back } }, looks: { ...s.looks, [who]: wornLook(who, k.look) } } : {}),
    }))
  }
  /** Mağaza → Dolabım: takılı kombini kayıtlı kombin yuvasına yazar (null: yuvayı boşaltır) */
  const saveOutfit = (who: Hero, i: number, k: Kit | null) => {
    ui()
    persist((s) => ({ ...s, outfits: setOutfit(s.outfits, who, i, k ? toOutfit(k) : null) }))
  }

  /** Mağaza vitrini: günün indirimli öğesini alır ve takar; indirim farkı `v:` bitinden cüzdana geri eklenir (dealRefund) */
  const buyDeal = (who: Hero, i: number) => {
    const d: Deal | undefined = vitrinFor(today, who)[i]
    const cur = saveRef.current ?? save
    if (!d || cur.owned?.[dealKey(d, who)] || walletFor(cur, who) < d.sale) return
    buyChime()
    const bit = `v:${today}:${who}`
    persist((s) => ({
      ...s,
      owned: { ...(s.owned ?? {}), [dealKey(d, who)]: true },
      odul: { ...(s.odul ?? {}), [bit]: (s.odul?.[bit] ?? 0) | (1 << i) },
      ...(d.kind === 'acc' ? { kits: { ...s.kits, [who]: { ...kitOf(s, who), [ACCESSORIES.find((a) => a.id === d.id)!.slot]: d.id } } } : { looks: { ...s.looks, [who]: normalizeLook(who, { ...s.looks?.[who], [d.axis]: d.id }) } }),
    }))
  }

  /**
   * Görevler: biten koşunun sayıları (lib/quests.ts applyRun) kayda yazılır; bu koşuyla biten görevlerin metni döner.
   * Kayıt en güncel hâlinden türer; ekranın kopyası eskiyse koşu güncel kayda yeniden uygulanır (sayaç iki kez artmaz).
   */
  const reportRun = (r: RunReport): TaskDone[] => {
    if (r.relaxed) return []
    const day = istanbulDay(new Date())
    const cur = saveRef.current ?? save
    const res = applyRun(cur.gorev, cur.odul, r, day)
    if (res.gorev === cur.gorev && res.odul === cur.odul) return []
    persist((s) => {
      const x = s.gorev === cur.gorev && s.odul === cur.odul ? res : applyRun(s.gorev, s.odul, r, day)
      return { ...s, gorev: x.gorev, odul: x.odul ?? undefined }
    })
    return res.done
  }
  /** bitiş ekranı kendi listesini taşımıyorsa biten görevler ekranın altında kısa bir şeritte */
  const noteTasks = (done: TaskDone[]) => {
    if (done.length) setTaskNote({ at: Date.now(), done })
  }

  /** Arkadaş listesine ekler ya da çıkarır (skor tablosundaki ☆) */
  const toggleFriend = (name: string) => {
    setSave((prev) => {
      const list = prev.friends ?? []
      const key = name.toLocaleLowerCase('tr')
      const has = list.some((f) => f.toLocaleLowerCase('tr') === key)
      const next = { ...prev, friends: has ? list.filter((f) => f.toLocaleLowerCase('tr') !== key) : [...list, name].slice(-50) }
      writeSave(next)
      return next
    })
  }

  /** Kurallı Koşu: oyuncunun seçtiği şehir ve kural; rekoru cihazda (ve hesapta) tutulur */
  const startRule = (levelIdx2: number, rule: DailyRule) => {
    soundRef.current?.unlock()
    ui()
    rushRef.current = null
    triesRef.current = 0
    modeRef.current = { kind: 'daily', free: true, run: { day: today, levelId: LEVELS[levelIdx2].id, rule } }
    loadLevel(levelIdx2, 'play')
    beginPlay()
    setCpToast({ at: Date.now() + 1, text: `${t(DAILY_RULES[rule].name)}: ${t(DAILY_RULES[rule].text)}` })
  }

  /** Haftanın Etkinliği: haftanın kuralıyla seçilen şehir; serbest koşu gibi işler, skor etkinlik tablosuna gider */
  const startEvent = (cityId: string) => {
    const ev = eventFor(mondayOf(today))
    const idx = LEVELS.findIndex((l) => l.id === cityId)
    if (idx < 0 || !ev.cities.includes(cityId)) return
    startRule(idx, ev.rule)
    if (modeRef.current?.kind === 'daily') modeRef.current.event = ev.week
  }

  /** Çarkıfelek: çarkın seçtiği şehir ve kural, serbest Kurallı Koşu olarak; bitince çarkın ödülü (finish) */
  const startCark = (levelId: string, rule: DailyRule) => {
    const idx = LEVELS.findIndex((l) => l.id === levelId)
    if (idx < 0) return
    startRule(idx, rule)
    if (modeRef.current?.kind === 'daily') modeRef.current.cark = true
  }

  // zor modun görüntüsü (karanlık, ters ekran) yalnız oyunda: menülere ve bitiş ekranına taşınmasın
  useEffect(() => {
    if (screen === 'play' || screen === 'pause' || screen === 'photo') return
    const r0 = rendererRef.current
    if (r0) {
      r0.dark = false
      r0.hiddenSpikes = false
      r0.ghostGround = false
      r0.quake = false
      if (r0.zoom !== 1) {
        r0.zoom = 1
        window.dispatchEvent(new Event('resize'))
      }
    }
    if (canvasRef.current) canvasRef.current.style.transform = ''
  }, [screen])

  // başarım bildirimi: kazanılıp henüz gösterilmemiş olanlar (ilk açılışta birikmiş olanlar tek bildirimde)
  const newsUp = screen === 'title' && showNews
  useEffect(() => {
    // güncelleme notu açıkken beklenir: şerit notun başlığını örtüyordu
    if (!ready || quiet || newsUp) return
    const fresh = freshAchievements(save)
    if (!fresh.length) return
    setAchToast({ at: Date.now(), name: t(fresh[0].name), icon: fresh[0].icon, more: fresh.length - 1 })
    setSave((prev) => {
      const next = { ...prev, ach: { ...(prev.ach ?? {}), ...Object.fromEntries(fresh.map((a) => [a.id, true])) } }
      writeSave(next)
      return next
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save, ready, quiet, newsUp])
  useEffect(() => {
    if (!achToast) return
    const id = setTimeout(() => setAchToast(null), 3400)
    return () => clearTimeout(id)
  }, [achToast])

  /** Skor tablosundan: o yolcunun bu şehirdeki hayaletine karşı koş (bulunamazsa nedenini döndürür) */
  const startRace = async (idx: number, name: string): Promise<string | null> => {
    try {
      const r = await fetch(`/api/ghosts?level=${ALL_LEVELS[idx].id}&name=${encodeURIComponent(name)}`)
      if (!r.ok) return t('Bu yolcunun bu şehirde hayaleti yok.')
      const g = (await r.json()) as { name: string; hero: CharacterId; timeMs: number; data: number[] }
      soundRef.current?.unlock()
      ui()
      modeRef.current = null
      rushRef.current = null
      rivalRef.current = { level: ALL_LEVELS[idx].id, name: g.name, timeMs: g.timeMs, run: { hero: g.hero, data: g.data } }
      loadLevel(idx, 'play')
      beginPlay()
      setCpToast({ at: Date.now() + 1, text: t('{name} hayaletiyle yarış: {time}', { name: g.name, time: formatTime(g.timeMs) }) })
      return null
    } catch {
      return t('Hayalet şu an alınamıyor.')
    }
  }

  const setDuel = (d: Duel | null) => {
    duelRef.current = d
    setDuelState(d)
  }

  /** Düello'da sıradaki koşu: oyuncunun kılığı ve (varsa) rakibin hayaletiyle */
  const duelGo = () => {
    const d = duelRef.current
    if (!d) return
    soundRef.current?.unlock()
    ui()
    if (d.setup.style === 'yanyana') return setScreen('race')
    rushRef.current = null
    modeRef.current = { kind: 'duel' }
    loadLevel(d.setup.level, 'play')
    if (rendererRef.current) rendererRef.current.character = CHARACTERS[d.setup.heroes[d.turn]]
    beginPlay()
  }

  /** Yan yana yarışın turu bitti: ikisinin koşusu birlikte yazılır */
  const raceDone = (runs: [DuelRun, DuelRun]) => {
    const d = duelRef.current
    if (!d) return
    const rounds = d.rounds.map((r) => [...r]) as DuelRounds
    const terms = duelTerms(d.setup)
    rounds[d.round] = runs.map((r, k) => ({ ...r, score: r.score >= DNF ? DNF : duelScoreWith(terms, k as 0 | 1, r.timeMs, r.deaths, r.items ?? 0) })) as [DuelRun, DuelRun]
    if (duelResult(rounds, d.setup.bestOf).over) {
      setDuel({ ...d, rounds })
      addFeat('duel')
      setScreen('duelEnd')
    } else {
      rounds.push([null, null])
      setDuel({ ...d, rounds, round: d.round + 1 })
      setScreen('duelTurn')
    }
  }

  const duelStart = (setup: DuelSetupValue) => {
    duelGhostRef.current = null
    setDuel({ setup, rounds: [[null, null]], round: 0, turn: 0 })
    setScreen('duelTurn')
  }

  // ekran açılışı: kartların kademeli girişi (`.stagger`) yalnız ekran ilk açıldığında oynar; ekran içindeki sekme
  // geçişlerinde (Defter, Skor Tablosu, Mağaza) yeniden oynayıp ızgarayı boş-dolu gösteriyordu (25 Kasım 2026)
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.enter = '1'
    const id = window.setTimeout(() => delete root.dataset.enter, 360)
    return () => window.clearTimeout(id)
  }, [screen])

  // müzik: oyunda şehrin teması (aynı şehirde yeniden başlayınca kesilmez), molada kısılır, menülerde jenerik
  useEffect(() => {
    const snd = soundRef.current
    if (!snd) return
    snd.duck(screen === 'pause' || screen === 'photo')
    if (screen === 'play') snd.setMusic(ALL_LEVELS[levelIdx].city)
    // yan yana yarış kendi şehrinin müziğini çalar (Race bileşeni); menü teması üstüne binmesin
    else if (screen === 'race') snd.setMusic(LEVELS[duelRef.current?.setup.level ?? levelIdx].city)
    else if (screen !== 'pause' && screen !== 'photo') snd.playTheme()
  }, [screen, levelIdx, ready])

  // menüye dönünce koşu ve mod biter; oyundaki karakter yine kayıttaki olur
  useEffect(() => {
    // menü ekranlarının hepsi: yarım kalan mod bir sonraki normal koşuya taşınmasın
    if (!['map', 'title', 'modes', 'name', 'story', 'intro', 'character', 'notebook', 'scores', 'controls', 'ruleSetup', 'rageSetup', 'rageCourses', 'challenges', 'tournament', 'calmSetup', 'storySetup', 'invite', 'shop', 'cark', 'quiz', 'gorevler', 'etkinlik', 'dailyPlus', 'kumsaati', 'kupa'].includes(screen)) return
    flushStats()
    rushRef.current = null
    kumRef.current = null
    kupaRef.current = null
    rivalRef.current = null
    challengeRef.current = null
    tournamentRef.current = null
    dailyChRef.current = null
    customRef.current = null
    if (modeRef.current) {
      modeRef.current = null
      duelGhostRef.current = null
      if (rendererRef.current) rendererRef.current.character = CHARACTERS[heroId]
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen])

  // oyundaki karakter her an kayıttakini izler: kayıt hangi yoldan değişirse değişsin (seçim, bulut birleşmesi, giriş)
  // oyunda çizilen ile bölüm sonu, portre ve kartpostalda görünen hep aynı kişidir
  useEffect(() => {
    if (rendererRef.current) rendererRef.current.character = CHARACTERS[heroId]
  }, [heroId, ready])

  // atkı rengi: karakterin kendi atkısı (al) dışındaki seçim çizime bildirilir
  useEffect(() => {
    if (!rendererRef.current) return
    const sc = scarfFor(scarfIdOf(save, hero.id))
    rendererRef.current.scarf = sc.id === 'al' ? null : { color: sc.color, shade: sc.shade }
  }, [save.scarf, save.scarfs, hero.id, ready])

  /** ada "Yolculuğa Başla"dan gelindi: misafir sürerse ana menüye değil şehre gidilir (girişte bulut kaydı önce birleşir) */
  const onWayRef = useRef(false)
  const startJourney = () => {
    soundRef.current?.unlock()
    ui()
    if (isFresh(save)) {
      // yeni oyuncu: karakter seçimi → doğrudan oyun (en çok iki tık)
      if (!save.character) {
        pickThenPlayRef.current = true
        return setScreen('character')
      }
      return firstPlay()
    }
    if (!save.character) return setScreen('character')
    if (!save.player && !save.skippedName) {
      onWayRef.current = true
      return setScreen('name')
    }
    if (!save.seenStory) {
      setStoryPage(0)
      return setScreen('story')
    }
    loadLevel(yolIdx)
  }

  const pickCharacter = (id: CharacterId) => {
    ui()
    const next = { ...save, character: id }
    patch({ character: id })
    if (pickThenPlayRef.current && isFresh(next)) {
      pickThenPlayRef.current = false
      return firstPlay()
    }
    if (!next.player && !next.skippedName) setScreen('name')
    else if (!next.seenStory) {
      setStoryPage(0)
      setScreen('story')
    } else setScreen('title')
  }

  /** hesaptan ayrılınca (çıkış ya da silme) cihazdaki ilerleme temizlenir ki bu cihazı kullanan bir sonraki kişiye geçmesin */
  const leaveAccount = () => {
    const token = save.player?.token
    if (!token || saveRef.current?.player?.token !== token) return
    startup.current?.abort()
    persist((s) => s.player?.token === token ? { ...clearProgress(s), player: null, skippedName: true } : s)
    clearGhosts()
    setResumeIdx(0)
    setLogout('idle')
    returnRef.current = null
    setScreen('title')
  }

  const signOut = async (skipSync = false) => {
    const player = save.player
    const sync = syncRef.current
    if (!player || !sync || loggingOut || logoutRequest.current || saveRef.current?.player?.token !== player.token) return
    startup.current?.abort()
    const request = Symbol()
    logoutRequest.current = request
    const current = () => logoutRequest.current === request && syncRef.current === sync && saveRef.current?.player?.token === player.token
    try {
      if (!skipSync) {
        setLogout('syncing')
        await ensureRead.current?.()
        if (!current()) return
        const saved = await sync.flush()
        if (!current()) return
        if (!saved) return setLogout('unsynced')
      }
      setLogout('leaving')
      const closed = await signOutPlayer(player)
      if (!current()) return
      if (!closed) return setLogout('offline')
      leaveAccount()
    } finally {
      if (logoutRequest.current === request) logoutRequest.current = null
    }
  }

  // Sonuç ekranından gelen misafir geri dönünce aynı sonucunu görür.
  const guestFooter = (
    <div className="flex items-center justify-between gap-3 border-t border-line pt-3 short:pt-2">
      <button data-back className="pixel-btn back-btn shrink-0" onClick={() => {
        const target = returnRef.current ?? 'title'
        returnRef.current = null
        setScreen(target)
      }}>{ic(t('← Geri'))}</button>
      {draft?.mode !== 'login' && <Terms className="hidden text-right short:block" />}
      {!returnRef.current && (
        <button className="pixel-btn shrink-0 whitespace-nowrap text-[14px] short:px-3 short:text-[13px]" onClick={() => afterName({ skippedName: true })}>
          <BtnIcon kind="user" />
          {t('Misafir Olarak Devam Et')}
        </button>
      )}
    </div>
  )

  const afterName = (part: Partial<Save>) => {
    // giriş async biter: eski kopyayı değil yalnız değişen alanı yaz (arada yazılan rekor korunur)
    startup.current?.abort()
    patch(part)
    const next = { ...save, ...part }
    // günlük bitiş ekranından giriş yapmaya gelen oraya döner: skoru şimdi tabloya yazılır
    if (returnRef.current) {
      const to = returnRef.current
      returnRef.current = null
      return setScreen(to)
    }
    if (!next.seenStory) {
      setStoryPage(0)
      setScreen('story')
    } else if (onWayRef.current && !part.player) loadLevel(yolIdx)
    else setScreen('title')
  }

  finishRef.current = () => {
    const w = worldRef.current
    if (!w) return
    const relaxed = rahatBitis()
    const idx = levelRef.current
    const timeMs = Math.round((w.time + clockRef.current.extra) * 1000)
    // görevlerin saydığı koşu: sayaçlar kayda yazılıp sıfırlanmadan önce alınır
    const st = { ...statRef.current }
    const medalNo = (): RunReport['medal'] => {
      const m = medalFor(w.level, timeMs)
      return m === 'altin' ? 3 : m === 'gumus' ? 2 : m === 'bronz' ? 1 : 0
    }
    const report = (kind: RunReport['kind'], more: Partial<RunReport> = {}) => reportRun({ kind, deaths: w.deaths, dashes: st.dashes, stomps: st.stomps, jumps: st.jumps, items: 0, medal: 0, relaxed, ...more })
    flushStats(1)
    if (customRef.current?.calm) {
      // Sakin Gezi ve Hikâye Gezisi bitti: ilerlemeye, rekora ve deftere hiçbir şey yazılmaz (hikâye kaydı konuşurken yazılmıştır)
      const story = !!customRef.current.story
      customRef.current = null
      setCpToast({ at: Date.now() + 1, text: story ? t('Şehri gezdin. Hikâye Gezisi bitti.') : t('Şehri gezdin. Sakin Gezi bitti.') })
      setScreen('modes')
      return
    }
    if (customRef.current) {
      setCustomResult({ timeMs, deaths: w.deaths, found: w.pickups.filter((p) => p.taken).length, stamp: w.stampBox ? w.stampTaken : null, charm: w.charmBox ? w.charmTaken : null })
      setScreen('customEnd')
      return
    }
    const parkur = challengeRef.current?.daily
    if (parkur) {
      // Günün Parkurları: serbest tekrar, bugünün en iyisi trio izinde; skor kendi günlük tablosuna (plusEnd ekranı gönderir)
      const { kind: plusMode, day: plusDay } = parkur
      const deaths = w.deaths
      setSave((prev) => {
        const { mark, best } = markTrio(prev.trio, plusDay, plusMode, timeMs)
        setPlusResult({ mode: plusMode, day: plusDay, scoreMs: timeMs, timeMs, deaths, found: 0, best: best && !relaxed, bestMs: mark[plusMode] ?? timeMs, relaxed })
        if (relaxed || !best) return prev
        const next = { ...prev, trio: mark }
        writeSave(next)
        return next
      })
      setScreen('plusEnd')
      return
    }
    const kupa = kupaRef.current
    if (kupa) {
      // Bölge Kupası: ayak bitti, süre ve düşüş toplanır; sıradaki ayak ya da kupanın sonu (mücadele ve boss rekoru yazılmaz)
      noteTasks(report(kupa.legs[kupa.i]?.kind === 'kesit' ? 'mucadele' : 'boss'))
      const next = kupaNext(kupa, timeMs, w.deaths)
      if (kupaDone(next)) endKupa(next)
      else {
        kupaRef.current = next
        runKupaLeg()
      }
      return
    }
    const kum = kumRef.current
    if (kum && challengeRef.current) {
      // Kum Saati: kesit bitti, süresi bankadan düşer, payı eklenir; sıradaki kesit (mücadele rekoru yazılmaz)
      const ks = kumStatRef.current
      kumStatRef.current = { dashes: ks.dashes + st.dashes, stomps: ks.stomps + st.stomps, jumps: ks.jumps + st.jumps }
      const next = kumNext(kum, timeMs, w.deaths)
      if (!next) return endKumRef.current()
      kumRef.current = next
      if (kumDone(next)) endKumRef.current()
      else runKumCourse()
      return
    }
    const ch = challengeRef.current
    const week = tournamentRef.current
    const dayMini = dailyChRef.current
    if (ch && dayMini && !week) {
      const deaths = w.deaths
      setSave((prev) => {
        const old = prev.trio?.day === dayMini ? prev.trio.mini : undefined
        const { mark, best } = markTrio(prev.trio, dayMini, 'mini', timeMs)
        setChallengeResult({ id: ch.id, timeMs, deaths, best: best && !relaxed, prev: old, relaxed, daily: dayMini })
        // günün kesiti mücadelenin kendi rekorunu da tazeler
        const chBest = !relaxed && (prev.challenges?.[ch.id] === undefined || timeMs < prev.challenges[ch.id])
        if (relaxed || (!best && !chBest)) return prev
        const trio = best ? settleTrio(mark, dayMini, prev.meydan) : prev.trio
        if (trio && trio.days > (prev.trio?.days ?? 0)) queueMicrotask(() => setCpToast({ at: Date.now() + 1, text: makeT(langRef.current)('Günün Üçlüsü tamamlandı!') }))
        const next = { ...prev, trio, ...(chBest ? { challenges: { ...(prev.challenges ?? {}), [ch.id]: timeMs } } : {}) }
        writeSave(next)
        return next
      })
      noteTasks(report('mucadele', { medal: medalNo() }))
      setScreen('challengeEnd')
      return
    }
    if (ch && week) {
      const deaths = w.deaths
      setSave((prev) => {
        const old = prev.turnuva?.week === week ? prev.turnuva.best[ch.id] : undefined
        const { mark, best } = markTournament(prev.turnuva, week, ch.id, timeMs)
        setChallengeResult({ id: ch.id, timeMs, deaths, best: best && !relaxed, prev: old, relaxed, week })
        // turnuva koşusu mücadelenin kendi rekorunu da tazeler
        const chBest = !relaxed && (prev.challenges?.[ch.id] === undefined || timeMs < prev.challenges[ch.id])
        if (relaxed || (!best && !chBest)) return prev
        const next = { ...prev, turnuva: mark, ...(chBest ? { challenges: { ...(prev.challenges ?? {}), [ch.id]: timeMs } } : {}) }
        writeSave(next)
        return next
      })
      noteTasks(report('mucadele', { medal: medalNo() }))
      setScreen('challengeEnd')
      return
    }
    if (ch) {
      const deaths = w.deaths
      setSave((prev) => {
        const old = prev.challenges?.[ch.id]
        const best = !relaxed && (old === undefined || timeMs < old)
        setChallengeResult({ id: ch.id, timeMs, deaths, best, prev: old, relaxed })
        if (!best) return prev
        const next = { ...prev, challenges: { ...(prev.challenges ?? {}), [ch.id]: timeMs } }
        writeSave(next)
        return next
      })
      noteTasks(report('mucadele', { medal: medalNo() }))
      setScreen('challengeEnd')
      return
    }
    if (week && !ch) {
      // Turnuva 2.0: tam şehir bitti; aşamanın en iyi NET süresi (toplananlar düşer) haftanın izine yazılır, şehir rekoruna dokunmaz
      const city = w.level.id
      const run = { raw: timeMs, deaths: w.deaths, items: w.pickups.filter((p) => p.taken).length, stamp: !!w.stampBox && w.stampTaken, charm: !!w.charmBox && w.charmTaken }
      const net = netTime(timeMs, run)
      setSave((prev) => {
        const old = prev.turnuva?.week === week ? prev.turnuva.best[city] : undefined
        const { mark, best } = markTournament(prev.turnuva, week, city, net, run)
        setTourResult({ week, city, net, run, best: best && !relaxed, prev: old, relaxed })
        if (relaxed || !best) return prev
        const next = { ...prev, turnuva: settleTournamentRun(mark, week) }
        writeSave(next)
        return next
      })
      noteTasks(report('sehir', { levelId: city, items: run.items, dashes: dashRef.current, medal: medalNo() }))
      setScreen('tournamentEnd')
      return
    }
    const rush = rushRef.current
    if (rush?.kind === 'kule') {
      // kat geçildi: düşüşler zaten haktan sayıldı
      rush.timeMs += timeMs
      rush.i++
      if (rush.i < rush.order.length) {
        loadLevel(rush.order[rush.i], 'play')
        beginPlay()
        setCpToast({ at: Date.now() + 1, text: makeT(langRef.current)('Kat {i} · {lives}', { i: rush.i + 1, lives: '♥'.repeat(rush.lives ?? 0) }) })
        return
      }
      endTowerRef.current(true)
      return
    }
    if (rush) {
      rush.timeMs += timeMs
      rush.deaths += w.deaths
      rush.i++
      if (rush.i < rush.order.length) {
        loadLevel(rush.order[rush.i], 'play')
        beginPlay()
        setCpToast({ at: Date.now() + 1, text: makeT(langRef.current)(rush.kind === 'boss' ? 'Boss {i}/{n}' : 'Şehir {i}/{n}', { i: rush.i + 1, n: rush.order.length }) })
        return
      }
      rushRef.current = null
      const total = { timeMs: rush.timeMs, deaths: rush.deaths, bosses: rush.order.length + (rush.pairs?.filter((x) => x >= 0).length ?? 0) }
      if (rush.daily || rush.kind === 'boss') noteTasks(report('boss'))
      if (rush.daily && rush.gauntlet) {
        // Boss Üçlüsü: üç arena arka arkaya; toplam süre bugünün en iyisi olarak trio izine, tabloya `gunluk-r`
        const day = rush.daily
        setSave((prev) => {
          const { mark, best } = markTrio(prev.trio, day, 'boss3', total.timeMs)
          setPlusResult({ mode: 'boss3', day, scoreMs: total.timeMs, timeMs: total.timeMs, deaths: total.deaths, found: 0, best: best && !relaxed, bestMs: mark.boss3 ?? total.timeMs, relaxed })
          if (relaxed || !best) return prev
          const next = { ...prev, trio: mark }
          writeSave(next)
          return next
        })
        setScreen('plusEnd')
        return
      }
      if (rush.daily) {
        const day = rush.daily
        setSave((prev) => {
          const { mark, best } = markTrio(prev.trio, day, 'boss', total.timeMs)
          setRushResult({ ...total, best: best && !relaxed, relaxed, kind: 'boss', daily: day })
          if (relaxed || !best) return prev
          const trio = settleTrio(mark, day, prev.meydan)
          if (trio && trio.days > (prev.trio?.days ?? 0)) queueMicrotask(() => setCpToast({ at: Date.now() + 1, text: makeT(langRef.current)('Günün Üçlüsü tamamlandı!') }))
          const next = { ...prev, trio }
          writeSave(next)
          return next
        })
        setScreen('rushEnd')
        return
      }
      const kind = rush.kind
      const variant = rush.variant
      setSave((prev) => {
        if (kind === 'boss' && variant) {
          const old = prev.rushPlus?.[variant]
          const best = !relaxed && betterRush(total, old) === total && (!old || old.timeMs !== total.timeMs || old.bosses !== total.bosses)
          setRushResult({ ...total, best, relaxed, kind, variant })
          if (!best) return prev
          const next = { ...prev, rushPlus: { ...(prev.rushPlus ?? {}), [variant]: { timeMs: total.timeMs, bosses: total.bosses } } }
          writeSave(next)
          return next
        }
        if (kind === 'tur') {
          const old = prev[kind]
          const best = !relaxed && (!old || total.timeMs < old.timeMs)
          setRushResult({ ...total, best, relaxed, kind })
          if (!best) return prev
          const next = { ...prev, [kind]: { timeMs: total.timeMs, deaths: total.deaths } }
          writeSave(next)
          return next
        }
        const old = prev.rush
        const best = !relaxed && (!old || total.bosses > old.bosses || (total.bosses === old.bosses && total.timeMs < old.timeMs))
        setRushResult({ ...total, best, relaxed, kind })
        if (!best) return prev
        const next = { ...prev, rush: { timeMs: total.timeMs, bosses: total.bosses } }
        writeSave(next)
        return next
      })
      setScreen('rushEnd')
      return
    }
    const mode = modeRef.current
    if (mode?.kind === 'daily' && mode.plus) {
      // Günün Çeşitleri: Çeşni (günlük net skor × çarpan) ve Hasat (iki kat toplanan indirimi); serbest tekrar, en iyisi trio izinde
      const found = w.pickups.filter((p) => p.taken).length
      const picked = { stamp: !!w.stampBox && w.stampTaken, charm: !!w.charmBox && w.charmTaken }
      const part = mode.plus
      const day = mode.run.day
      const deaths = w.deaths
      const scoreMs = part === 'cesni' ? twistScore(dailyScore(mode.run.rule, timeMs, deaths, found, day, picked)) : harvestScore(timeMs, deaths, { items: found, ...picked })
      setSave((prev) => {
        const { mark, best } = markTrio(prev.trio, day, part, scoreMs)
        setPlusResult({ mode: part, day, scoreMs, timeMs, deaths, found, ...picked, best: best && !relaxed, bestMs: mark[part] ?? scoreMs, relaxed })
        if (relaxed || !best) return prev
        const next = { ...prev, trio: mark }
        writeSave(next)
        return next
      })
      setScreen('plusEnd')
      return
    }
    if (mode?.kind === 'daily') {
      if (mode.run.rule === 'tekcan' && triesRef.current === 0) addFeat('oneLifeFirst')
      const found = w.pickups.filter((p) => p.taken).length
      const picked = { stamp: !!w.stampBox && w.stampTaken, charm: !!w.charmBox && w.charmTaken }
      // serbest Kurallı Koşu kendi tablosunda eski kuralla kalır (eski rekorlarla karşılaştırılabilsin); hatıra cezası ve net süre yalnız günlükte
      const scoreMs = dailyScore(mode.run.rule, timeMs, w.deaths, found, mode.free ? '' : mode.run.day, picked)
      const deaths = w.deaths
      noteTasks(report(mode.event ? 'etkinlik' : mode.free ? 'kural' : 'gunluk', { levelId: mode.run.levelId, rule: mode.run.rule }))
      if (mode.free) {
        const key = ruleKey(mode.run.levelId, mode.run.rule)
        setSave((prev) => {
          const old = prev.rules?.[key]
          const best = old === undefined || scoreMs < old
          // Haftanın Etkinliği: haftanın en iyisi ayrı izde (Kurallı Koşu rekoru da işler)
          const ev = mode.event && !relaxed ? markEvent(prev.etkinlik, mode.event, mode.run.levelId, scoreMs) : null
          const ruled = best ? { ...prev, rules: { ...(prev.rules ?? {}), [key]: scoreMs } } : prev
          const next = ev?.best ? { ...ruled, etkinlik: ev.mark } : ruled
          // çarkın koşusu: açık çevirme buysa seri büyür, ödüllüyse parça yazılır (Kurallı Koşu rekoru yine işler)
          const won = mode.cark ? winMark(next.cark, istanbulDay(new Date()), mode.run.levelId, mode.run.rule, RULE_ART[mode.run.rule].heat) : null
          const out = won ? { ...next, cark: won.mark } : next
          if (won || best || ev?.best) writeSave(out)
          setDailyResult({ ...(mode.event ? { event: mode.event } : {}), run: mode.run, timeMs, deaths, found, ...picked, scoreMs, best, mark: { day: mode.run.day, bestMs: best ? scoreMs : old!, streak: 0 }, free: true, tries: triesRef.current + 1, cark: won ? { coins: won.coins, streak: won.mark.streak } : undefined })
          return out
        })
        setScreen('dailyEnd')
        return
      }
      setSave((prev) => {
        const mark = markDaily(prev.meydan, mode.run.day, scoreMs)
        if (mark.streak >= 7) queueMicrotask(() => addFeat('streak7'))
        const trio = settleTrio(prev.trio, mode.run.day, mark)
        if (trio && trio.days > (prev.trio?.days ?? 0)) queueMicrotask(() => setCpToast({ at: Date.now() + 1, text: makeT(langRef.current)('Günün Üçlüsü tamamlandı!') }))
        const next = { ...prev, meydan: mark, trio }
        writeSave(next)
        setDailyResult({ run: mode.run, timeMs, deaths, found, ...picked, scoreMs, best: mark.bestMs === scoreMs, mark, tries: triesRef.current + 1 })
        return next
      })
      setScreen('dailyEnd')
      return
    }
    if (mode?.kind === 'duel') {
      const d = duelRef.current
      if (!d) return
      const rounds = d.rounds.map((r) => [...r]) as DuelRounds
      const items = w.pickups.filter((p) => p.taken).length
      rounds[d.round][d.turn] = { timeMs, deaths: w.deaths, items, score: duelScoreWith(duelTerms(d.setup), d.turn, timeMs, w.deaths, items) }
      const other = (1 - d.turn) as 0 | 1
      if (!rounds[d.round][other]) {
        // rakip aynı turda bu koşunun hayaletiyle yarışır
        duelGhostRef.current = { hero: d.setup.heroes[d.turn], data: ghostRecRef.current }
        setDuel({ ...d, rounds, turn: other })
        setScreen('duelTurn')
      } else if (duelResult(rounds, d.setup.bestOf).over) {
        duelGhostRef.current = null
        setDuel({ ...d, rounds })
        addFeat('duel')
      setScreen('duelEnd')
      } else {
        duelGhostRef.current = null
        rounds.push([null, null])
        setDuel({ ...d, rounds, round: d.round + 1, turn: duelFirst(d.round + 1) })
        setScreen('duelTurn')
      }
      return
    }
    tutorialOnRef.current = false
    setTutStep(null)
    yarimSil(w.level.id)
    const items = w.pickups.map((p) => p.taken)
    const run = { timeMs, deaths: w.deaths, dashes: dashRef.current, items, relaxed }
    const tasks = report('sehir', { levelId: w.level.id, items: items.filter(Boolean).length, dashes: dashRef.current, medal: medalNo() })
    const tt = makeT(langRef.current)
    const now = new Date()
    setSave((prev) => {
      const best = prev.best[w.level.id]
      const newBest = beatsBest({ timeMs, relaxed }, best)
      if (w.level.difficulty === 'Çok Zor' && w.deaths === 0 && !relaxed) queueMicrotask(() => addFeat('flawlessHard'))
      if (newBest) saveGhost(w.level.id, { hero: playableHero(prev.character, prev.best), data: ghostRecRef.current })
      const mergedItems = items.map((v, i) => v || !!best?.items[i])
      // speedrun %100: üç hatıra, gizli pul ve nazar boncuğu aynı koşuda (boss zaten yenildi: kapıdan geçildi)
      const full = items.every(Boolean) && (!w.stampBox || w.stampTaken) && (!w.charmBox || w.charmTaken)
      const oldFull = prev.full?.[w.level.id]
      const fullBest = full && !run.relaxed && (oldFull === undefined || timeMs < oldFull)
      const earned: string[] = []
      const day = dailyChallenge(now, LEVELS, prev.unlocked)
      const week = weeklyChallenge(now, LEVELS, prev.unlocked)
      const daily = prev.daily.last !== day.key && completes(day, w.level, run) ? { last: day.key, count: prev.daily.count + 1 } : prev.daily
      const weekly = prev.weekly.last !== week.key && completes(week, w.level, run) ? { last: week.key, count: prev.weekly.count + 1 } : prev.weekly
      if (daily !== prev.daily) earned.push('Günün Şehri Tamam')
      // usta görevi: şehrin ilk şehir insanının görevi bu koşuda yapıldıysa mühür
      const ustaNew = !prev.ustalar?.[w.level.id] && ustaDone(ustaTask(idx), w.level, { timeMs, deaths: w.deaths, items, stamp: !w.stampBox || w.stampTaken, charm: !w.charmBox || w.charmTaken, cleanBoss: bossCleanRef.current, relaxed: run.relaxed })
      if (ustaNew) earned.push('Usta Mührü Kazandın')
      if (weekly !== prev.weekly) earned.push('Haftanın Görevi Tamam')
      for (const d of tasks) earned.push(tt(d.text, { n: d.n }) + (d.coins ? ` · ${tt('+{c} parça', { c: d.coins })}` : ''))
      const next: Save = {
        ...prev,
        // ilk bölüm bitti: rehber işini yaptı
        tutorial: false,
        daily,
        weekly,
        // yurt dışı defterleri Türkiye'nin sırasını açmaz (kendi sırası bookOpen: bir önceki biten)
        unlocked: w.level.book ? prev.unlocked : Math.max(prev.unlocked, Math.min(idx + 1, LEVELS.length - 1)),
        best: {
          ...prev.best,
          [w.level.id]: newBest ? { timeMs, deaths: w.deaths, items: mergedItems, v: cityVersion(w.level.id), ...(run.relaxed ? { relaxed: true } : {}) } : { ...best, items: mergedItems, v: cityVersion(w.level.id), renew: undefined },
        },
        ...(fullBest ? { full: { ...prev.full, [w.level.id]: timeMs } } : {}),
        ...(ustaNew ? { ustalar: { ...prev.ustalar, [w.level.id]: true } } : {}),
        // rekor koşunun (yol yenilendiyse yeni yoldaki ilk koşunun) bayrak süreleri: bir sonraki koşunun ara süreleri bunlarla kıyaslanır
        ...((newBest || (!run.relaxed && freshSplits(prev.splitTimes?.[w.level.id], w.level.id))) && splitRef.current.rec.length ? { splitTimes: { ...prev.splitTimes, [w.level.id]: { v: cityVersion(w.level.id), t: [...splitRef.current.rec] } } } : {}),
      }
      writeSave(next)
      setResumeIdx(resumeFor(next, istanbulDay(new Date())))
      const rival = rivalRef.current?.level === w.level.id ? rivalRef.current : null
      const beaten = !!rival && timeMs < rival.timeMs
      // Rahat Mod'da geçmek başarım saymaz
      if (beaten && !relaxed) queueMicrotask(() => addFeat('ghostBeaten'))
      setResult({ timeMs, deaths: w.deaths, items, newBest, relaxed, earned, ...(newBest ? { ghost: { hero: playableHero(prev.character, prev.best), data: [...ghostRecRef.current] } } : {}), ...(rival ? { rival: { name: rival.name, timeMs: rival.timeMs, beaten } } : {}), ...(full && !run.relaxed ? { full: { best: fullBest, prev: oldFull } } : {}) })
      return next
    })
    setScreen('complete')
  }

  const toggle = (k: 'sfx' | 'music') => {
    soundRef.current?.unlock()
    setSave((prev) => {
      const next = { ...prev, [k]: !prev[k] }
      // düzeyi sıfıra çekilmiş sesi açmak sessiz kalmasın: yarı düzeyden açılır
      const vol = k === 'sfx' ? 'sfxVol' : 'musicVol'
      if (next[k] && (prev[vol] ?? 1) === 0) next[vol] = 0.5
      writeSave(next)
      return next
    })
    // efekt açılınca nasıl duyulacağı hemen çalar
    if (k === 'sfx' && !save.sfx) setTimeout(() => soundRef.current?.previewSfx(), 60)
  }

  // konuşma baloncuğu: yakındaki kişinin ya da tabelanın sözü çizime bildirilir
  useEffect(() => {
    const r = rendererRef.current
    if (!r) return
    const who = npcSay
    // Hikâye Gezisi'nde kişinin sözü baloncukta değil konuşma panelinde; konuşurken tabela da susar
    const story = !!customRef.current?.story
    r.dialog = talkNpc >= 0 ? null : who && !story ? { kind: 'npc', name: who.name, text: who.text } : hint ? { kind: 'sign', text: hint } : null
  }, [npcSay, hint, talkNpc])

  // ses ayarı tek kaynaktan: kayıt hangi yoldan değişirse değişsin (düğme, bulut, giriş, sıfırlama) ses onu izler
  useEffect(() => {
    const snd = soundRef.current
    if (!snd) return
    snd.sfxOn = save.sfx
    snd.musicOn = save.music
    snd.setVolumes(save.sfxVol ?? 1, save.musicVol ?? 1)
  }, [save.sfx, save.music, save.sfxVol, save.musicVol, ready])

  // tuş ataması ve ekran sarsıntısı: kayıttan girdiye ve çizime
  useEffect(() => {
    inputRef.current?.setBindings(normalizeKeys(save.keys))
  }, [save.keys, ready])
  useEffect(() => {
    const r = rendererRef.current
    if (!r) return
    // ekran sarsıntısı varsayılan kapalı (25 Kasım 2026, kullanıcı kararı: göz yormasın); ayardan açılır
    r.shakeScale = (save.shake ?? false) ? (save.shakePower ?? 1) : 0
  }, [save.shake, save.shakePower, ready])
  useEffect(() => {
    rendererRef.current?.setGraphics(save.graphics ?? 'auto')
  }, [save.graphics, ready])
  // Kolaylıklar (cihaz ayarı): hayalet görünürlüğü, dash halkası, kamera yakınlığı, titreşim, büyük yazı
  useEffect(() => {
    const r = rendererRef.current
    if (!r) return
    r.ghostAlpha = save.ghostAlpha ?? 0.46
    r.dashMeter = !!save.dashMeter
    r.colorBlind = save.colorBlind ?? 'yok'
    const z = save.camZoom ?? 1
    if (r.userZoom !== z) {
      r.userZoom = z
      window.dispatchEvent(new Event('resize'))
    }
  }, [save.ghostAlpha, save.dashMeter, save.camZoom, save.colorBlind, ready])
  // renk körü paleti: arayüz renkleri CSS değişkenleriyle (globals.css `data-cb`), tuval renderer.colorBlind ile
  useEffect(() => {
    document.documentElement.dataset.cb = save.colorBlind ?? 'yok'
  }, [save.colorBlind])
  useEffect(() => {
    setHapticScale(save.hapticPower ?? 1)
  }, [save.hapticPower])
  useEffect(() => {
    document.documentElement.dataset.bigText = save.bigText ? 'on' : 'off'
  }, [save.bigText])

  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
  }

  langRef.current = lang
  useEffect(() => {
    document.documentElement.lang = lang
    if (rendererRef.current) rendererRef.current.lang = lang
  }, [lang, ready])
  // sonradan yüklenen ekranlar ve öbür dil, sayfa boşa çıkınca iner; koşu sürerken beklenir
  useEffect(() => warmScreens(() => ['play', 'coop', 'race'].includes(screenRef.current)), [])

  const showTouch = save.touch === 'on' || (save.touch === 'auto' && coarse)
  touchOnRef.current = showTouch
  /** bu şehirde bekleyen yarım koşu (kartta "Bayraktan Sür") */
  const introYarim = screen === 'intro' ? yarimBul(save.player?.id ?? null, level.id) : null
  const introEskidi = screen === 'intro' && !introYarim && yarimEskidi(save.player?.id ?? null, level.id)
  const introBest = save.best[level.id]?.stale ? undefined : save.best[level.id]
  /** defterde boş kalan sayfalar: hatıra + gizli pul + nazar boncuğu (şehir başına beş) */
  const notebookLeft = LEVELS.length * 5 - LEVELS.reduce((a, l) => a + (save.best[l.id]?.items.filter(Boolean).length ?? 0) + (save.stamps[l.id] ? 1 : 0) + (save.charms[l.id] ? 1 : 0), 0)
  // vakit yalnız çizimi değiştirir: şehir ya da seçim değişince çiziciye geçer
  useEffect(() => {
    if (rendererRef.current) rendererRef.current.vakit = save.vakit?.[level.id] ?? 'gunduz'
  }, [save.vakit, level.id, ready])

  // giriş kartının şehir bilgisi: geniş ekranda iki sütunda açık durur, dar ekranda katlanır
  const introNote = (
    <figure className="notebook mt-1 rotate-[-0.6deg] px-4 py-3">
      <figcaption className="text-[14px] font-semibold text-[#8a3a24]">{t("GEZGİN’İN DEFTERİNDEN")}</figcaption>
      <blockquote className="mt-1 text-[14px] italic leading-relaxed">“{level.note}”</blockquote>
    </figure>
  )
  /** geniş kartın defter sayfası: not ve yolun özeti; sütunda boş yer kalırsa sayfa uzar, köşede şehrin pulu */
  const introVakit = <DaytimePicker value={save.vakit?.[level.id] ?? 'gunduz'} onChange={(v) => (ui(), patch({ vakit: { ...save.vakit, [level.id]: v } }))} />
  const introPage = (
    <figure className="notebook intro-page relative mt-1 flex flex-1 flex-col rotate-[-0.6deg] px-4 py-3">
      <figcaption className="text-[14px] font-semibold text-[#8a3a24]">{t("GEZGİN’İN DEFTERİNDEN")}</figcaption>
      <blockquote className="mt-1 text-[14px] italic leading-relaxed">{/[“”]/.test(level.note) ? level.note : `“${level.note}”`}</blockquote>
      {/* sayfanın ortası: aranan hatıranın üç çizimi (bulunanlar renkli, kalanlar kurşun kalem soluğu) */}
      <div className="intro-page-finds flex min-h-0 flex-1 flex-col items-center justify-center gap-1.5 py-2">
        <span className="flex items-end gap-3">
          {[0, 1, 2].map((k) => <ItemIcon key={k} city={level.city} taken={!!introBest?.items[k]} size={64} />)}
        </span>
        <span className="text-[12px] font-semibold tracking-wide text-[#8a3a24]">
          {t('Aranan: {item}', { item: level.item })} · {introBest ? introBest.items.filter(Boolean).length : 0}/3
        </span>
      </div>
      {/* yolun özeti yazı yerine resimle: karşılaşılacak yetenek ve engeller (ne yaptığı üstüne gelince) */}
      <BestiaryStrip level={level} />
      <span aria-hidden className="intro-page-stamp">{plateOf(level).text}</span>
    </figure>
  )
  const introAbout = (
    <>
      {introNote}
      {/* geniş ekranda yer yetenek listesinin: yolun özeti deftere yazılı notta zaten var */}
      <p className="mt-3 text-[14px] leading-snug text-cream/85 wide:hidden">{level.intro}</p>
      <Bestiary level={level} only="help" />
    </>
  )
  /** şehrin skorları kartın içinde, basmadan görünür (5 Aralık 2026, kullanıcı: "tekrar bir yere basmadan") */
  const introBoard = () => (
    <CityScores
      inCard
      level={level}
      me={save.player?.name ?? ''}
      friends={save.friends ?? []}
      onFriend={toggleFriend}
      canRace={cityOpenAt(levelIdx, save.unlocked, save.best)}
      onRace={(name) => startRace(levelIdx, name)}
      onAll={() => (ui(), setIntroScores(false), setBoardTab('city'), setBoardSub({ sub: '' }), setScreen('scores'))}
    />
  )
  /** kart yatay ekranda göstergelerin arasındaki boşlukta durur, oyun alanını örtmez (ipucu da: solda yolcuyu ve düşmanı kapatıyordu) */
  const inRow = !!tip && !tipLow
  /** şehrin madalya süreleri ve (klavyede) tuşlar: geniş ekranda sol sütunun altı, dar ekranda Şehir Hakkında'nın sonu */
  const controls = screen === 'intro' && !showTouch ? keyNames(save.keys, lang) : null
  const introGoals = controls && (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
      <span className="flex items-center gap-1.5"><ActionIcon kind="walk" size={20} /><Key>{controls.left}</Key><Key>{controls.right}</Key> {t("Yürü")}</span>
      <span className="flex items-center gap-1.5"><ActionIcon kind="jump" size={20} /><Key>{controls.jump}</Key> {t("Zıpla")}</span>
      <span className="flex items-center gap-1.5 text-gold"><ActionIcon kind="dash" size={20} /><Key wide tone="gold">{controls.dash}</Key> {t("Dash")}</span>
    </div>
  )
  /** yolcu seçimi: yola çıkmadan hemen değişir (geniş ekranda sağ sütunun altı, dar ekranda alt çubuğun üstü) */
  const introHero = (
    <div className="intro-party mt-auto shrink-0 pt-2">
      <SectionTitle title={t('Yolcu')} tone="var(--color-accent-2)" className="mb-2" />
      <HeroPicker size="lg" best={save.best} value={hero.id} onChange={(id) => (ui(), patch({ character: id }))} scarfOf={scarfOfHero} kitOf={(id) => kitOf(save, id)} />
    </div>
  )
  /** madalya hedefleri ve rekorun çizgisi: geniş ekranda skorların altı, daha darda boss'un altı */
  const introMedals = (extra: string) => (
    <div className={`intro-medals ${extra}`}>
      <MedalTimeline medals={level.medals} best={introBest?.timeMs} hero={hero.id} />
    </div>
  )
  const introFacts = (
    <>
      {/* boss bir afiş: portre hiçbir ekranda kırpılmaz, çevresini şehrin manzarası doldurur; yazı portrenin üstüne binmez */}
      <div className="intro-boss relative flex min-h-[132px] flex-1 overflow-hidden rounded-2xl" style={{ '--manzara': `url(${cityThumb(level.id)})` } as React.CSSProperties}>
        <BossFigure city={level.city} className="intro-boss-art !rounded-none !ring-0" />
        <div className="intro-boss-text">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-gold/90">{t('Şehrin Boss’u')}</p>
          <p className="font-display text-[26px] leading-[1.05] text-cream [text-shadow:0_2px_0_#0c142b]">{lang === 'en' ? BOSSES[level.city].nameEn : BOSSES[level.city].name}</p>
          <p className="mt-1 text-[13px] leading-snug text-cream/80">{t('İşaretini bekle, yorulunca üstüne bas.')}</p>
          <p className={`intro-boss-state mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-bold ${save.bosses[level.id] ? 'bg-gold/20 text-gold' : 'bg-ink/60 text-muted'}`}>
            {save.bosses[level.id] ? t('Boss Yenildi') : t('Boss Bekliyor')}
          </p>
        </div>
      </div>
      <Bestiary level={level} only="creatures" />
      {introMedals('mt-3 min-[1280px]:wide:hidden')}
    </>
  )

  // ayarlar tek yerde: Mola ve Ayarlar ekranı aynı listeyi gösterir; her seçeneğin altında ne işe yaradığı yazar
  // ayarlar üç grupta: molada sekmeli (sağ sütun kısa kalır), Ayarlar ekranında hepsi bir arada
  const soundSet = (
    <>
      <div>
        <Toggle label={t('Ses Efektleri')} hint={t('Zıplama, toplama, vuruş')} on={save.sfx} onChange={() => toggle('sfx')} />
        {save.sfx && <Level label={t('Düzey')} value={save.sfxVol ?? 1} onChange={(v) => patch({ sfxVol: v })} onCommit={() => soundRef.current?.previewSfx()} />}
      </div>
      <div>
        <Toggle label={t('Müzik')} hint={t('Yolun sakin ezgisi')} on={save.music} onChange={() => toggle('music')} />
        {save.music && <Level label={t('Düzey')} value={save.musicVol ?? 1} onChange={(v) => (patch({ musicVol: v }), soundRef.current?.previewMusic())} />}
      </div>
    </>
  )
  const graphicsChoice = (
    <Choice<Graphics>
      label={t('Grafikler')}
      value={save.graphics ?? 'auto'}
      options={[{ v: 'auto', label: t('Otomatik') }, { v: 'smooth', label: t('Akıcı') }, { v: 'rich', label: t('Ayrıntılı') }]}
      onChange={(graphics) => patch({ graphics })}
    />
  )
  const controlSet = (
    <>
      <Toggle label={t('Dokunmatik Kontroller')} hint={t('Ekranda joystick ve tuşlar.')} on={showTouch} onChange={() => patch({ touch: showTouch ? 'off' : 'on' })} />
      {/* ikisi de hep listede: dokunmatik açılıp kapanınca liste zıplamasın */}
      <Toggle label={t('İpuçları')} hint={t('Tuş rehberi, yeni mekanikte basılacak tuş ve takılınca kısa bir ipucu.')} on={save.keyHints} onChange={() => patch({ keyHints: !save.keyHints })} />
      <Toggle label={t('Büyük Tuşlar')} hint={t('Daha geniş dokunma alanı.')} on={save.controlSize === 'buyuk'} onChange={() => patch({ controlSize: save.controlSize === 'buyuk' ? 'normal' : 'buyuk' })} />
    </>
  )
  const gameSet = (
    <>
      <Toggle label={t('Hayalet Koşu')} hint={t('En iyi koşunla yarış.')} on={save.ghost} onChange={() => patch({ ghost: !save.ghost })} />
      <Toggle label={t('Devam Ederken Geri Sayım')} hint={t('Moladan dönünce 3-2-1 sayılır.')} on={save.countdown !== false} onChange={() => patch({ countdown: save.countdown === false })} />
      <Toggle label={t('Ara Süreler')} hint={t('Her bayrakta rekorunla arandaki farkı gör.')} on={save.splits !== false} onChange={() => patch({ splits: save.splits === false })} />
      <Toggle label={t('Ekran Sarsıntısı')} hint={t('Vuruşta ve boss inişinde ekran hafifçe sarsılır (varsayılan kapalı).')} on={save.shake ?? false} onChange={() => patch({ shake: !(save.shake ?? false) })} />
      {/* kart görünümünde anahtar h-full: hız seçimi aynı hücrede altına sığsın diye sütun ve kendi yüksekliği (yoksa alttaki bölüme taşıyordu) */}
      <div className="flex flex-col [&>button]:h-auto [&>button]:flex-1">
        <Toggle label={t('Rahat Mod')} tag={save.relaxed ? t('Skor Yazılmaz') : undefined} hint={t('Oyun yavaş akar; skor yazılmaz.')} on={save.relaxed} onChange={() => patch({ relaxed: !save.relaxed })} />
        {save.relaxed && <Choice label={t('Oyun Hızı')} value={save.relaxedSpeed ?? 0.8} options={[0.6, 0.7, 0.8, 0.9].map((v) => ({ v, label: yuzde(v * 100, lang) }))} onChange={(v) => patch({ relaxedSpeed: v })} />}
      </div>
    </>
  )
  // kamera yakınlığı hem Kolaylıklar'da hem Mola'da (21 Aralık 2026, kullanıcı: "kamera uzaklığı gibi ayarları pause menüsünden de değiştirebilelim");
  // oyun sürerken değişince tuval hemen yeni ölçüye geçer (`renderer.userZoom`)
  const camChoice = { label: t('Kamera Yakınlığı'), value: save.camZoom ?? 1, options: [{ v: 0.85, label: t('Uzak') }, { v: 1, label: t('Normal') }, { v: 1.15, label: t('Yakın') }], onChange: (v: number) => patch({ camZoom: v }) }
  // Kolaylıklar: cihaz ayarı, fizik değişmez (yalnız yardım ve çizim)
  const assistChoices = [
    <Choice key="ghost" label={t('Hayalet Görünürlüğü')} value={save.ghostAlpha ?? 0.46} options={[{ v: 0.25, label: t('Soluk') }, { v: 0.46, label: t('Normal') }, { v: 0.8, label: t('Belirgin') }]} onChange={(v) => patch({ ghostAlpha: v })} />,
    <Choice key="cam" {...camChoice} />,
    <Choice key="shake" label={t('Sarsıntı Şiddeti')} value={save.shakePower ?? 1} options={[{ v: 0.5, label: t('Hafif') }, { v: 1, label: t('Normal') }]} onChange={(v) => patch({ shakePower: v })} />,
    <Choice key="haptic" label={t('Titreşim Yoğunluğu')} value={save.hapticPower ?? 1} options={[{ v: 0, label: t('Kapalı') }, { v: 0.5, label: t('Hafif') }, { v: 1, label: t('Normal') }]} onChange={(v) => patch({ hapticPower: v })} />,
  ]
  const cbChoice = (
    <>
      <Choice<CbMode> label={t('Renk Körü Paleti')} value={save.colorBlind ?? 'yok'} options={[{ v: 'yok', label: t('Kapalı') }, { v: 'kirmizi-yesil', label: t('Kırmızı-Yeşil') }, { v: 'mavi-sari', label: t('Mavi-Sarı') }]} onChange={(v) => patch({ colorBlind: v })} />
      <CbPreview mode={save.colorBlind ?? 'yok'} />
    </>
  )
  const assistToggles = (
    <>
      <Toggle label={t('Dash Göstergesi')} hint={t('Dolu halka hazır, boş halka bekliyor.')} on={!!save.dashMeter} onChange={() => patch({ dashMeter: !save.dashMeter })} />
      <Toggle label={t('Basılı Tut Zıplama')} hint={t('Basılı tutunca her inişte yeniden zıplar.')} on={!!save.holdJump} onChange={() => patch({ holdJump: !save.holdJump })} />
      <Toggle label={t('Büyük Yazı')} hint={t('Menüler, tabelalar ve konuşmalar büyür.')} on={!!save.bigText} onChange={() => patch({ bigText: !save.bigText })} />
    </>
  )
  /**
   * Ayarlar ekranı (5 Aralık 2026, kullanıcı: "çok birbirinden ayrı ve bağımsız duruyor"): her bölüm başlıklı tek panel
   * (`SetSection`), içinde ince çizgiyle ayrılan satırlar: solda ad ve açıklama, sağda anahtar ya da seçim. Geniş ekranda
   * üç sütun (Ses + Oynanış + Ekran · Kolaylıklar + Dil ve Yardım · Kontroller) eşit biter, 900-1279 px'te üç sekme, dar ekranda alt alta.
   */
  const fullRow = canFull && (
    <SetRow label={t('Tam Ekran')} hint={t('Tarayıcı çubukları gizlenir; Esc ile çıkılır.')}>
      <button className="set-btn" onClick={fullscreen}>
        {ic(t('⛶ Tam Ekrana Geç'))}
      </button>
    </SetRow>
  )
  /** ses satırı: üstte ad, açıklama ve anahtar; açıkken altında tam genişlikte düzey çubuğu (açıklama sıkışıp üç satıra bölünmesin) */
  const soundRow = (label: string, hint: string, on: boolean, flip: () => void, vol: number, setVol: (v: number) => void, commit?: () => void) => (
    <div className="set-sound flex flex-col justify-center px-1 py-2 short:py-1.5">
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-semibold text-cream short:text-[13px]">{label}</span>
          <span className="toggle-hint block text-[13px] leading-snug text-muted short:hidden">{hint}</span>
        </span>
        <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={flip} className="set-sound-sw flex shrink-0 py-1">
          <span className="px-switch" data-on={on} />
        </button>
      </div>
      {on && (
        <label className="set-sound-vol mt-1 flex items-center gap-3 text-[13px]">
          <input type="range" min={0} max={100} step={5} value={Math.round(vol * 100)} onChange={(e) => setVol(Number(e.target.value) / 100)} onPointerUp={commit} onKeyUp={(e) => /^(Arrow|Home|End|Page)/.test(e.key) && commit?.()} className="px-range min-w-0 flex-1" aria-label={t('{name} Düzeyi', { name: label })} aria-valuetext={yuzde(vol * 100, lang)} />
          <span className="w-8 shrink-0 text-right tabular-nums text-cream">{Math.round(vol * 100)}</span>
        </label>
      )}
    </div>
  )
  const setSound = (
    <SetSection title={t('Ses')} note={t('Efekt ve müzik ayrı ayrı')} tone="var(--color-teal)" grow={2}>
      {soundRow(t('Ses Efektleri'), t('Zıplama, toplama, vuruş'), save.sfx, () => toggle('sfx'), save.sfxVol ?? 1, (v) => patch({ sfxVol: v }), () => soundRef.current?.previewSfx())}
      {soundRow(t('Müzik'), t('Yolun sakin ezgisi'), save.music, () => toggle('music'), save.musicVol ?? 1, (v) => (patch({ musicVol: v }), soundRef.current?.previewMusic()))}
    </SetSection>
  )
  const setGame = (
    <SetSection title={t('Oynanış')} note={t('Koşunun akışı')} tone="var(--color-gold)" grow={5}>
      {gameSet}
    </SetSection>
  )
  const setScreenSec = (
    <SetSection title={t('Ekran ve Dokunmatik')} note={t('Görünüm ve tuşlar')} tone="var(--color-accent)" grow={4}>
      {graphicsChoice}
      {controlSet}
      {fullRow}
    </SetSection>
  )
  const setAssist = (
    <SetSection title={t('Kolaylıklar')} note={t('Fizik aynı kalır')} tone="var(--color-teal)" grow={8}>
      {assistChoices}
      <div className="set-cb">{cbChoice}</div>
      {assistToggles}
    </SetSection>
  )
  const setHelp = (
    <SetSection title={t('Dil ve Yardım')} note={t('Rehber, uygulama')} tone="var(--color-accent-2)" grow={3}>
      <Choice label={t('Dil')} value={lang} options={[{ v: 'tr' as const, label: 'Türkçe' }, { v: 'en' as const, label: 'English' }]} onChange={(l) => (ui(), patch({ lang: l }))} />
      <SetRow label={t('Oyun İçi Rehber')} hint={save.tutorial ? t('Sıradaki oyunda adım adım gösterilecek.') : t('Zıplama, dash ve duvarı yeniden anlatır.')}>
        <button className="set-btn" onClick={() => (ui(), patch({ tutorial: true }))} disabled={save.tutorial}>
          {save.tutorial ? t('Rehber Açık') : t('Yeniden Göster')}
        </button>
      </SetRow>
      {installer.canInstall && (
        <SetRow label={t('Uygulama Olarak Kur')} hint={t('Ana ekrandan tek dokunuşla açılır, çevrimdışı da çalışır.')}>
          <button className="set-btn primary" onClick={() => void installer.install()}>
            {ic(t('⤓ Ana Ekrana Ekle'))}
          </button>
        </SetRow>
      )}
      {installer.iosHint && <p className="px-1 py-2 text-[13px] text-muted">{t('Uygulama gibi açmak için Safari’de Paylaş → Ana Ekrana Ekle.')}</p>}
      {blocked.length > 0 && (
        <SetRow label={t('Engellenen Yolcular')} hint={t('Skor tablolarında ve haritalarda görünmezler. Kaldırmak için dokun.')}>
          <span className="flex flex-wrap justify-end gap-1">
            {blocked.map((n) => (
              <button key={n} className="set-btn" aria-label={t('{name} Engelini Kaldır', { name: n })} onClick={() => toggleBlock(n)}>
                {n} ✕
              </button>
            ))}
          </span>
        </SetRow>
      )}
      <div className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-1 py-2 short:py-1.5">
        <span className="min-w-0">
          <span className="block text-[14px] font-semibold text-cream short:text-[13px]">{t('Gizlilik ve Destek')}</span>
          <span className="toggle-hint block text-[13px] leading-snug text-muted short:hidden">{t('Hangi bilgiyi tuttuğumuz, kurallar ve bize ulaşmak.')}</span>
        </span>
        {/* oyun başka sayfaya götürmez: sitede yeni sekmede açılır; uygulamada sekme yok, sayfa içinde açılır (Oyna ile geri) */}
        <span className="flex flex-wrap gap-1">
          {([['/privacy', t('Gizlilik Politikası')], ['/terms', t('Koşullar')], ['/support', t('Destek')]] as const).map(([href, label]) =>
            IS_APP ? (
              <Link key={href} className="set-btn" href={href}>
                {label}
              </Link>
            ) : (
              <a key={href} className="set-btn" href={href} target="_blank" rel="noopener">
                {label}
              </a>
            ),
          )}
        </span>
      </div>
    </SetSection>
  )
  /** dokunmatik ve oyun kolu: tuş atanmaz, yalnız ne neye yarar (Kontroller sütununun dibinde) */
  const setPads = (
    <SetSection title={t('Dokunmatik ve Oyun Kolu')} note={t('Bilgi')} tone="var(--color-gold)" grow={2} className="set-pads">
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 px-1 py-2 text-[13px] leading-snug">
        <dt className="font-semibold text-gold">{t('Dokunmatik')}</dt>
        <dd className="text-cream/90">
          <span className="text-muted">{t('Sol Yarı')}</span> {t('Joystick, nereye dokunursan orada')} · <span className="text-muted">{t('Zıpla')}</span> {t('Uzun bas, daha yükseğe')} · <span className="text-muted">{t('Dash')}</span> {t('Joystick yönünde')}
        </dd>
        <dt className="font-semibold text-gold">{t('Oyun Kolu')}</dt>
        <dd className="text-cream/90">
          <span className="text-muted">A / Y</span> {t('Zıpla')} · <span className="text-muted">X / B / RT</span> {t('Dash')} · <span className="text-muted">Start</span> {t('Mola')} · <span className="text-muted">{t('Titreşim')}</span> {t('Destekleyen kollarda açık')}
        </dd>
      </dl>
      {showTouch && (
        <SetRow label={t('Düğmeleri Yerleştir')} hint={t('Zıpla ve Dash’in yerini ve boyunu parmağına göre ayarla.')}>
          <button className="set-btn" onClick={() => setPlacing(true)}>{t('Ayarla')}</button>
        </SetRow>
      )}
      <p className="set-tip px-1 py-2 text-[13px] leading-snug text-muted">{t('Duvara doğru basılı tutup zıplarsan tırmanırsın. Dash yere değince ya da düşmana basınca yenilenir: atkın renkliyse hazır, griyse harcandı.')}</p>
    </SetSection>
  )
  const setKeys = (
    <>
      <section className="set-sec min-w-0" style={{ flexGrow: 5 }}>
        <SectionTitle title={t('Klavye')} note={t('Bir eyleme dokun, yeni tuşa bas')} tone="var(--color-accent-2)" />
        <KeyRemap keys={save.keys} onChange={(k) => patch({ keys: k })} panel />
      </section>
      <section className="set-sec min-w-0" style={{ flexGrow: 3 }}>
        <SectionTitle title={t('İki Kişilik')} note={t('Co-op ve Yan Yana Yarış')} tone="var(--color-accent-2)" />
        <DuoRemap keys={save.duoKeys} onChange={(k) => patch({ duoKeys: k })} panel />
      </section>
    </>
  )
  // molada: üstte ses (düzey çubuklarıyla), altında öbür ayarlar iki sütunlu sıkı kutucuklar (iki sütun dengeli, kaydırma yok)
  const settingsPause = pauseKeys ? (
    <>
      {/* molada tuş atama: oyuna dönmeden tuşları değiştir */}
      <button className="pixel-btn back-btn mt-2 w-full justify-center py-2 text-[13px]" onClick={() => setPauseKeys(false)}>
        {ic(t('← Ayarlar'))}
      </button>
      <KeyRemap keys={save.keys} onChange={(k) => patch({ keys: k })} stack />
    </>
  ) : (
    <>
      {/* ses tek kartta (düzey çubuklarıyla); altında öbür ayarlar iki sütunlu sıkı kutucuklar; tuş atama ve tam ekran sütunun dibinde */}
      <div className="mola-card mt-2 grid divide-y divide-line/50 px-2.5">{soundSet}</div>
      {/* görüntü: grafik kademesi ve kamera yakınlığı aynı kartta (oynarken en çok denenen iki ayar) */}
      <div className="mola-card mt-2 grid divide-y divide-line/50 px-2 pt-1.5">
        {graphicsChoice}
        <div className="pt-1.5">
          <Choice<number> {...camChoice} />
        </div>
      </div>
      <CompactToggles.Provider value>
        {/* geniş molada kutucuklar sütunun kalan boyunu eşit satırlarla doldurur: sol sütunla aynı hizada biter, arada boşluk kalmaz */}
        <div className="mola-toggles mt-2 grid grid-cols-2 gap-2 wide:min-h-0 wide:flex-1 wide:auto-rows-fr">
          {controlSet}
          {gameSet}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {screen === 'pause' && (
            <button type="button" className="pixel-btn min-h-[40px] min-w-0 justify-between gap-2 px-2.5 py-2 text-left text-[13px] short:min-h-[36px] short:py-1.5" onClick={() => (showTouch ? setPlacing(true) : setPauseKeys(true))}>
              <span className="truncate">{showTouch ? t('Düğmeleri Yerleştir') : t('Tuşları Değiştir')}</span>
              <span aria-hidden className="text-[18px] leading-none text-gold/80">{showTouch ? '✥' : '⌨'}</span>
            </button>
          )}
          {canFull && (
            <button type="button" className="pixel-btn min-h-[40px] min-w-0 justify-between gap-2 px-2.5 py-2 text-left text-[13px] short:min-h-[36px] short:py-1.5" onClick={fullscreen}>
              <span className="truncate">{t('Tam Ekran')}</span>
              <span aria-hidden className="text-[18px] leading-none text-gold/80">⛶</span>
            </button>
          )}
        </div>
      </CompactToggles.Provider>
    </>
  )



  /** HUD ve Mola'daki mod başlığı */
  const modeLabel = modeRef.current?.kind === 'daily' && modeRef.current.plus ? `${t(PLUS_NAME[modeRef.current.plus])}${modeRef.current.plus === 'cesni' ? ` · ${t(DAILY_RULES[modeRef.current.run.rule].name)}` : ''}` : challengeRef.current?.daily ? t(PLUS_NAME[challengeRef.current.daily.kind]) : rushRef.current?.gauntlet ? `${t(PLUS_NAME.boss3)} · ${rushRef.current.i + 1}/${rushRef.current.order.length}` : modeRef.current?.kind === 'daily' ? `${RAGE_RULES.includes(modeRef.current.run.rule as RageRule) ? t('Sinir Bozucu') : modeRef.current.cark ? t('Çark') : modeRef.current.free ? t('Kurallı') : t('Günlük')} · ${t(DAILY_RULES[modeRef.current.run.rule].name)}${DAILY_RULES[modeRef.current.run.rule].swapKeys && worldRef.current && swapPhase(worldRef.current.time).flipped ? ` · ⇄ ${t('Ters')}` : ''}${ruleLimit(modeRef.current.run.rule, level) ? ` · ${formatTime(ruleLimit(modeRef.current.run.rule, level)! * 1000).slice(0, -2)}` : ''}` : modeRef.current?.kind === 'duel' && duel ? `${t('Düello')} · ${duel.setup.names[duel.turn]}` : customRef.current ? (customRef.current.story ? t('Hikâye Gezisi') : customRef.current.calm ? t('Sakin Gezi') : t('Özel Harita')) : kupaRef.current ? `${t('Bölge Kupası')} · ${t('Ayak {i}/{n}', { i: kupaRef.current.i + 1, n: kupaRef.current.legs.length })}` : kumRef.current ? `⧗ ${t('Kum Saati')} · ${t('{i}. Kesit', { i: kumRef.current.i + 1 })}` : challengeRef.current ? `${tournamentRef.current ? `${t('Turnuva')} · ` : '▲ '}${t(challengeRef.current.name)}` : tournamentRef.current ? `${t('Turnuva')} · ${t('Net Süre')}` : rivalRef.current?.level === level.id ? `◌ ${rivalRef.current.name} · ${formatTime(rivalRef.current.timeMs).slice(0, -2)}` : rushRef.current ? (rushRef.current.kind === 'kule' ? `${t('Boss Kulesi')} · ${t('Kat {i} · {lives}', { i: rushRef.current.i + 1, lives: '♥'.repeat(rushRef.current.lives ?? 0) })}` : rushRef.current.kind === 'boss' ? t('Boss Rush') : `${t(rushRef.current.kind === 'tur' ? 'Tam Tur' : 'Ayna Tam Tur')} ${rushRef.current.i + 1}/${rushRef.current.order.length}`) : undefined

  /** elle dönüş hak yiyor mu (düğmelerin altında yazar) */
  const hakli = rushRef.current?.kind === 'kule'
  /** Mola eylemleri */
  const pauseRetry = bayragaDon
  /** bayrak alınmışsa sorar: şehrin başına dönmek yolu siler */
  const pauseRestart = () => ((worldRef.current?.checkpointIndex ?? -1) >= 0 && !hakli ? setExitAsk('restart') : restartRef.current())
  /** koşu sürüyorsa (süre işlemiş) çıkmadan önce onay ister */
  const leaveRun = (to: 'title' | 'map' | 'shop') => {
    if (to === 'shop') shopBackRef.current = 'title'
    // yarım koşu saklandıysa çıkış bir şey kaybettirmez: soru bunu söyler
    setSakli(yarimYaz())
    if (hud.time > 0.05) return setExitAsk(to)
    return to === 'map' && levelBook ? openBook(levelBook.book.id) : setScreen(to)
  }
  const toggleGhost = () => {
    const on = !save.ghost
    patch({ ghost: on })
    // açılınca hayalet hemen yüklenir (tanımlı ve haritası eskimemişse)
    if (on && plainRun && rendererRef.current && !saveRef.current?.best[level.id]?.stale) rendererRef.current.ghostRun = loadGhost(level.id)
  }
  // Mola kısayolları (R, S, M, F, G; Esc ve Shift + R oyun girdisinde): yazı alanındayken ve tuş atarken dokunmaz
  const pauseActs = useRef({ retry: pauseRetry, leave: leaveRun, photo: openPhoto, ghost: toggleGhost, plain: plainRun })
  pauseActs.current = { retry: pauseRetry, leave: leaveRun, photo: openPhoto, ghost: toggleGhost, plain: plainRun }
  useEffect(() => {
    if (screen !== 'pause' || pauseKeys || placing || resumeN !== null) return
    const on = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      const a = pauseActs.current
      if (e.code === 'KeyR') a.retry()
      else if (e.code === 'KeyM') a.leave('title')
      else if (e.code === 'KeyS') a.leave('map')
      else if (e.code === 'KeyD') a.leave('shop')
      else if (e.code === 'KeyF') a.photo()
      else if (e.code === 'KeyG' && a.plain) a.ghost()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [screen, pauseKeys, placing, resumeN])
  // Mola'daki mod bilgisi: kural, kalan süre, deneme
  const dailyRule = modeRef.current?.kind === 'daily' ? modeRef.current.run.rule : null
  const modeRule = dailyRule && DAILY_RULES[dailyRule]
  const modeLimit = modeRef.current?.kind === 'daily' ? ruleLimit(modeRef.current.run.rule, level) : null
  const modeCard = modeLabel ? (
    <div className="mola-card mt-3 px-3.5 py-2.5 short:mt-2 short:py-1.5">
      <p className="mola-eyebrow !text-accent-2">{t('Mod').toLocaleUpperCase(lang)}</p>
      <p className="text-[14px] font-semibold leading-snug text-cream">{modeLabel}</p>
      {modeRule && (
        <p className="mt-0.5 text-[13px] leading-snug text-cream/85">
          {t(modeRef.current?.kind === 'daily' ? ruleText(modeRef.current.run.rule, !modeRef.current.free) : modeRule.text)}
          {modeRef.current?.kind === 'daily' && !modeRef.current.free && extraMissing(modeRef.current.run.rule, modeRef.current.run.day) > 0 && <span className="text-gold"> {t('Eksik her hatıra +{s} sn.', { s: extraMissing(modeRef.current.run.rule, modeRef.current.run.day) })}</span>}
        </p>
      )}
      {rankedDaily && <p className="mt-0.5 text-[13px] leading-snug text-gold">{t('Tek hak: baştan başlasan da süre ve düşüş sürer, çıkarsan koşun biter.')}</p>}
      {modeRef.current?.kind === 'duel' && <p className="mt-0.5 text-[13px] leading-snug text-cream/85">{t('Düello: skor süre artı düşüş başına 5 saniye.')}</p>}
      <p className="mt-1 flex flex-wrap gap-x-3 text-[13px] tabular-nums text-muted">
        {modeLimit ? <span>{t('Kalan')} <strong className="text-cream">{formatTime(Math.max(0, modeLimit - hud.time) * 1000).slice(0, -2)}</strong></span> : null}
        {kumRef.current ? <span>{t('Kum')} <strong className="text-cream">⧗ {formatTime(kumLeft(kumRef.current, hud.time * 1000)).slice(0, -2)}</strong></span> : null}
        {dailyRule && modeRule?.lives ? <span>{t('Can')} <strong className="text-cream">{livesLeft(dailyRule, hud.deaths)}</strong></span> : null}
        {modeRule?.oneLife ? <span>{t('Tek Can')} · {t('{n}. deneme', { n: triesRef.current + 1 })}</span> : <span>{t('Düşüş')} <strong className="text-cream">{hud.deaths}</strong></span>}
      </p>
    </div>
  ) : null

  // Mola'daki şehir özeti: bu şehirde neler bulundu, rekor ve sıradaki madalya hedefi
  const cityBest = save.best[level.id]
  const cityMedal = cityBest && !cityBest.stale ? medalFor(level, cityBest.timeMs) : null
  const nextMedal = cityMedal === 'altin' ? null : cityMedal === 'gumus' ? 0 : cityMedal === 'bronz' ? 1 : 2
  const cityCard = (
    <div className="mola-city mola-card mt-3 px-3.5 py-2.5 short:hidden">
      <div className="flex items-center gap-2">
        <SectionTitle title={t('Bu Şehirde')} className="min-w-0 flex-1" />
        <span className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] ${save.bosses[level.id] ? 'text-gold' : 'text-muted'}`}>
          {save.bosses[level.id] ? t('Boss Yenildi') : t('Boss Bekliyor')}
          <BossFigure city={level.city} concealed={!save.bosses[level.id]} className={`h-9 w-9 ${save.bosses[level.id] ? '' : 'opacity-40 brightness-0'}`} />
        </span>
      </div>
      {/* hatıralar, pul ve nazar eşit yuvalarda büyük (14 Aralık 2026, kullanıcı: "alanı daha iyi doldurmalı, ikonlar büyüsün") */}
      <div className="mola-slots mt-2">
        {[0, 1, 2].map((k) => {
          const got = hud.items[k] || !!cityBest?.items[k]
          return (
            <span key={k} className="mola-slot" data-on={got}>
              <ItemIcon city={level.city} taken={got} size={32} />
            </span>
          )
        })}
        <i aria-hidden />
        <span className="mola-slot" data-on={!!save.stamps[level.id]} title={t('Gizli Pul')}>
          <ThingIcon kind="stamp" taken={!!save.stamps[level.id]} size={30} />
        </span>
        <span className="mola-slot" data-on={!!save.charms[level.id]} title={t('Nazar Boncuğu')}>
          <ThingIcon kind="charm" taken={!!save.charms[level.id]} size={30} />
        </span>
      </div>
      <p className={`mt-2 flex flex-wrap items-center gap-x-2 text-[13px] text-muted ${modeLabel ? 'hidden' : ''}`}>
        {cityBest && !cityBest.stale ? (
          <>
            <span className="flex items-center gap-1.5">
              {t('Rekorun')} <strong className="tabular-nums text-cream">{formatTime(cityBest.timeMs)}</strong>
              <MedalBadge medal={cityMedal} />
            </span>
            {nextMedal !== null && (
              <span>
                · {t('Sıradaki hedef: {m} {s}', { m: t(['Altın', 'Gümüş', 'Bronz'][nextMedal]), s: formatSec(level.medals[nextMedal]) })}
              </span>
            )}
          </>
        ) : (
          <span>{t('İlk hedef · Bronz {time}', { time: formatSec(level.medals[2]) })}</span>
        )}
      </p>
    </div>
  )

  return (
    <LangProvider value={lang}>
    <MenuScene value={PAINTED.has(screen) ? level.id : null}>
    <div className="game-root" data-screen={screen}>
      <canvas ref={canvasRef} className="absolute inset-x-0 bottom-0 w-full" style={{ top: 'env(safe-area-inset-top)', height: 'calc(100% - env(safe-area-inset-top))' }} aria-label={t("Oyun Alanı")} />

      {workshop.has(screen) && <div aria-hidden className="room-scene" />}
      {screen === 'play' && (
        <>
          <Hud me={save.player?.name} lives={modeRef.current?.kind === 'daily' ? livesLeft(modeRef.current.run.rule, hud.deaths) : null} level={level} hud={hud} hero={hero.id} scarf={heroScarf} kit={heroAcc} showGoal={levelIdx < GOAL_CITIES && plainRun}
            label={modeLabel}
            countdown={kumRef.current ? kumLeft(kumRef.current, hud.time * 1000) : undefined}
            penaltyFor={modeRef.current?.kind === 'daily' ? ((r, day) => (d: number, f: number) => dailyAdjust(r, d, f, day, { stamp: !!worldRef.current?.stampTaken, charm: !!worldRef.current?.charmTaken }))(modeRef.current.run.rule, modeRef.current.free ? '' : modeRef.current.run.day) : tournamentRef.current && !challengeRef.current ? (_d: number, f: number) => -f * PICKUP_SECONDS.item * 1000 : modeRef.current?.kind === 'duel' && duel ? (d: number, f: number) => d * duelTerms(duel.setup).penalty * 1000 - f * duelTerms(duel.setup).itemBonus * 1000 : undefined}
            onDance={pressDance} onPause={() => setScreen('pause')} />
          {titleCard > 0 && hud.time < 0.05 && (
            <div key={titleCard} className={`title-card ${save.tutorial ? 'slow' : ''} pointer-events-none absolute inset-x-0 top-[30%] z-10 flex flex-col items-center`}>
              <div className="kilim w-[min(520px,80vw)]" />
              <p className="mt-3 max-w-[min(560px,92vw)] rounded-md bg-ink/70 px-4 py-1 text-center text-[12px] font-bold tracking-[0.16em] text-accent-2 [text-shadow:0_2px_0_#0c142b] [text-wrap:balance] sm:text-[13px] sm:tracking-[0.4em]">
                {/* mücadelede şehrin değil mücadelenin adı (11 Aralık 2026, kullanıcı: baştan başlayınca şehrin girişi gibi görünüyor, ana ekrana dönmüş sanılıyordu) */}
                {challengeRef.current?.daily ? `▲ ${t('Günün Parkurları').toLocaleUpperCase(lang)}` : challengeRef.current ? `▲ ${t('Mücadele')} · ${capsName(level.name, lang)}` : `${level.book ? ((lang === 'en' ? level.book && bookPlace(level.id)?.book.plan.find((p) => p.id === level.id)?.countryEn : level.country) ?? '').toLocaleUpperCase(lang) : String(level.plate).padStart(2, '0')} · ${level.subtitle.toLocaleUpperCase(lang)}`}
              </p>
              <p className="px-4 text-center font-display text-5xl text-cream [text-shadow:0_4px_0_#0c142b] min-[420px]:text-6xl sm:text-7xl [@media(max-height:500px)]:text-5xl">{challengeRef.current ? t(challengeRef.current.name) : level.name}</p>
              {save.tutorial && plainRun ? (
                <p className="mt-2 max-w-[min(520px,88vw)] rounded-lg bg-ink/75 px-3 py-1 text-center text-[15px] font-semibold leading-snug text-gold [text-wrap:balance] short:mt-1 short:text-[13px]">{t('Her şehirde 3 hatıra topla, meydandaki boss’u yen.')}</p>
              ) : (
                <p className="mt-2 max-w-[88vw] rounded-md bg-ink/80 px-2.5 py-1 text-center text-[13px] font-semibold text-cream">
                  {challengeRef.current?.power ? t(challengeRef.current.power === 'step' ? 'Havada tekrar zıpla, dash yenilensin.' : 'Havada ikinci kez dash at.') : t('Hareket Edince Süre Başlar')}
                </p>
              )}
              <div className="kilim mt-3 w-[min(520px,80vw)]" />
            </div>
          )}
          {/* konuşma ve tabela, kişinin başının üstünde baloncuk olarak çizilir (render.ts); burada yalnız ekran okuyucu için */}
          <p className="sr-only" role="status" aria-live="polite">
            {npcSay ? `${npcSay.name}: ${npcSay.text}` : (hint ?? '')}
          </p>
          {npc < 0 && !hint && tutStep && !coach ? (
            <TutorialHint key={tutStep} step={tutStep} touch={showTouch} keys={normalizeKeys(save.keys)} />
          ) : null}
          {tip && (
            <div className={`pointer-events-none absolute inset-x-0 z-10 flex justify-center px-3 transition-opacity duration-200 ${inRow ? 'tip-row' : ''} ${tipDim ? 'opacity-25' : hint || npc >= 0 ? 'portrait:opacity-0' : ''} ${tipLow || inRow ? '' : 'landscape:justify-start landscape:pl-[max(12px,env(safe-area-inset-left))]'} ${tipLow ? (showTouch ? 'bottom-[calc(env(safe-area-inset-bottom)+212px)] [@media(max-height:500px)]:bottom-[calc(env(safe-area-inset-bottom)+12px)]' : 'bottom-[calc(env(safe-area-inset-bottom)+28px)]') : 'top-[calc(var(--safe-top)+118px)] [@media(max-height:500px)]:top-[calc(var(--safe-top)+72px)]'}`} role="status" aria-live="polite">
              <div key={tip.at} className={`tip-card ${inRow ? 'text-center' : ''} max-w-[min(560px,92vw)] bg-ink/90 px-3 py-2 ${tip.sign ? 'landscape:max-w-[min(480px,46vw)]' : tipLow ? 'short:max-w-[min(420px,48vw)]' : 'landscape:max-w-[min(420px,42vw)]'} short:px-2.5 short:py-1.5 [box-shadow:0_-2px_0_0_#37337a,0_2px_0_0_#37337a,-2px_0_0_0_#37337a,2px_0_0_0_#37337a]`} style={{ animationDuration: `${tip.ms}ms` }}>
                <p className={`flex items-center gap-2 text-[13px] font-bold text-gold short:text-[12px] ${inRow ? 'justify-center' : ''}`}>
                  <span className="grid h-5 w-5 shrink-0 place-items-center bg-gold text-[12px] text-ink short:h-4 short:w-4 short:text-[11px]" aria-hidden>{tip.tip.id.startsWith('boss:') ? '!' : '?'}</span>
                  <span>
                    {tip.tip.id.startsWith('stuck:') ? '' : `${t(tip.tip.id.startsWith('boss:') ? 'Boss Hamlesi' : 'Yeni Mekanik')} · `}{lang === 'en' ? tip.tip.titleEn : tip.tip.title}
                  </span>
                </p>
                {/* yatay telefonda yer dar: tabelanın sözü varsa genel anlatım yazılmaz, kart iki satır kısalır */}
                <p className={`mt-1 text-[14px] font-semibold leading-snug text-cream [text-wrap:pretty] short:mt-0.5 ${tip.sign ? 'short:hidden' : ''}`}>{lang === 'en' ? tip.tip.textEn : tip.tip.text}</p>
                {tip.sign && (
                  <p className="mt-1 text-[13px] leading-snug text-cream/80 [text-wrap:pretty] short:mt-0.5 short:text-[14px] short:font-semibold short:text-cream">
                    <b className="text-gold">{t('Tabelada')}:</b> {tip.sign}
                  </p>
                )}
              </div>
            </div>
          )}
          {coach && !tip && (
            <div className="rise pointer-events-none absolute inset-x-0 top-[calc(var(--safe-top)+118px)] z-10 flex justify-center px-3 [@media(max-height:500px)]:top-auto [@media(max-height:500px)]:bottom-[calc(env(safe-area-inset-bottom)+10px)] [@media(max-height:500px)]:pr-20">
              {/* yatay telefonda kartlar iki tuş takımının arasında, zeminin üstündedir: üstte uçan boss'u ve işaretini örtüyordu */}
              <ol ref={coachCards} className="flex max-w-[96vw] items-stretch gap-1.5 [@media(max-height:500px)]:max-w-[calc(100vw-370px)] [@media(max-height:500px)]:flex-wrap [@media(max-height:500px)]:justify-center text-[13px] font-bold text-cream sm:gap-2 sm:text-[13px]">
                {[t('İşareti Gör'), t('Saldırıdan Kaç'), t('Yorulunca Üstüne Bas')].map((s, i) => (
                  <li key={s} className="flex items-center gap-1.5 bg-ink/85 px-2 py-1.5 [box-shadow:0_-2px_0_0_#37337a,0_2px_0_0_#37337a,-2px_0_0_0_#37337a,2px_0_0_0_#37337a]">
                    <span className="grid h-5 w-5 shrink-0 place-items-center bg-accent-deep text-[12px] text-white">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          )}
          {(() => {
            // one message lane (lib/messageLane.ts): the highest-priority message shows, the rest are dropped; never in the action area
            const cpHidden = !!cpToast && titleCard && hud.time < 0.05 && !!challengeRef.current?.power
            // kart, tabela ya da kişi konuşurken süs sözü yazılmaz (nefes, ok ve klavye uyarısı yazılır): üçü üst üste biniyordu (Selanik ve Napoli, elle oynandı)
            const reading = !!tip || !!hint || npc >= 0
            const kind = pickLane({
              reset: !!resetCard,
              item: !!toast,
              flag: !!cpToast?.flag && !cpHidden,
              note: !!cpToast && !cpToast.flag && !cpHidden,
              quip: !!quip && !(quip.aside && reading),
            })
            if (!kind) return null
            const ms = laneMs(kind, kind === 'quip' ? quip!.text : kind === 'reset' ? resetCard!.text : kind === 'note' ? cpToast!.text : '')
            const key = kind === 'reset' ? resetCard!.at : kind === 'item' ? toast!.key : kind === 'quip' ? quip!.key : cpToast!.at
            return (
              <div className="msg-lane pointer-events-none" data-kind={kind} data-tip={tip && !tipLow ? (tip.tip.id.startsWith('stuck:') ? 'long' : 'short') : undefined}>
                <div key={`${kind}:${key}`} className="msg-pill" style={{ animationDuration: `${ms}ms` }} role="status" aria-live={kind === 'reset' ? 'assertive' : 'polite'}>
                  {kind === 'reset' && (
                    <>
                      <span className="msg-ico text-[#e30a17]" aria-hidden>♥</span>
                      <span className="msg-body"><b className="msg-head">{resetCard!.title}</b> <span className="msg-text">{resetCard!.text}</span></span>
                    </>
                  )}
                  {kind === 'item' && (
                    <>
                      <span className="msg-ico" aria-hidden>{toast!.kind === 'item' ? <ItemIcon city={level.city} taken size={18} /> : <ThingIcon kind={toast!.kind} taken size={18} />}</span>
                      <span className="msg-body"><b className="msg-head text-gold">{toast!.head}</b>{toast!.sub && <span className="msg-text"> {toast!.sub}</span>}</span>
                      {toast!.count && <span className="msg-chip text-gold">{toast!.count}</span>}
                    </>
                  )}
                  {kind === 'flag' && (
                    <>
                      <span className="msg-ico msg-flag" aria-hidden>⚑</span>
                      <span className="msg-body"><b className="msg-head">{t('Checkpoint')}</b>{!reading && <span className="msg-text"> {cpToast!.text}</span>}</span>
                      {cpToast!.delta != null && (
                        <span className={`msg-chip ${cpToast!.delta <= 0 ? 'text-teal' : 'text-coral'}`} title={t('Rekor Koşuya Göre')}>
                          {cpToast!.delta <= 0 ? '−' : '+'}
                          {(Math.abs(cpToast!.delta) / 1000).toFixed(2)} {t('sn')}
                        </span>
                      )}
                    </>
                  )}
                  {kind === 'note' && <span className="msg-text msg-body">{cpToast!.text}</span>}
                  {kind === 'quip' && <span className="msg-text msg-body">{quip!.text}</span>}
                </div>
              </div>
            )
          })()}
          {customRef.current?.story && talkNpc < 0 && npc >= 0 && level.npcs[npc] && (
            <TalkPrompt
              name={level.npcs[npc].name}
              touch={showTouch}
              onTalk={() => {
                talkRef.current = npc
                setTalkNpc(npc)
              }}
            />
          )}
          {customRef.current?.story && talkNpc >= 0 && <StoryTalk key={`${levelIdx}:${talkNpc}`} level={ALL_LEVELS[levelIdx]} npc={talkNpc} hero={heroId} mask={save.story?.[npcKey(ALL_LEVELS[levelIdx].id, talkNpc)] ?? 0} onMeet={meetNpc} onAsk={askNpc} onGift={giftNpc} onClose={closeTalk} />}
          {!showTouch && save.keyHints && !save.tutorial && <KeyHints canDash={hud.canDash} show={hud.hints} keys={normalizeKeys(save.keys)} />}
        </>
      )}

      {/* 3-2-1 sayılırken de kurulu: sayımda konan başparmak oyun başlayınca çalışır */}
      {(screen === 'play' || (screen === 'pause' && resumeN !== null)) && showTouch && inputRef.current && (
        <TouchControls input={inputRef.current} big={save.controlSize === 'buyuk'} canDash={hud.canDash} focus={tutStep === 'walk' ? 'stick' : tutStep === 'jump' ? 'jump' : tutStep === 'dash' || cueAct === 'dash' ? 'dash' : cueAct === 'climb' || cueAct === 'go' ? 'stick' : cueAct === 'jump' || cueAct === 'mash' || cueAct === 'hold' ? 'jump' : null} />
      )}

      {unsaved === 'var' && screen !== 'play' && (
        <div role="alert" className="fixed inset-x-0 top-[calc(var(--safe-top)+6px)] z-[60] flex justify-center px-4">
          <div className="flex max-w-xl items-center gap-3 bg-ink/95 py-2 pl-4 pr-2 text-[14px] leading-snug text-cream [box-shadow:0_0_0_2px_var(--color-coral)]">
            <p>{t(save.player ? 'İlerlemen bu cihaza yazılamıyor. Hesabına eşitlenene dek sayfayı kapatma.' : 'İlerlemen bu cihaza yazılamıyor. Gizli pencereden çık, yer aç ya da üye ol.')}</p>
            <button className="pixel-btn shrink-0 text-[13px]" onClick={() => setUnsaved('gizli')}><BtnIcon kind="check" />{t('Anladım')}</button>
          </div>
        </div>
      )}

      {/* başarım: her ekranda üstte, küçük bir şerit; oynanışı ve menüyü kapatmaz. Bölge hep durur: ekran okuyucu sonradan gireni okur */}
      <div role="status" aria-live="polite">
        {achToast && (
          <div key={achToast.at} className="rise pointer-events-none fixed inset-x-0 top-[calc(var(--safe-top)+6px)] z-[60] flex justify-center px-4">
            <div className="flex items-center gap-2.5 bg-ink/90 py-1.5 pl-1.5 pr-3.5 [box-shadow:0_0_0_2px_#d9a441]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold font-display text-lg text-ink">{achToast.icon}</span>
              <span className="leading-tight">
                <span className="block text-[14px] font-semibold text-gold">{t('Başarım')}</span>
                <span className="block font-display text-[16px] text-cream">
                  {achToast.name}
                  {achToast.more > 0 && <span className="ml-1.5 text-[13px] text-muted">{t('+{n} daha', { n: achToast.more })}</span>}
                </span>
              </span>
            </div>
          </div>
        )}
      </div>

      {screen === 'title' && showNews && (
        <NewsSheet
          news={mapNotice}
          save={save}
          hero={hero.id}
          onClose={() => (ui(), persist(ackMapNews))}
          onPlay={(i) => (ui(), persist(ackMapNews), loadLevel(i))}
          onBook={(id) => (ui(), persist(ackMapNews), openBook(id))}
          onGo={(to) => (ui(), persist(ackMapNews), (shopBackRef.current = 'title'), to === 'modes' || to === 'shop' ? setScreen(to) : to.startsWith('sehir:') ? loadLevel(ALL_LEVELS.findIndex((l) => l.id === to.slice(6))) : openBook(to as BookId))}
        />
      )}

      {screen === 'title' && !showNews && (
        <Overlay>
          <TitleMenu
            key={save.player?.id ?? 'guest'}
            fresh={isFresh(save)}
            resume={yolIdx}
            half={yarimIdx >= 0}
            character={save.character ? heroId : null}
            hero={hero}
            scarf={heroScarf}
            kit={heroAcc}
            best={save.best}
            found={totalFound}
            stamps={Object.values(save.stamps ?? {}).filter(Boolean).length}
            charms={Object.values(save.charms ?? {}).filter(Boolean).length}
            daily={isFresh(save) ? null : { level: dailyLevel, rule: t(DAILY_RULES[daily.rule].name), doneMs: save.meydan?.day === today ? formatTime(save.meydan.bestMs) : null, used: dailyUsed, streak: liveStreak(save.meydan, today) }}
            dailyPending={!isFresh(save) && !dailyUsed}
            trio={trioCount(trioParts(save.trio, today, save.meydan))}
            wallet={wallet}
            books={WORLD_BOOKS.filter((b) => b.levels.length).map((b) => ({ id: b.id, region: b.region, done: b.levels.filter((l) => save.best[l.id]).length, total: b.plan.length }))}
            onBook={openBook}
            modeHint={
              isFresh(save)
                ? undefined
                : recommend({
                    cities: Object.keys(save.best).length,
                    ruleRecords: Object.keys(save.rules ?? {}).filter((k) => !RAGE_RULES.includes(k.split(':')[1] as RageRule)).length,
                    bossesBeaten: bossCount,
                    rushNeeds: RUSH_NEEDS,
                    rushPlayed: !!save.rush,
                    dailyUsed,
                    trioDone: trioCount(trioParts(save.trio, today, save.meydan)),
                    challengeDone: CHALLENGES.filter((c) => save.challenges?.[c.id]).length,
                  }).find((r) => r.id !== 'daily')?.id
            }
            music={save.music}
            player={save.player ? { name: save.player.name, title: t(travellerTitle(titleFacts(save, today))) } : null}
            hasProgress={save.unlocked > 0 || Object.keys(save.best).length > 0}
            onStart={startJourney}
            onCity={(i) => {
              if (!cityOpenAt(i, save.unlocked, save.best)) return
              soundRef.current?.unlock()
              ui()
              loadLevel(i)
            }}
            unlocked={save.unlocked}
            onScreen={(s) => {
              ui()
              if (s === 'name' && !save.player) returnRef.current = 'title'
              if (s === 'character') pickThenPlayRef.current = false
              if (s === 'story') setStoryPage(0)
              if (s === 'scores') (setBoardTab('genel'), setBoardSub({ sub: '' }))
              if (s === 'editor') return openEditor()
              if (s === 'shop') shopBackRef.current = 'title'
              setScreen(s)
            }}
            onMusic={() => toggle('music')}
            onHero={(id) => (ui(), patch({ character: id }))}
            langSwitch={
              <span className="flex shrink-0 items-center gap-0.5" role="group" aria-label={t('Dil')}>
                {(['tr', 'en'] as const).map((l) => (
                  <button
                    key={l}
                    aria-pressed={lang === l}
                    className={`min-h-[30px] min-w-[34px] pointer-coarse:min-h-[44px] pointer-coarse:min-w-[44px] px-1.5 py-1 text-[13px] font-bold tracking-wider ${lang === l ? 'rounded-lg bg-[image:var(--surface-chosen)] text-(--ink-chosen) shadow-[inset_0_0_0_1px_var(--color-teal)]' : 'text-muted hover:text-cream'}`}
                    onClick={() => (ui(), patch({ lang: l }))}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </span>
            }
          />
        </Overlay>
      )}

      {screen === 'character' && (
        <Overlay>
          <div className="gallery-panel overlay-scroll rise pixel-panel w-full max-w-2xl p-4 sm:p-6 short:py-3 wide:max-w-[min(1040px,100%)] wide:px-8">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-2xl text-cream sm:text-4xl short:text-2xl">{t("Karakterini Seç")}</h2>
              </div>
              <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={() => setScreen('title')}>
                {ic(t("← Geri"))}
              </button>
            </div>
            {save.character && !isFresh(save) ? (
              <div className="gallery-stage mt-4 short:mt-2">
                <PortraitCard id={hero.id} name={hero.name} />
                <section className="min-w-0">
                  <div className="mb-3 flex items-center gap-3 short:mb-1" aria-live="polite">
                    <h3 className="font-display text-2xl leading-none text-cream short:text-lg">{hero.name}</h3>
                    <span className="text-[14px] font-semibold text-gold">{characterFor(lang, hero.id)?.role ?? hero.role}</span>
                  </div>
                  <HeroPicker illustrated best={save.best} value={hero.id} onChange={(id) => (ui(), patch({ character: id }))} />
                  <p className="gallery-bio mt-3 text-sm text-muted short:hidden">{characterFor(lang, hero.id)?.bio ?? hero.bio}</p>
                </section>
              </div>
            ) : (
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3 short:mt-2">
              {(['uktun', 'memo'] as const).map((id) => {
                const c = CHARACTERS[id]
                const on = !!save.character && heroId === id
                return (
                  <button
                    key={id}
                    onClick={() => pickCharacter(id)}
                    className={`traveller-card group flex min-w-0 flex-col items-center border-2 bg-panel-2 p-2.5 text-left transition-colors duration-150 sm:p-4 short:flex-row short:items-stretch short:gap-3 short:p-2.5 wide:flex-row wide:items-stretch wide:gap-4 hover:border-accent-2 focus-visible:outline-2 focus-visible:outline-gold ${on ? 'border-gold' : 'border-line'}`}
                  >
                    <span className="starter-art">
                      <PortraitTile id={id} fit="contain" />
                    </span>
                    <div className="mt-2 flex w-full min-w-0 flex-1 flex-col short:mt-0 wide:mt-0">
                      <p className="flex flex-wrap items-baseline justify-between gap-x-2 font-display text-lg text-cream sm:text-2xl short:text-lg">
                        {c.name}
                        <span className="rounded-sm bg-accent/15 px-2 py-0.5 font-mono text-[13px] font-semibold text-accent-2">{characterFor(lang, id)?.role ?? c.role}</span>
                      </p>
                      <p className="mb-2 mt-1 text-[13px] leading-snug text-muted max-sm:hidden short:mb-1">
                        {/* yatay telefonda ortadaki cümle atlanır: üç satırda cümle ortasından kesiliyordu */}
                        {(characterFor(lang, id)?.bio ?? c.bio).split(/(?<=\.) /).map((say, k, all) => (
                          <span key={say} className={k > 0 && k < all.length - 1 ? 'short:hidden' : undefined}>{say} </span>
                        ))}
                      </p>
                      <p className={`pixel-btn ${on ? 'chosen' : 'primary'} mt-auto w-full justify-center py-1.5 text-center text-[13px] [text-wrap:balance] sm:py-2 sm:text-sm short:py-1.5 short:text-[13px]`}>{on ? ic(`✓ ${t('Seçili')}`) : ic(t('▶ {name} ile Yola Çık', { name: c.name }))}</p>
                    </div>
                  </button>
                )
              })}
            </div>
            )}
            {/* kılık: takılı kombin ve atkı tek satırda; seçimi Mağaza'da (baş, yüz, sırt, atkı) */}
            <div className="gallery-outfit mt-4 flex items-center gap-3 rounded-xl bg-ink/40 px-3 py-2.5 short:mt-2 short:py-2">
              <Portrait id={hero.id} scarf={heroScarf} accessory={heroAcc} className="h-11 w-11 shrink-0 rounded-full object-cover short:h-9 short:w-9" />
              <div className="min-w-0 flex-1">
                <SectionTitle title={t('Kılık')} tone="var(--color-gold)" />
                <p className="mt-0.5 truncate text-[13px] leading-snug text-muted">
                  {[
                    ...(['head', 'face', 'back'] as const).map((k) => ACCESSORIES.find((a) => a.id === heroAcc[k])).filter((a) => !!a).map((a) => (lang === 'en' ? a!.nameEn : a!.name)),
                    lang === 'en' ? scarfFor(scarfIdOf(save, hero.id)).nameEn : scarfFor(scarfIdOf(save, hero.id)).name,
                  ].join(' · ')}
                </p>
              </div>
              <button className="pixel-btn ml-auto shrink-0 px-4 max-sm:px-2 max-sm:text-[13px] short:py-2" onClick={() => (ui(), (shopBackRef.current = 'character'), setScreen('shop'))}>
                <BtnIcon kind="bag" />
                {t('Mağaza · {n} Parça', { n: wallet })}
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {screen === 'name' && !save.player && (
        <Overlay>
          <div className="rise pixel-panel account-gate w-full">
            <Passport
              name={draft?.name ?? ''}
              approved={!!draft?.free}
              hero={hero.id}
              scarf={heroScarf}
              kit={heroAcc}
              cities={beaten}
              ahead={LEVELS.filter((l) => !save.best[l.id])}
              keeps={sum.keeps}
            />
            <div className="grid min-w-0 content-between gap-4 short:gap-2">
              <div>
                <div className="mb-3 short:hidden">
                  <h2 className="font-display text-[26px] leading-tight text-cream">{draft?.mode === 'login' ? t('Tekrar Hoş Geldin') : t('Defterin Hep Seninle')}</h2>
                  <p className="mt-1 text-[14px] leading-snug text-muted max-sm:hidden">
                    {draft?.mode === 'login' ? t('Kaldığın şehir ve topladıkların hesabından gelir.') : t('Üye olunca ilerlemen saklanır, sürelerin sıralamaya girer.')}
                  </p>
                </div>
                <AuthForm
                  initialMode={returnRef.current ? 'login' : 'signup'}
                  autoFocus={!coarse}
                  onDraft={setDraft}
                  terms={false}
                  onDone={(p: Player) => {
                    if (screenRef.current !== 'name' || saveRef.current?.player) return
                    ui()
                    afterName({ player: p, skippedName: false })
                  }}
                />
                {draft?.mode !== 'login' && <Terms className="mt-3 text-center short:hidden" />}
              </div>
              {guestFooter}
            </div>
          </div>
        </Overlay>
      )}

      {screen === 'name' && save.player && (
        <Overlay>
          <div className="rise pixel-panel max-h-[calc(100dvh-32px)] w-full max-w-md overflow-y-auto px-6 pb-5 short:max-w-[min(760px,100%)] short:px-5">
            <div className="short:grid short:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] short:gap-6">
              <div>
                <div className="flex items-end gap-4">
                  <figure className="polaroid relative w-[60px] shrink-0 rotate-[-5deg] sm:w-[88px] short:hidden">
                    <span className="tape" />
                    <Portrait id={hero.id} scarf={heroScarf} accessory={heroAcc} className="w-full" />
                    <figcaption>{hero.short}</figcaption>
                  </figure>
                  <div className="min-w-0 pb-1">
                    <p className="text-[14px] font-semibold text-accent-2">{t('Hesabım')}</p>
                    <h2 className="mt-1 font-display text-[26px] leading-tight text-cream [overflow-wrap:anywhere]">
                      {save.player.name}
                    </h2>
                    <SyncStatus />
                  </div>
                </div>
                {/* hesabın özeti: neyi taşıdığı bir bakışta */}
                  <div className="mt-4 grid grid-cols-4 gap-1.5 text-center">
                    {([
                      [Math.min(save.unlocked + 1, LEVELS.length), t('Açık Şehir')],
                      [sum.keeps, t('Hatıra')],
                      [stampCount, t('Gizli Pul')],
                      [charmCount, t('Nazar')],
                    ] as const).map(([n, label]) => (
                      <div key={label} className="rounded-xl border border-line bg-ink/50 px-1 py-2">
                        <p className="font-display text-lg leading-none text-cream tabular-nums">{n}</p>
                        <p className="mt-1 text-[12px] leading-tight text-muted">{label}</p>
                      </div>
                    ))}
                  </div>
              </div>
              <div className="mt-4 sm:mt-5 short:mt-0">
                  <div className="grid gap-4">
                    {logout === 'idle' ? (
                      <>
                        <ProfileLink name={save.player.name} className="pixel-btn primary justify-center" />
                        {/* kısa ekranda şifre alanı açılınca onun yerini alır: panel taşmaz */}
                        <div className="short:has-[+div_form]:hidden">
                          <p className="mb-1.5 text-[14px] font-semibold text-muted">{t('Adını Değiştir')}</p>
                          <NameForm
                            key={save.player.id}
                            player={save.player}
                            onDone={(p: Player) => {
                              if (screenRef.current !== 'name' || saveRef.current?.player?.token !== p.token) return
                              ui()
                              persist((s) => s.player?.token === p.token ? { ...s, player: p } : s)
                            }}
                          />
                        </div>
                        <PasswordForm key={save.player.token} player={save.player} />
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-line pt-3">
                          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={() => setScreen('title')}>
                            {ic(t('← Geri'))}
                          </button>
                          <button className="pixel-btn hit px-3 py-1.5 text-[13px]" onClick={() => setLogout('ask')}>
                            <BtnIcon kind="exit" />
                            {t('Çıkış Yap')}
                          </button>
                        </div>
                        <DeleteAccount player={save.player} onDeleted={leaveAccount} />
                      </>
                    ) : (
                      <div className="grid gap-3">
                        <p role="status" className={logout === 'unsynced' || logout === 'offline' ? 'text-coral' : 'text-cream'}>
                          {logout === 'unsynced' ? t('Eşitlenemedi. Çıkarsan son değişikliklerin silinir.')
                            : logout === 'offline' ? t('Çıkış yapılamadı. Bağlantını kontrol et.')
                            : logout === 'syncing' ? t('Eşitleniyor…')
                            : logout === 'leaving' ? t('Çıkış yapılıyor…')
                            : t('Çıkıştan önce ilerlemen eşitlenir. Geri dönmek için şifren gerekir; hatırlamıyorsan önce Vazgeç’e basıp yeni şifre belirle.')}
                        </p>
                        <div className="flex flex-wrap justify-between gap-2">
                          <button data-back className="pixel-btn back-btn" disabled={logout === 'leaving'} onClick={() => {
                            logoutRequest.current = null
                            setLogout('idle')
                          }}>
                            <BtnIcon kind="close" />
                            {t('Vazgeç')}
                          </button>
                          <button className="pixel-btn primary" disabled={loggingOut} onClick={() => void signOut()}>
                            <BtnIcon kind="exit" />
                            {logout === 'unsynced' || logout === 'offline' ? t('Tekrar Dene') : t('Çıkış Yap')}
                          </button>
                        </div>
                        {logout === 'unsynced' && (
                          <button className="pixel-btn danger justify-center" onClick={() => void signOut(true)}>
                            <BtnIcon kind="exit" />
                            {t('Eşitlemeden Çık')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
              </div>
            </div>
          </div>
        </Overlay>
      )}

      {screen === 'story' && (
        <Overlay dim>
          <div className="rise pixel-panel w-full max-w-2xl p-4 sm:p-6 short:grid short:max-w-[min(820px,100%)] short:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] short:gap-x-6 short:py-3" key={storyPage}>
            {/* alçak ekranda (yatay telefon) iki sütun: solda defter, sağda metin ve düğmeler */}
            <div className="flex items-center justify-between short:col-span-2">
              <p className="text-[14px] font-semibold text-accent-2">{t("Yol Defteri")}</p>
              <p className="text-[12px] tabular-nums text-muted">
                {storyPage + 1} / {STORY.length}
              </p>
            </div>
            <div className="story-art mt-3 short:row-span-3 short:self-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" width={1672} height={941} src={`/images/${storyPage === 0 ? 'workshop' : storyPage === 1 ? 'notebook' : hero.id === 'uktun' || hero.id === 'memo' ? hero.id : 'istanbul'}.webp`} />
            </div>
            <h2 className="mt-3 font-display text-2xl text-cream sm:text-3xl short:col-start-2 short:row-start-2 short:mt-2 short:text-2xl">{(storyFor(lang) ?? STORY)[storyPage].title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-cream/90 sm:text-[15px] short:col-start-2 short:row-start-3 short:text-[14px] short:leading-snug">{fill((storyFor(lang) ?? STORY)[storyPage].text, hero.short)}</p>
            <div className="mt-4 flex gap-2.5 sm:mt-5 short:col-start-2 short:row-start-4 short:mt-3 short:self-end">
              <button
                className="pixel-btn primary flex-1 justify-center"
                autoFocus
                onClick={() => {
                  ui()
                  if (storyPage + 1 < STORY.length) setStoryPage(storyPage + 1)
                  else {
                    patch({ seenStory: true })
                    loadLevel(yolIdx)
                  }
                }}
              >
                {ic(storyPage + 1 < STORY.length ? t('▶ Devam') : t('▶ Yola Çık'))}
              </button>
              <button
                className="pixel-btn"
                onClick={() => {
                  patch({ seenStory: true })
                  loadLevel(yolIdx)
                }}
              >
                <BtnIcon kind="next" />
                {t("Geç")}
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {screen === 'map' && (
        <Overlay>
          <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-2xl flex-col p-4 sm:p-6 short:py-3 side:max-w-[min(1440px,100%)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-3xl text-cream short:text-2xl">{t("Şehirler")}</h2>
              {/* yolun özeti bir bakışta: geçilen, altın, hatıra, lider olunan şehir */}
              <CityStats save={save} ranks={cityRanks} filter={cityFilter} player={!!save.player} onFilter={pickFilter} />
              {/* yatay telefon: listenin üstünde yer yok, süzgeç başlık satırında */}
              <div data-kisa-suzgec className="hidden min-w-0 flex-1 justify-center gap-1.5 overflow-x-auto short:flex" role="group" aria-label={t('Süzgeç')}>
                {CITY_FILTERS.map(([k, label]) => (
                  <button key={k} type="button" className="mode-filter shrink-0 whitespace-nowrap text-center" aria-pressed={cityFilter === k} onClick={() => pickFilter(k)}>
                    {t(label)}
                  </button>
                ))}
              </div>
              <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={() => backFrom('title')}>
                {ic(t("← Geri"))}
              </button>
            </div>
            {/* geniş ekranda: solda görevler ve ekran boyunun izin verdiği en büyük harita; sağdaki liste haritanın boyunda, kendi içinde kayar */}
            {/* dar ekranda görevler, harita ve liste tek bir alanda birlikte kayar (başlık yerinde kalır); kenarlar yumuşakça solar */}
            <div ref={keepScroll('sehirler')} className="overlay-scroll fade-edges -mx-2 mt-1 flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-2 side:mx-0 side:mt-3 side:grid side:grid-cols-[minmax(0,auto)_minmax(280px,1fr)] side:gap-5 side:overflow-visible side:px-0 side:pb-0 side:[mask-image:none] short:mt-2 short:gap-3">
              <div className="min-w-0 max-w-full wide:w-[min(calc((100dvh-260px)*2.08),calc(100vw-480px),1040px)] short:w-[calc((100dvh-120px)*2.08)]">
                <div className="mt-3 grid gap-2 sm:grid-cols-2 side:mt-0 short:hidden">
                  {challenges.map(([title, ch, done]) => {
                    const i = LEVELS.findIndex((l) => l.id === ch.levelId)
                    return (
                      <button key={title} className={`city-quest pixel-btn flex-col items-start gap-0.5 px-3 py-2 text-left ${done ? 'opacity-70' : ''}`} style={{ ['--photo' as string]: `url(${cityThumb(LEVELS[i].id)})` }} onClick={() => loadLevel(i)}>
                        <span className="flex w-full items-center justify-between gap-2 text-[14px] font-semibold text-gold">
                          {title}
                          {done && <span className="text-teal">✓ {t('Tamam')}</span>}
                        </span>
                        <span className="font-display text-base leading-tight">{LEVELS[i].name}</span>
                        <span className="text-[13px] leading-snug text-cream/85">{ch.kinds.map((k) => t(CHALLENGE_TEXT[k])).join(' · ')}</span>
                      </button>
                    )
                  })}
                </div>
                <div className="mt-3 short:mt-0">
                  <TurkeyMap
                    best={save.best}
                    unlocked={save.unlocked}
                    selected={levelIdx}
                    peek={cityPeek}
                    match={(i) => cityMatches(LEVELS[i], i, { query: cityQuery, filter: cityFilter, unlocked: save.unlocked, best: save.best[LEVELS[i].id], rank: cityRanks[LEVELS[i].id], player: !!save.player })}
                    onSelect={(i) => loadLevel(i)}
                    detail={(i) => {
                      const l = LEVELS[i]
                      const b = save.best[l.id]
                      if (i > save.unlocked) return <p className="mt-1 text-[12px] opacity-75">{t('🔒 Kilitli')}</p>
                      return (
                        <>
                          <p className="text-[12px] leading-snug opacity-80">
                            {localize(l, lang).subtitle} · {t(l.difficulty)}
                          </p>
                          <p className="mt-1.5 flex items-center gap-2 text-[13px] font-semibold tabular-nums">
                            {b && !b.stale ? (
                              <>
                                <MedalBadge medal={medalFor(l, b.timeMs)} />
                                {formatTime(b.timeMs)}
                                <span className="font-normal opacity-75">· {b.items.filter(Boolean).length}/3</span>
                              </>
                            ) : (
                              <span className="font-normal opacity-80">{halves[l.id] ? `${t('Yarım')} · ${halves[l.id]}` : t('Oynanmadı')}</span>
                            )}
                            <RankTag rank={cityRanks[l.id]} className="ml-auto" />
                          </p>
                        </>
                      )
                    }}
                  />
                </div>
              </div>
              <div className="relative mt-4 side:mt-0 side:flex side:min-h-[160px] side:flex-1 side:flex-col">
                {/* arama ve süzgeç: tekrar oynamaya değer şehirleri bulmak için (eksik hatıra, altın yok, lider değilim) */}
                <div ref={filterBox} className="mb-2 flex flex-col gap-1.5 short:hidden">
                  <input
                    type="search"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder={t('Şehir ara (ad ya da plaka)')}
                    aria-label={t('Şehir ara (ad ya da plaka)')}
                    className="city-search w-full px-3 py-1.5 text-[14px] text-cream placeholder:text-muted"
                  />
                  {/* dört süzgeç düzenli ızgarada: geniş yerde tek satır, dar panelde 2×2; yazı kesilmez, tek çip alta kaymaz */}
                  {/* sütun sayısı ekrana değil panelin genişliğine bağlı (geniş ekranda dar panelde çipin yazısı kenara taşıyordu) */}
                  <div className="@container">
                  <div className="grid grid-cols-2 gap-1.5 @[46rem]:grid-cols-4" role="group" aria-label={t('Süzgeç')}>
                    {CITY_FILTERS.map(([k, label]) => (
                      <button key={k} type="button" className="mode-filter min-w-0 whitespace-nowrap text-center" aria-pressed={cityFilter === k} onClick={() => pickFilter(k)}>
                        {t(label)}
                      </button>
                    ))}
                  </div>
                  </div>
                  {/* süzgeç seçiliyken: ne eksik, nasıl tamamlanır (özet şeridine basınca da gelir) */}
                  <FilterHint save={save} ranks={cityRanks} filter={cityFilter} onPick={(i) => loadLevel(i)} onClear={() => setCityFilter('all')} />
                </div>
                <div className="side:relative side:min-h-[120px] side:flex-1">
                <ul ref={keepScroll('sehir-listesi', toNext)} className="stagger overlay-scroll grid grid-cols-1 content-start gap-2.5 sm:grid-cols-2 side:absolute side:inset-0 side:grid-cols-1 side:overflow-y-auto side:pr-1" onPointerLeave={() => setCityPeek(null)}>
                  {LEVELS.map((l, i) => {
                    const locked = i > save.unlocked
                    const best = save.best[l.id]
                    const found = best?.items.filter(Boolean).length ?? 0
                    if (!cityMatches(l, i, { query: cityQuery, filter: cityFilter, unlocked: save.unlocked, best, rank: cityRanks[l.id], player: !!save.player })) return null
                    return (
                      <li key={l.id}>
                        <button
                          data-state={locked ? 'locked' : best ? 'done' : i === save.unlocked ? 'next' : 'open'}
                          className="city-row pixel-btn w-full items-stretch gap-0 overflow-hidden p-0 text-left"
                          aria-disabled={locked}
                          onClick={() => (locked ? setLockedTap(i) : loadLevel(i))}
                          onPointerEnter={(e) => e.pointerType === 'mouse' && setCityPeek(locked ? null : i)}
                          onFocus={(e) => e.currentTarget.matches(':focus-visible') && setCityPeek(locked ? null : i)}
                          onBlur={() => setCityPeek(null)}
                        >
                          <span className="relative w-[92px] short:w-[60px] shrink-0 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={cityThumb(l.id)} loading="lazy" decoding="async" alt="" className={`h-full w-full object-cover ${locked ? 'opacity-45 grayscale' : ''}`} />
                            <span className="plate absolute bottom-1 left-1 text-[12px]">
                              <span>{String(l.plate).padStart(2, '0')}</span>
                            </span>
                            {/* geçildi: turkuaz onay; sıradaki: altın şerit (hangi şehrin bittiği bir bakışta) */}
                            {best && !locked && (
                              <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-teal text-[12px] font-bold text-ink shadow-[0_0_0_2px_#0c142b]" aria-label={t('Geçildi')}>
                                ✓
                              </span>
                            )}
                            {!best && i === save.unlocked && (
                              <span className="absolute inset-x-0 top-0 bg-gold px-1 py-px text-center text-[11px] font-bold tracking-[0.06em] text-ink">{t('SIRADAKİ')}</span>
                            )}
                            {/* haritası yenilenen şehir: rekor yerinde kalır, yeniden oynanınca rozet kalkar */}
                            {!locked && isRenewed(best, l.id) && (
                              <span className="absolute left-0 top-1 bg-gold px-1.5 py-px text-[12px] font-bold tracking-[0.06em] text-ink shadow-[0_2px_0_rgba(0,0,0,0.35)]">{t('YENİLENDİ')}</span>
                            )}
                          </span>
                          <span className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3 py-2.5 short:px-2.5">
                            <span className="min-w-0">
                              {/* ad büyük, lakap altında küçük: "Kırıkkale (Çeliğin ve …)" başlıkta üç satıra sıkışıyordu */}
                              <span className="block font-display text-base leading-tight break-words">{l.name}</span>
                              {l.nickname && <span className="block text-[12px] font-semibold leading-snug text-gold/90 text-pretty">{localize(l, lang).nickname}</span>}
                              <span className="block text-[12px] leading-snug text-muted">
                                {locked && lockedTap === i ? <b className="text-gold" role="status">{t('Şehirler sırayla açılır. Sıradaki: {city}', { city: LEVELS[save.unlocked].name })}</b> : localize(l, lang).subtitle}
                                <span className={`ml-2 inline-block rounded-md border px-1.5 py-px align-middle text-[12px] font-bold ${DIFF_TONE[l.difficulty]}`}>{t(l.difficulty)}</span>
                              </span>
                            </span>
                            <span className="flex shrink-0 flex-col items-end gap-1 text-[12px] text-muted">
                              {locked ? <span className="flex items-center gap-1">🔒 {t('Kilitli')}</span> : best && !best.stale ? <span className="font-semibold text-cream">{formatTime(best.timeMs)}</span> : best ? t('Yeni Yol') : halves[l.id] ? null : <span className="font-bold text-accent-2">{t('Oynanmadı')}</span>}
                              {halves[l.id] && <span className="font-bold text-gold">{t('Yarım')} · {halves[l.id]}</span>}
                              {best && (
                                <span className="flex items-center gap-1.5" aria-label={t('{n}/3 hatıra', { n: found })}>
                                  {!best.stale && <MedalBadge medal={medalFor(l, best.timeMs)} />}
                                  <span className="flex gap-[3px]" aria-hidden>
                                    {best.items.map((got, k) => (
                                      <span key={k} className={`h-2 w-2 rotate-45 ${got ? 'bg-gold' : 'border border-line bg-ink/60'}`} />
                                    ))}
                                  </span>
                                </span>
                              )}
                              {!locked && <RankTag rank={cityRanks[l.id]} />}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                  {LEVELS.every((l, i) => !cityMatches(l, i, { query: cityQuery, filter: cityFilter, unlocked: save.unlocked, best: save.best[l.id], rank: cityRanks[l.id], player: !!save.player })) && (
                    <li className="border-2 border-dashed border-line px-3 py-4 text-center text-[13px] text-muted sm:col-span-2 side:col-span-1">{t('Bu süzgece uyan şehir yok.')}</li>
                  )}
                </ul>
                </div>
              </div>
            </div>
          </div>
        </Overlay>
      )}

      {screen === 'intro' && (
        <Overlay>
          <div className="city-intro rise pixel-panel w-full max-w-md overflow-clip px-6 wide:max-w-[min(1040px,100%)] wide:px-8 min-[1280px]:wide:max-w-[min(1400px,100%)] tall:flex tall:max-h-[calc(100dvh-32px-env(safe-area-inset-top)-env(safe-area-inset-bottom))] tall:flex-col tall:overflow-y-auto tall:[&>*]:shrink-0">
            <CityBanner level={level} time={save.vakit?.[level.id] ?? 'gunduz'} index={levelBook ? levelBook.index : levelIdx} total={levelBook ? levelBook.book.levels.length : LEVELS.length} eyebrow={levelBook ? `${t(levelBook.book.name)} · ${levelBook.index + 1} / ${levelBook.book.levels.length} · ${t(level.difficulty)}` : undefined} height={104} short={84} wide={124} />
            {/* geniş ekranda sütunlar aynı yerde biter: solun son öbeği (yolda ne var, tuşlar) dibe yaslanır; 1280 px'ten genişte
                skorlar üçüncü sütun, daha darda defter notunun yerinde */}
            <div className="intro-columns wide:grid wide:grid-cols-[1.1fr_1fr] wide:gap-7 min-[1280px]:wide:grid-cols-[1.05fr_1fr_0.9fr] min-[1280px]:wide:gap-6">
              <div className="min-w-0 wide:flex wide:flex-col">
                <div className="flex items-center justify-between gap-3 wide:-mt-1">
                  <p className="-mt-1 text-[15px] font-semibold text-cream/80 [@media(max-height:500px)]:hidden tall:max-sm:text-[13px] wide:mt-0">{level.subtitle}</p>
                  <span className="hidden shrink-0 wide:block">{introVakit}</span>
                </div>
                <div className="hidden wide:block">
                  <CityMarks level={level} best={introBest} stamp={!!save.stamps?.[level.id]} charm={!!save.charms?.[level.id]} boss={!!save.bosses[level.id]} />
                </div>
                {/* bu şehrin durumu bir bakışta: geçildi mi, rekor, madalya, hatıra, pul, nazar, boss */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] font-bold tabular-nums wide:hidden [@media(max-height:500px)]:mt-0 max-sm:gap-1 max-sm:text-[11px] max-sm:[&>span]:px-1.5">
                  {introBest ? (
                    <span className="rounded-md bg-teal/15 px-2 py-0.5 text-teal">{t('✓ Geçildi')}</span>
                  ) : (
                    <span className="rounded-sm border border-dashed border-line px-2 py-0.5 text-muted">{introYarim ? `${t('Yarım')} · ${introYarim.flag}/${introYarim.flags}` : t('Henüz Geçilmedi')}</span>
                  )}
                  {introBest && (
                    <span className="flex items-center gap-1 rounded-sm bg-ink/60 px-2 py-0.5 text-cream">
                      <MedalBadge medal={medalFor(level, introBest.timeMs)} />
                      {formatTime(introBest.timeMs)}
                    </span>
                  )}
                  {(
                    [
                      [t('Hatıra'), `${introBest ? introBest.items.filter(Boolean).length : 0}/3`, !!introBest && introBest.items.every(Boolean)],
                      [t('Pul'), save.stamps?.[level.id] ? '✓' : '—', !!save.stamps?.[level.id]],
                      [t('Nazar'), save.charms?.[level.id] ? '✓' : '—', !!save.charms?.[level.id]],
                      [t('Boss'), save.bosses[level.id] ? '✓' : '—', !!save.bosses[level.id]],
                    ] as const
                  ).map(([k, v, on]) => (
                    <span key={k} className={`rounded-sm px-2 py-0.5 ${on ? 'bg-gold/15 text-gold' : 'bg-ink/60 text-muted'}`}>
                      {k} {v}
                    </span>
                  ))}
                  {introVakit}
                  {/* skor listesi kartta açık durur; yalnız alçak ekranda (yatay telefon) özet çip çekmeceyi açar */}
                  <span className="hidden [@media(max-height:500px)]:block">
                    <CityScoreChip level={level.id} me={save.player?.name ?? ''} onOpen={() => (ui(), setIntroScores(true))} />
                  </span>
                </div>
                <p className="mt-3 flex [@media(max-height:500px)]:mt-0 items-center gap-2.5 text-[15px] leading-snug text-cream">
                  <ItemIcon city={level.city} taken size={28} />
                  <span>{t('Üç {item} topla, meydandaki boss’u yen.', { item: level.item })}</span>
                </p>
                {(() => {
                  const usta = level.npcs[0]
                  if (!usta) return null
                  const done = !!save.ustalar?.[level.id]
                  return (
                    <p className="mt-2 flex items-start gap-2 text-[13px] leading-snug text-muted [@media(max-height:500px)]:hidden">
                      <span className={`mt-px shrink-0 font-bold ${done ? 'text-teal' : 'text-gold'}`} aria-hidden>
                        {done ? '✓' : '✦'}
                      </span>
                      <span>
                        <strong className="font-semibold text-cream">{usta.name}:</strong> {t(USTA_TEXT[ustaTask(levelIdx)], { item: level.item })}
                        {done && <span className="ml-1 whitespace-nowrap text-teal">{t('Mühür Alındı')}</span>}
                      </span>
                    </p>
                  )
                })()}
                <div className="mt-2 hidden min-h-0 wide:flex wide:flex-1 wide:flex-col">
                  <div className="intro-paper hidden min-[1280px]:flex min-[1280px]:flex-[1_0_auto] min-[1280px]:flex-col">{introPage}</div>
                  <div className="relative mt-1 min-h-[168px] flex-1 min-[1280px]:hidden">
                    <div className="absolute inset-0 flex flex-col">{introBoard()}</div>
                  </div>
                  <div className="intro-hazards overlay-scroll min-h-0 overflow-y-auto min-[1280px]:[@media(min-height:810px)]:hidden"><Bestiary level={level} only="help" /></div>
                  {/* sağdaki "Yolcu" öbeğinin eşi: başlıklı kutu, iki sütunun dibi aynı hizada */}
                  {/* 1280 px'ten dar ve alçak pencerede tuşlar gizli (Ayarlar'da var): yer skor listesine kalır */}
                  <div className="intro-bindings wide:mt-auto min-[1280px]:[@media(min-height:810px)]:hidden max-[1279px]:[@media(max-height:759px)]:hidden">
                    <SectionTitle title={t('Kontroller')} note={t('Tuşlar Ayarlar’dan değişir')} tone="var(--color-accent-2)" className="mt-3" />
                    <div className="intro-keys mt-2 [&>*:first-child]:mt-0">{introGoals}</div>
                  </div>
                </div>
              </div>
              <div className="hidden min-h-0 min-w-0 wide:flex wide:flex-col">
                <div className="intro-guide overlay-scroll flex min-h-0 flex-1 flex-col overflow-y-auto">{introFacts}</div>
                <div className="contents min-[1280px]:hidden">{introHero}</div>
              </div>
              <div className="hidden min-h-0 min-w-0 min-[1280px]:wide:flex min-[1280px]:wide:flex-col">
                <div className="relative min-h-[150px] flex-1">
                  <div className="absolute inset-0 flex flex-col">{introBoard()}</div>
                </div>
                <SectionTitle title={t('Madalyalar')} note={t('Rekorun ve sıradaki hedef')} tone="var(--color-gold)" className="mt-3" />
                {introMedals('mt-2')}
              </div>
            </div>
            <details className="intro-more mt-3 border-2 [@media(max-height:500px)]:mt-2 border-line bg-ink/40 wide:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-[13px] font-bold text-cream">
                {t('Şehir Hakkında')}
                <span aria-hidden className="intro-more-arrow text-muted">▾</span>
              </summary>
              <div className="px-3 pb-3">
                {introAbout}
                {introFacts}
                {introGoals}
              </div>
            </details>
            {/* yola çıkmadan yolcuyu seç: bölüm başlamadığı için hemen değişir */}
            {/* dar ekranda yolcu seçici küçük ve başlıksız: yer skor listesine kalır */}
            <div className="mt-3 wide:hidden [@media(max-height:500px)]:hidden">
              <HeroPicker size="sm" best={save.best} value={hero.id} onChange={(id) => (ui(), patch({ character: id }))} scarfOf={scarfOfHero} kitOf={(id) => kitOf(save, id)} />
            </div>
            {/* dikey telefonda skor listesi kalan yeri doldurur ve kendi içinde kayar: kart ekrandan taşmaz */}
            <div className="mt-3 flex min-h-[150px] flex-col wide:hidden tall:!shrink tall:flex-1 [@media(max-height:500px)]:hidden">{introBoard()}</div>
            <div className="intro-actions sticky bottom-0 z-10 -mx-6 mt-3 grid grid-cols-[1fr_auto] wide:-mx-8 wide:mt-5 wide:flex wide:justify-end wide:px-8 [@media(max-height:500px)]:mt-2 [@media(max-height:500px)]:py-2 gap-3 border-t-2 border-line bg-panel/95 px-6 py-3 [padding-bottom:max(12px,env(safe-area-inset-bottom))]">
              {/* alçak ekranda (yatay telefon) yolcu seçici çubukta, düğmelerin üstünde tek sıra (yedi kart Başla'yı sıkıştırmasın) */}
              <span className="col-span-2 hidden [@media(max-height:500px)]:block">
                <HeroPicker size="sm" row faces best={save.best} value={hero.id} onChange={(id) => (ui(), patch({ character: id }))} scarfOf={scarfOfHero} kitOf={(id) => kitOf(save, id)} />
              </span>
              {/* geniş ekranda yolcu seçici çubuğun boş solunu doldurur: yedi yolcu tek sırada, orta sütun boss'a ve canlılara kalır */}
              <span className="intro-bar-party mr-auto hidden min-w-0 flex-1 items-center gap-4 min-[1280px]:wide:flex">
                <span className="shrink-0 font-display text-lg leading-tight text-gold">{t('Karakterler')}</span>
                <HeroPicker size="lg" row faces className="flex-1" label={t('Karakterler')} best={save.best} value={hero.id} onChange={(id) => (ui(), patch({ character: id }))} scarfOf={scarfOfHero} kitOf={(id) => kitOf(save, id)} />
              </span>
              {introYarim ? (
                <span className="grid grid-cols-[1fr_auto] gap-3 max-sm:contents">
                  {/* dikey telefonda asıl düğme kendi satırında: üç düğme yan yana sığmıyor, yazısı kesiliyordu */}
                  <button className="pixel-btn primary cta justify-center py-3 text-lg max-sm:col-span-2" onClick={() => surYarim(introYarim)} autoFocus>
                    {ic(t('▶ Bayraktan Sür'))}
                    <span className="ml-1 text-[13px] font-semibold tabular-nums opacity-80">{introYarim.flag}/{introYarim.flags} · {formatTime(introYarim.timeMs)}</span>
                  </button>
                  <button className="pixel-btn justify-center" onClick={() => (silAsk === level.id ? (yarimSil(level.id), setSilAsk(null), beginPlay()) : (ui(), setSilAsk(level.id)))}>
                    <BtnIcon kind={silAsk === level.id ? 'trash' : 'retry'} />
                    {silAsk === level.id ? t('Koşu Silinsin') : t('Baştan Başla')}
                  </button>
                </span>
              ) : (
                <button className="pixel-btn primary cta justify-center py-3 text-lg wide:min-w-[210px]" onClick={beginPlay} autoFocus>
                  {ic(t("▶ Başla"))}
                  {introEskidi && <span className="ml-1 text-[13px] font-semibold opacity-80">{t('Yol Yenilendi, Baştan')}</span>}
                </button>
              )}
              <button className="pixel-btn" onClick={() => (levelBook ? openBook(levelBook.book.id) : setScreen('map'))}>
                <BtnIcon kind={levelBook ? 'book' : 'city'} />
                {levelBook ? t(levelBook.book.name) : t("Şehirler")}
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {screen === 'intro' && introScores && (
        <Overlay dim>
          <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-lg flex-col p-4 sm:p-6 short:max-w-[min(640px,100%)] short:py-3 wide:max-w-[560px]" role="dialog" aria-label={t('{city} Skorları', { city: level.name })}>
            <div className="mb-3 flex items-center justify-between gap-3 short:mb-2">
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-accent-2">{t('Skorlar')}</p>
                <h2 className="truncate font-display text-2xl leading-tight text-cream short:text-xl">{displayName(level)}</h2>
              </div>
              <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={() => setIntroScores(false)}>
                {ic(t('← Geri'))}
              </button>
            </div>
            <CityScores
              level={level}
              me={save.player?.name ?? ''}
              friends={save.friends ?? []}
              onFriend={toggleFriend}
              canRace={cityOpenAt(levelIdx, save.unlocked, save.best)}
              onRace={(name) => startRace(levelIdx, name)}
              onAll={() => (ui(), setIntroScores(false), setBoardTab('city'), setBoardSub({ sub: '' }), setScreen('scores'))}
            />
          </div>
        </Overlay>
      )}

      {screen === 'photo' && <PhotoMode touch={showTouch} canvas={canvasRef.current} renderer={rendererRef.current} level={level} onClose={closePhoto} />}

      {screen === 'pause' && resumeN !== null && (
        <div className={`absolute inset-0 z-20 grid place-items-center bg-ink/30 ${showTouch ? 'pointer-events-none' : 'backdrop-blur-[2px]'}`} role="status" aria-live="assertive">
          <div className="text-center">
            <p key={resumeN} className="count-pop font-display text-[min(32vw,200px)] leading-none text-cream [text-shadow:0_6px_0_#0c142b]">{Math.max(resumeN, 1)}</p>
            {showTouch ? (
              <button className="pixel-btn pointer-events-auto mt-2 text-[14px]" onClick={() => setResumeN(null)}><BtnIcon kind="next" />{t('Molaya Dön')}</button>
            ) : (
              <p className="mt-2 bg-ink/70 px-3 py-1 text-[14px] font-semibold text-cream">{t('Hazır Ol · Esc: Molaya Dön')}</p>
            )}
          </div>
        </div>
      )}

      {screen === 'pause' && resumeN === null && (
        <Overlay dim blur>
          <div className="rise pixel-panel mola overlay-scroll max-h-[calc(100dvh-32px)] w-full max-w-md overflow-x-clip overflow-y-auto px-6 pb-5 short:max-w-[min(820px,100%)] short:pb-3 wide:max-w-[min(900px,100%)] wide:px-8 wide:pb-7">
            <CityBanner level={level} time={plainRun ? save.vakit?.[level.id] ?? 'gunduz' : undefined} reached={hud.reached} eyebrow={save.player ? `${t('Mola')} · ${save.player.name}` : t('Mola')} height={104} short={60} />
            {/* Yatay telefonda kontroller iki sütuna yayılır, ayarlar ayrı sayfaya geçer. */}
            <div className="mola-layout wide:grid wide:grid-cols-2 wide:gap-8">
              {/* dar ekranda (dikey telefon) ayarlar ayrı görünümdür: Mola tek bakışta sığar */}
              <div className={`mola-left min-w-0 flex-col ${pauseSet ? 'hidden wide:flex' : 'flex'}`}>
                <div className="mola-actions contents">
                  {/* koşunun özeti: tek ince şerit (süre öne çıkar) */}
                  <dl className="mola-card mola-stats grid grid-cols-[1.4fr_1fr_1fr] overflow-hidden">
                    {(
                      [
                        [t('Süre'), formatTime(hud.time * 1000)],
                        [t('Düşüş'), String(hud.deaths)],
                        [t('Hatıra'), hud.items.length ? `${hud.items.filter(Boolean).length}/${hud.items.length}` : '—'],
                      ] as const
                    ).map(([k, v], i) => (
                      <div key={k} className="flex flex-col items-center justify-center px-2 py-2 short:py-1">
                        <dt className="mola-eyebrow">{k.toLocaleUpperCase(lang)}</dt>
                        <dd className={`font-display leading-tight tabular-nums ${i === 0 ? 'text-[22px] text-gold' : 'text-[20px] text-cream'}`}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {/* Devam Et'in yanında altın çerçeveli Ana Menü (11 Aralık 2026, kullanıcı: oyundan çıkış yolu zor bulunuyordu); ikisi eşit genişlikte,
                      alttaki eylem ızgarasıyla aynı sütunlarda */}
                  <div className="mt-3 grid grid-cols-2 gap-2.5 short:mt-2 short:gap-2">
                    <button className="mola-resume pixel-btn primary w-full min-w-0 justify-center py-3 text-lg short:py-2" onClick={resume} autoFocus aria-keyshortcuts="Escape">
                      {ic(t("▶ Devam Et"))}
                      <span className="key-cap ml-1" aria-hidden>Esc</span>
                    </button>
                    <button className="pixel-btn min-w-0 justify-center gap-2 px-3.5 py-3 text-lg font-semibold mola-home short:py-2" onClick={() => leaveRun('title')} aria-label={t('Ana Menü')} aria-keyshortcuts="M" title={`${t('Ana Menü')} (M)`}>
                      <MenuIcon kind="home" size={26} />
                      {t('Ana Menü')}
                      <span className="key-cap max-sm:hidden" aria-hidden>M</span>
                    </button>
                  </div>
                  {exitAsk ? (
                    <div className="mola-card mt-3 px-3.5 py-3 short:mt-2 short:py-2" role="alertdialog" aria-label={exitAsk === 'restart' ? t('Baştan Başla') : t('Çıkış Onayı')}>
                      <p className="text-[14px] leading-snug text-cream">{exitAsk === 'restart' ? t('Şehrin başına dönersen bu koşudaki yolun silinir.') : sakli ? t('Koşun son bayrakta seni bekler; dönünce bir düşüş yazılır.') : exitAsk === 'title' ? t('Ana Menü’ye dönersen bu koşu kaybolur.') : exitAsk === 'shop' ? t('Mağaza’ya gidersen bu koşu kaybolur.') : t('Şehirler’e dönersen bu koşu kaybolur.')}{rankedDaily && exitAsk !== 'restart' && <strong className="block text-gold">{t('Günlük Meydan Okuma’da tek hakkın var: çıkarsan bugünkü hakkın biter.')}</strong>}{kumRef.current && exitAsk !== 'restart' && <strong className="block text-gold">{t('Çıkarsan kum saati biter, skor yazılmaz.')}</strong>}</p>
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <button className={`pixel-btn ${sakli && exitAsk !== 'restart' ? 'primary' : 'danger confirm'} min-h-[44px] justify-center text-[14px]`} onClick={() => {
                          if (performance.now() - askAtRef.current < 400) return
                          if (exitAsk === 'restart') {
                            setExitAsk(null)
                            return restartRef.current()
                          }
                          sendDailyQuit()
                          // yurt dışı şehrinden "Şehirler" kendi defterini açar (elle oynanan Kyoto'da Türkiye haritası geliyordu)
                          if (exitAsk === 'map' && levelBook) openBook(levelBook.book.id)
                          else setScreen(exitAsk)
                        }}>
                          {exitAsk === 'restart' ? t('Evet, Baştan') : exitAsk === 'title' ? t('Evet, Ana Menü') : exitAsk === 'shop' ? t('Evet, Mağaza') : t('Evet, Şehirler')}
                        </button>
                        <button className="pixel-btn min-h-[44px] justify-center text-[14px]" onClick={() => setExitAsk(null)} autoFocus>
                          <BtnIcon kind="close" />
                          {t('Vazgeç')} <span className="ml-1 text-[12px] font-normal text-muted [@media(pointer:coarse)]:hidden">Esc</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    // dört eylem tek boy: simge, ad ve kısa açıklama, sağda tuş rozeti (aynı hizada; ad tek satır)
                    <div className="mt-3 grid grid-cols-2 gap-2.5 short:mt-2 short:gap-2">
                      {(
                        [
                          ['flag', t('Checkpoint'), hakli ? t('Bir hak gider') : t('Son bayrak · 1 düşüş'), 'R', t('Checkpoint’e Dön'), pauseRetry],
                          ['restart', t('Baştan Başla'), hakli ? t('Bir hak gider') : t('Şehrin başından'), '⇧R', t('Baştan Başla'), pauseRestart],
                          ['map', t('Şehirler'), t('Şehir listesi'), 'S', t('Şehirler'), () => leaveRun('map')],
                          ['shop', t('Mağaza'), t('{n} parça', { n: wallet }), 'D', t('Mağaza'), () => leaveRun('shop')],
                        ] as const
                      ).map(([icon, label, sub, key, name, act]) => {
                        const off = act === pauseRetry && noCheckpoint
                        return (
                          <button key={name} className="pixel-btn h-[54px] min-w-0 justify-start gap-2 px-2.5 py-1.5 text-left disabled:opacity-45 short:h-11 [@media(max-height:700px)]:h-11" onClick={act} disabled={off} aria-label={name} aria-keyshortcuts={key === '⇧R' ? 'Shift+R' : key} title={off ? t('Bu kuralda checkpoint yok') : `${name} (${key === '⇧R' ? 'Shift + R' : key})`}>
                            <MenuIcon kind={icon} />
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14px] font-semibold leading-tight text-cream">{label}</span>
                              <span className={`block truncate text-[12px] font-normal leading-tight text-muted ${icon === 'flag' ? '' : 'short:hidden [@media(max-height:700px)]:hidden'}`}>{sub}</span>
                            </span>
                            <span className="key-cap shrink-0" aria-hidden>{key}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
                <div className="mola-details contents">
                  {modeCard}
                  {plainRun && cityCard}
                  {plainRun && (
                    <div className="mola-card mt-3 px-3.5 py-2.5 short:mt-2 short:py-2">
                      <SectionTitle title={t('Yolcu')} className="mb-2 short:hidden [@media(max-height:700px)]:hidden" />
                      <HeroPicker
                        size="sm"
                        faces
                        best={save.best}
                        value={hero.id}
                        scarfOf={scarfOfHero}
                        kitOf={(id) => kitOf(save, id)}
                        onChange={(id) => {
                          ui()
                          // yola çıkılmadıysa hemen değişir; çıkıldıysa onay: şehrin başına dönülür
                          if (hud.time < 0.05) patch({ character: id })
                          else setPauseHero(id)
                        }}
                      />
                      {pauseHero && (
                        <div className="mt-2.5 border-t border-line/60 pt-2.5">
                          <p className="text-[13px] leading-snug text-cream/85">{t('{name} ile devam etmek için şehrin başına dönülür; süre ve düşüş sıfırlanır.', { name: CHARACTERS[pauseHero].name })}</p>
                          <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
                            <button
                              className="pixel-btn danger justify-center py-2 text-[14px]"
                              onClick={() => {
                                const id = pauseHero
                                setPauseHero(null)
                                patch({ character: id })
                                loadLevel(levelIdx, 'play')
                              }}
                            >
                              <BtnIcon kind="retry" />
                              {t('Değiştir ve Baştan Başla')}
                            </button>
                            <button className="pixel-btn px-3 py-2 text-[14px]" onClick={() => setPauseHero(null)}>
                              <BtnIcon kind="close" />
                              {t('Vazgeç')}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {/* sütunun son öbeği dibe yaslanır: iki sütun aynı hizada biter */}
                  <div className="mola-quick mt-3 flex gap-2 side:mt-auto side:pt-3 short:mt-2 short:pt-2">
                    <button className="pixel-btn min-h-[44px] min-w-0 flex-1 justify-center gap-2 px-2 py-2 text-[13px]" onClick={openPhoto} aria-keyshortcuts="F">
                      <span className="leading-tight">{ic(t('◉ Fotoğraf Kipi'))}</span>
                      <span className="key-cap" aria-hidden>F</span>
                    </button>
                    {plainRun && (
                      <button className="pixel-btn min-h-[44px] min-w-0 flex-1 justify-center gap-2 px-2 py-2 text-[13px]" aria-pressed={save.ghost} onClick={toggleGhost} aria-keyshortcuts="G">
                        <span className="leading-tight">{save.ghost ? t('◌ Hayalet: Açık') : t('◌ Hayalet: Kapalı')}</span>
                        <span className="key-cap" aria-hidden>G</span>
                      </button>
                    )}
                    <button className="pixel-btn min-h-[44px] min-w-0 flex-1 justify-center px-2 py-2 text-[13px] wide:hidden" onClick={() => setPauseSet(true)}>
                      {ic(t('⚙ Ayarlar'))}
                    </button>
                  </div>
                </div>
              </div>
              <div className={`mola-settings min-w-0 flex-col wide:flex ${pauseSet ? 'flex' : 'hidden'}`}>
                {/* dar ekranda tek geri düğmesi: tuş atamadayken Ayarlar'a, değilken Mola'ya döner */}
                {!pauseKeys && (
                  <button className="pixel-btn back-btn mb-3 w-full justify-center py-2 text-[13px] wide:hidden" onClick={() => setPauseSet(false)}>
                    {ic(t('← Mola'))}
                  </button>
                )}
                <SectionTitle title={t('Ayarlar')} className="short:hidden" />
                {settingsPause}
              </div>
            </div>
          </div>
        </Overlay>
      )}

      {screen === 'complete' && result && (
        <LevelComplete
          levelIdx={levelIdx}
          result={result}
          save={save}
          heroName={hero.short}
          heroId={hero.id}
          onPlayer={(p) => patch({ player: p, skippedName: !p })}
          // ilk defterin son şehri ilk kez bitince sıradaki şehir yerine final sahnesi ("Defteri Kapat")
          nextIdx={levelBook ? nextInBook(level.id) : levelIdx === FIRST_BOOK - 1 && !save.sawEnding ? null : levelIdx + 1 < LEVELS.length ? levelIdx + 1 : nextUnplayed(save, levelIdx)}
          // yurt dışı defterinin bütün şehirleri ilk kez bitince sıradaki şehir yerine defter sonu ("Defteri Kapat")
          endLabel={levelBook && !bookEndingDue(levelBook.book, save) ? `▶ ${t(levelBook.book.name)}` : undefined}
          onNext={() => {
            // yurt dışı defteri: defterin sıradaki şehri, yoksa defter sonu (bir kez) ya da defterin sayfası
            if (levelBook) {
              const n = nextInBook(level.id)
              if (n !== null) return loadLevel(n)
              if (bookEndingDue(levelBook.book, save)) return (setBookId(levelBook.book.id), setScreen('bookEnd'))
              return openBook(levelBook.book.id)
            }
            // sondaki şehirden sonra: oynanmamış bir şehir varsa ona, yoksa defterin sonuna
            const n = levelIdx + 1 < LEVELS.length ? levelIdx + 1 : nextUnplayed(save, levelIdx)
            // ilk defterin son şehri (Bayburt) ilk kez bitince final sahnesi; ikinci defter onun ardından açılır
            if (n === null || (levelIdx === FIRST_BOOK - 1 && !save.sawEnding)) setScreen('end')
            else loadLevel(n)
          }}
          onRetry={() => loadLevel(levelIdx, 'play')}
          onMap={() => (levelBook ? openBook(levelBook.book.id) : setScreen('map'))}
        />
      )}

      {/* Bölüm Düzenleyici ve Topluluk Haritaları oyunun içinde (InGameNav): başka sayfaya gidilmez */}
      {(screen === 'editor' || screen === 'community') && (
        <InGameNavContext.Provider value={inGameNav}>
          {screen === 'editor' ? (
            <div className="fixed inset-0 z-[60] bg-ink">
              <Editor key={`${editStart.code ?? ''}|${editStart.yayin ?? ''}`} />
            </div>
          ) : (
            <Overlay>
              <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-5xl flex-col p-4 sm:p-6 short:py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{t('Topluluk Haritaları')}</h2>
                    <p className="mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden">{t('Yolcuların düzenleyicide çizip yayınladığı haritalar: seç, oyna, beğen.')}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button className="pixel-btn max-sm:hidden" onClick={() => openEditor()}>
                      {ic(t('✎ Harita Çiz'))}
                    </button>
                    <button data-back className="pixel-btn back-btn whitespace-nowrap" onClick={() => setScreen('modes')}>
                      {ic(t('← Geri'))}
                    </button>
                  </div>
                </div>
                <div className="overlay-scroll mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
                  <MapGallery />
                </div>
              </div>
            </Overlay>
          )}
        </InGameNavContext.Provider>
      )}

      {screen === 'about' && (
        <Overlay dim>
          <About hero={heroId} heroName={hero.short} best={save.best} onClose={() => setScreen('title')} />
        </Overlay>
      )}

      {screen === 'scores' && (
        <Overlay>
          <div className="sb-panel rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-2xl flex-col p-5 sm:p-7 short:max-w-[min(760px,100%)] short:py-3 wide:max-w-[min(900px,100%)]">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{t('Skor Tablosu')}</h2>
              </div>
              <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={() => setScreen(scoresFrom.current)}>
                {ic(t("← Geri"))}
              </button>
            </div>
            <ScoreBoard me={save.player?.name ?? ''} startCity={levelIdx} startTab={boardTab} startSub={boardSub.sub} startRule={boardSub.rule} bossCount={bossCount} onMini={startDailyMini} onBoss={startDailyBoss} onDaily={dailyUsed ? undefined : startDaily} canRace={(i) => cityOpenAt(i, save.unlocked, save.best)} onRace={startRace} friends={save.friends ?? []} onFriend={toggleFriend} />
          </div>
        </Overlay>
      )}

      {screen === 'controls' && (
        <Overlay>
          <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-lg flex-col p-5 sm:p-6 short:max-w-[min(860px,100%)] short:py-3 wide:max-w-[min(1240px,100%)] wide:py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{t('Ayarlar')}</h2>
                <p className="mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden wide:[@media(max-height:800px)]:hidden">{t('Değişiklikler hemen uygulanır ve kaydedilir.')}</p>
              </div>
              <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={() => setScreen('title')}>
                {ic(t('← Geri'))}
              </button>
            </div>
            {/* 900-1279 px'te üç sekme, her biri ekrana oturur (geniş ekranda üç sütun hepsini gösterir; dar ekranda tek liste) */}
            <div className="seg mt-3 hidden max-w-md grid-cols-3 wide:grid xl:wide:hidden" role="tablist" aria-label={t('Ayarlar')}>
              {([['ayar', t('Oyun')], ['kolay', t('Kolaylıklar')], ['tus', t('Kontroller')]] as const).map(([k, label]) => (
                <button key={k} role="tab" aria-selected={setTab === k} onClick={() => setSetTab(k)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="set-screen overlay-scroll -mx-1 mt-3 min-h-0 flex-1 overflow-y-auto px-1">
              {/* dar ekran: bölümler alt alta (yatay telefonda iki sütun) */}
              <div className="grid gap-4 wide:hidden short:grid-cols-2 short:gap-x-4 short:gap-y-3">
                {setSound}
                {setGame}
                {setAssist}
                {setScreenSec}
                {setHelp}
                {setKeys}
                {setPads}
              </div>
              {/* geniş ekran: üç sütun; ara boyda sekmeye göre iki sütun */}
              <div className="set-fill hidden gap-5 wide:grid wide:grid-cols-2 xl:wide:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)_minmax(0,1.05fr)]">
                {/* 1280 px+: 1. sütun Ses, Oynanış, Ekran; 2. sütun Kolaylıklar, Dil ve Yardım. Ara boyda Oyun sekmesi Ses + Oynanış |
                    Ekran + Dil, Kolaylıklar sekmesi tek başına */}
                <div className={`flex min-w-0 flex-col gap-3 ${setTab === 'ayar' ? '' : 'hidden xl:flex'}`}>
                  {setSound}
                  {setGame}
                  <div className="set-wrap hidden xl:flex" style={{ flexGrow: 4 }}>{setScreenSec}</div>
                </div>
                <div className={`flex min-w-0 flex-col gap-3 ${setTab === 'ayar' ? 'xl:hidden' : 'hidden'}`}>
                  {setScreenSec}
                  {setHelp}
                </div>
                <div className={`min-w-0 flex-col gap-3 ${setTab === 'kolay' ? 'col-span-2 flex xl:col-span-1' : 'hidden xl:flex'}`}>
                  {setAssist}
                  <div className="set-wrap hidden xl:flex" style={{ flexGrow: 3 }}>{setHelp}</div>
                </div>
                <div className={`min-w-0 flex-col gap-3 ${setTab === 'tus' ? 'col-span-2 grid grid-cols-2 content-start gap-x-5 xl:col-span-1 xl:flex' : 'hidden xl:flex'}`}>
                  {setKeys}
                  <div className="set-pads-wrap set-wrap col-span-2 flex" style={{ flexGrow: 2 }}>{setPads}</div>
                </div>
              </div>
            </div>
          </div>
        </Overlay>
      )}

      {placing && <TouchPlace big={save.controlSize === 'buyuk'} onClose={() => setPlacing(false)} />}
      {newHero && (
        <NewHero
          id={newHero}
          onPick={() => (ui(), persist((s) => ({ ...s, character: newHero, heroSeen: { ...s.heroSeen, [newHero]: true } })))}
          onClose={() => persist((s) => ({ ...s, heroSeen: { ...s.heroSeen, [newHero]: true } }))}
        />
      )}
      {screen === 'notebook' && <Notebook save={save} today={today} hero={heroId} sound={soundRef.current} onClose={() => setScreen('title')} onModes={() => setScreen('modes')} onMusicOn={() => patch({ music: true })} onPins={(pins) => patch({ pins })} onCity={(i) => (ui(), loadLevel(i))} />}

      {screen === 'modes' && (
        <ModesHub
          daily={daily}
          mark={save.meydan}
          today={today}
          bossesBeaten={bossCount}
          rushNeeds={RUSH_NEEDS}
          rushBest={save.rush}
          towerBest={save.kule ?? null}
          onTower={startTower}
          onEditor={() => openEditor()}
          onCommunity={() => (ui(), setScreen('community'))}
          onDaily={startDaily}
          onPlus={() => (ui(), setScreen('dailyPlus'))}
          plusDone={PLUS_MODES.filter((m) => save.trio?.day === today && save.trio[m] !== undefined).length}
          onDailyBoard={() => (ui(), setBoardTab('gunluk'), setBoardSub({ sub: '' }), setScreen('scores'))}
          trio={save.trio ?? null}
          onMini={startDailyMini}
          onBoss={startDailyBoss}
          onBoard={(tab, sub = '', rule) => (ui(), setBoardTab(tab), setBoardSub({ sub, rule }), setScreen('scores'))}
          onDuel={() => (ui(), setScreen('duelSetup'))}
          onCoop={() => (ui(), setScreen('coopSetup'))}
          onRush={startRush}
          rushPlus={save.rushPlus ?? {}}
          kupa={{ open: REGIONS.filter((r) => regionLegs(r.id, (id) => !!save.best[id]).length > 0).length, tally: kupaTally(save.kupa) }}
          onKupa={() => (ui(), setScreen('kupa'))}
          onRules={() => (ui(), setScreen('ruleSetup'))}
          onRage={() => (ui(), (rageStartRef.current = undefined), setScreen('rageSetup'))}
          onChase={() => (ui(), (rageStartRef.current = 'kovala'), setScreen('rageSetup'))}
          chaseCities={LEVELS.filter((l) => save.best[l.id] && ruleFits('kovala', l)).length}
          touch={coarse}
          onRageCourses={() => (ui(), setScreen('rageCourses'))}
          rageCoursesDone={RAGE_COURSES.filter((c) => save.challenges?.[c.id]).length}
          ruleCount={Object.keys(save.rules ?? {}).filter((k) => !RAGE_RULES.includes(k.split(':')[1] as RageRule)).length}
          dailyUsed={dailyUsed}
          tried={Object.keys(save.rules ?? {}).map((k) => k.split(':')[1])}
          rulesOpen={Object.keys(save.best).length > 0}
          coursesDone={MENU_COURSES.filter((c) => save.challenges?.[c.id]).length}
          onChallenges={() => (ui(), setScreen('challenges'))}
          onTournament={() => (ui(), setScreen('tournament'))}
          onEvent={() => (ui(), (returnFromEvent.current = 'modes'), setScreen('etkinlik'))}
          eventDone={eventNow.cities.filter((c) => save.etkinlik?.week === eventNow.week && save.etkinlik.best[c] !== undefined).length}
          onKum={() => (ui(), setScreen('kumsaati'))}
          kum={save.kumsaati}
          onTasks={() => (ui(), setScreen('gorevler'))}
          tasks={taskSummary}
          onCalm={() => (ui(), setScreen('calmSetup'))}
          onStory={() => (ui(), setScreen('storySetup'))}
          storyMet={Object.values(save.story ?? {}).filter((m) => (m & MET_BIT) !== 0).length}
          tourOpen={LEVELS.slice(0, FIRST_BOOK).every((l) => save.best[l.id])}
          onTour={startTour}
          tourBest={save.tur ?? null}
          citiesDone={Object.keys(save.best).length}
          tournament={save.turnuva ?? null}
          challengeDone={[...CHALLENGES, ...MASTER_COURSES].filter((c) => save.challenges?.[c.id]).length}
          onCark={() => (ui(), setScreen('cark'))}
          cark={{ left: carkLeft(save.cark, today), streak: save.cark?.streak ?? 0 }}
          onQuiz={() => (ui(), setScreen('quiz'))}
          quiz={{ open: quizPool.length >= QUIZ_MIN, cities: quizPool.length, need: QUIZ_MIN, best: save.quiz?.best ?? null }}
          onBack={() => setScreen('title')}
        />
      )}
      {screen === 'cark' && <WheelScreen mark={save.cark} today={today} cities={carkCities(LEVELS, (id) => !!save.best[id])} rules={save.rules} onSpin={(sp) => persist((s) => ({ ...s, cark: spinMark(s.cark, today, sp) }))} onStart={startCark} onBack={() => setScreen('modes')} />}
      {screen === 'quiz' && (
        <QuizScreen
          mark={save.quiz}
          pool={quizPool}
          onFinish={(points, correct, size) => {
            const r = markQuiz(saveRef.current?.quiz ?? save.quiz, points, correct, size)
            persist((s) => ({ ...s, quiz: markQuiz(s.quiz, points, correct, size).mark }))
            return { best: r.best, prize: r.prize }
          }}
          onBack={() => setScreen('modes')}
        />
      )}
      {/* yurt dışı defterinin haritalı ekranı (Avrupa, Amerika, Asya: her biri kendi haritası, rengi ve halkasıyla) */}
      {screen === 'book' && (
        <BookMapScreen
          book={bookById(bookId)}
          save={save}
          onPlay={(idx) => (ui(), loadLevel(idx))}
          onBack={() => backFrom('title')}
          // defter bitince ya da sonu görülünce başlıkta "Defter Sonu" (kartpostal) düğmesi: sahneyi yeniden açar
          onEnding={bookEndingOpen(bookById(bookId), save) ? () => (ui(), setScreen('bookEnd')) : undefined}
        />
      )}
      {screen === 'challenges' && <ChallengeList last={challengeResult?.id} best={save.challenges ?? {}} finished={new Set(Object.keys(save.best))} player={save.player?.name ?? ''} onStart={startChallenge} onBack={() => backFrom('modes')} />}
      {screen === 'rageCourses' && <ChallengeList rage best={save.challenges ?? {}} finished={new Set(Object.keys(save.best))} player={save.player?.name ?? ''} onStart={startChallenge} onBack={() => setScreen('modes')} />}
      {screen === 'calmSetup' && <CalmSetup startLevel={levelIdx} open={save.unlocked} onStart={startCalm} onBack={() => setScreen('modes')} />}
      {screen === 'storySetup' && <StorySetup startLevel={levelIdx} open={save.unlocked} story={save.story} onStart={startStory} onBack={() => setScreen('modes')} />}
      {/* biten görevler: kendi listesi olmayan bitiş ekranlarında kısa bir şerit; yatay telefonda üstte, alttaki düğmeleri örtmez (bölüm sonu "earned" listesinde gösterir) */}
      {taskNote && screen !== 'play' && screen !== 'complete' && (
        <div key={taskNote.at} className="rise pointer-events-none fixed inset-x-0 bottom-[calc(var(--safe-bottom,0px)+12px)] z-50 flex justify-center px-4 short:bottom-auto short:top-[calc(var(--safe-top)+6px)]" role="status">
          <ul className="game-note max-w-[min(92vw,520px)] px-3.5 py-2 text-[14px] font-semibold leading-snug text-cream">
            {taskNote.done.map((d, i) => (
              <li key={i} className="flex items-baseline gap-1.5">
                <span className="text-gold">★</span>
                <span>
                  {t(d.text, { n: d.n })}
                  {d.coins ? <span className="text-muted"> · {t('+{c} parça', { c: d.coins })}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {screen === 'dailyPlus' && <PlusHub mark={save.trio} player={save.player?.name ?? ''} onStart={startPlus} onBack={() => setScreen('modes')} />}
      {screen === 'plusEnd' && plusResult && (
        <PlusEnd
          result={plusResult}
          player={save.player?.name ?? ''}
          status={skor.status}
          rank={skorSira}
          hata={skorHata}
          onRetry={() => startPlus(plusResult.mode)}
          onHub={() => setScreen('dailyPlus')}
          onNext={nextPlus(plusResult.mode) ? () => startPlus(nextPlus(plusResult.mode)!) : undefined}
          nextName={nextPlus(plusResult.mode) ? t(PLUS_NAME[nextPlus(plusResult.mode)!]) : undefined}
          onModes={() => setScreen('modes')}
          onLogin={() => ((returnRef.current = 'plusEnd'), setScreen('name'))}
        />
      )}
      {screen === 'etkinlik' && <EventHub mark={save.etkinlik} player={save.player?.name ?? ''} friends={save.friends ?? []} onStart={startEvent} onBack={() => setScreen(returnFromEvent.current)} />}
      {screen === 'gorevler' && (
        <QuestsHub
          gorev={save.gorev}
          odul={save.odul}
          eventDone={eventNow.cities.filter((c) => save.etkinlik?.week === eventNow.week && save.etkinlik.best[c] !== undefined).length}
          unlocked={save.unlocked}
          best={save.best}
          onTask={openTask}
          onEvent={() => (ui(), (returnFromEvent.current = 'gorevler'), setScreen('etkinlik'))}
          onWeekCity={startWeekCity}
          onBoard={(sub) => (ui(), setBoardTab('gunluk'), setBoardSub({ sub }), setScreen('scores'))}
          onBack={() => setScreen('modes')}
        />
      )}
      {screen === 'tournament' && <TournamentHub mark={save.turnuva} player={save.player?.name ?? ''} friends={save.friends ?? []} onStart={(c) => startChallenge(c, tournamentWeek(today))} onStartCity={startTournamentCity} onBack={() => setScreen('modes')} />}
      {screen === 'tournamentEnd' && tourResult && (
        <TournamentEnd
          result={tourResult}
          mark={save.turnuva}
          player={save.player?.name ?? ''}
          status={skor.status}
          rank={skorSira}
          hata={skorHata}
          weekRank={skor.data.week}
          onRetry={() => startTournamentCity(tourResult.city, Math.max(0, tournamentIds(tourResult.week).indexOf(tourResult.city)))}
          onHub={() => setScreen('tournament')}
          onLogin={() => ((returnRef.current = 'tournamentEnd'), setScreen('name'))}
        />
      )}
      {screen === 'invite' && invite && (
        <Overlay dim>
          <div className="rise pixel-panel w-full max-w-md p-6 text-center">
            <p className="text-[14px] font-semibold text-accent-2">{t('Yarış Daveti')}</p>
            <h2 className="mt-2 font-display text-3xl text-cream">{t('{name} Seni Yarışa Çağırıyor', { name: invite.name })}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-cream/85">{t('{city} şehrinde onun en iyi koşusunun hayaletiyle yan yana koşacaksın. Geçebilir misin?', { city: displayName(ALL_LEVELS[invite.idx]) })}</p>
            {invite.msg && <p className="mt-2 text-[13px] text-accent-2">{invite.msg}</p>}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                className="pixel-btn primary justify-center"
                autoFocus
                onClick={async () => {
                  const err = await startRace(invite.idx, invite.name)
                  if (err) setInvite({ ...invite, msg: err })
                  else history.replaceState(null, '', location.pathname)
                }}
              >
                {ic(t('◌ Yarış'))}
              </button>
              <button className="pixel-btn justify-center" onClick={() => (history.replaceState(null, '', location.pathname), setScreen('title'))}>
                <BtnIcon kind="home" />
                {t('Ana Menü')}
              </button>
            </div>
          </div>
        </Overlay>
      )}
      {screen === 'kumsaati' && <HourglassSetup mark={save.kumsaati} relaxed={!!save.relaxed} player={save.player?.name ?? ''} friends={save.friends ?? []} onStart={startKumRun} onBack={() => backFrom('modes')} />}
      {screen === 'kupa' && <CupSetup marks={save.kupa ?? {}} finished={(id) => !!save.best[id]} relaxed={!!save.relaxed} onStart={startKupa} onBack={() => setScreen('modes')} />}
      {screen === 'kupaEnd' && kupaResult && <CupEnd result={kupaResult} record={save.kupa?.[kupaResult.region]} onRetry={() => startKupa(kupaResult.region)} onSetup={() => setScreen('kupa')} onModes={() => setScreen('modes')} />}
      {screen === 'kumEnd' && kumResult && (
        <HourglassEnd result={kumResult} record={save.kumsaati} status={skor.status} rank={skorSira} hata={skorHata} loggedIn={!!save.player} onRetry={startKumRun} onSetup={() => setScreen('kumsaati')} onModes={() => setScreen('modes')} onLogin={() => ((returnRef.current = 'kumEnd'), setScreen('name'))} />
      )}
      {screen === 'challengeEnd' && challengeResult && (
        <ChallengeEnd
          result={challengeResult}
          player={save.player?.name ?? ''}
          status={skor.status}
          rank={skorSira}
          hata={skorHata}
          weekRank={skor.data.week}
          onRetry={() => {
            startChallenge(ALL_CHALLENGES.find((c) => c.id === challengeResult.id)!, challengeResult.week ?? null, challengeResult.daily ?? null)
          }}
          onList={() => setScreen(challengeResult.daily ? 'modes' : challengeResult.week ? 'tournament' : RAGE_COURSES.some((c) => c.id === challengeResult.id) ? 'rageCourses' : 'challenges')}
          onLogin={() => ((returnRef.current = 'challengeEnd'), setScreen('name'))}
          next={challengeNext}
          onNext={challengeNext ? () => startChallenge(challengeNext) : undefined}
        />
      )}

      {screen === 'ruleSetup' && <RuleSetup startLevel={levelIdx} finished={LEVELS.map((l, i) => (save.best[l.id] ? i : -1)).filter((i) => i >= 0)} records={save.rules ?? {}} onStart={startRule} onBack={() => backFrom('modes')} />}
      {screen === 'rageSetup' && <RuleSetup rage startLevel={levelIdx} startRule={rageStartRef.current} finished={LEVELS.map((l, i) => (save.best[l.id] ? i : -1)).filter((i) => i >= 0)} records={save.rules ?? {}} onStart={startRule} onBack={() => setScreen('modes')} />}

      {screen === 'dailyEnd' && dailyResult && (
        <DailyEnd result={dailyResult} player={save.player?.name ?? ''} status={skor.status} rank={skorSira} hata={skorHata} onRetry={dailyResult.cark ? () => setScreen('cark') : dailyResult.event ? () => startEvent(dailyResult.run.levelId) : dailyResult.free ? () => startRule(LEVELS.findIndex((l) => l.id === dailyResult.run.levelId), dailyResult.run.rule) : undefined} retryLabel={dailyResult.cark ? t('↻ Çarka Dön') : undefined} onModes={() => setScreen(dailyResult.event ? 'etkinlik' : 'modes')} onLogin={() => ((returnRef.current = 'dailyEnd'), setScreen('name'))} />
      )}

      {screen === 'duelSetup' && (
        <DuelSetup
          initial={duel?.setup ?? { level: Math.min(levelIdx, save.unlocked), names: [save.player?.name ?? hero.short, lang === 'en' ? 'Guest' : 'Misafir'], heroes: [hero.id, hero.id === 'uktun' ? 'memo' : 'uktun'], bestOf: 1, style: coarse ? 'sirayla' : 'yanyana' }}
          unlocked={save.unlocked}
          finished={new Set(Object.keys(save.best))}
          canSide={!coarse}
          onStart={duelStart}
          onBack={() => setScreen('modes')}
        />
      )}

      {screen === 'duelTurn' && duel && <DuelTurn setup={duel.setup} rounds={duel.rounds} round={duel.round} turn={duel.turn} onGo={duelGo} onQuit={() => setScreen('modes')} />}

      {screen === 'race' && duel && (
        <Race
          graphics={save.graphics}
          key={duel.round}
          level={duelLevel(duel.setup)}
          names={duel.setup.names}
          heroes={duel.setup.heroes}
          looks={looks}
          roundLabel={duel.setup.bestOf === 1 ? t('Tek Tur') : t('{n}. TUR', { n: duel.round + 1 })}
          oneLife={!!duelTerms(duel.setup).oneLife}
          sound={soundRef.current}
          keys={duoKeys}
          onKeys={(k) => patch({ duoKeys: k })}
          onDone={raceDone}
          onQuit={() => setScreen('modes')}
        />
      )}

      {screen === 'coopSetup' && (
        <CoopSetup
          keys={duoKeys}
          unlocked={save.unlocked}
          finished={new Set(Object.keys(save.best))}
          initial={coop?.plan ?? null}
          best={save.coop ?? {}}
          hero={hero.id}
          canPlay={!coarse || (typeof navigator !== 'undefined' && !!navigator.getGamepads && [...navigator.getGamepads()].filter(Boolean).length >= 2)}
          onStart={(plan) => {
            soundRef.current?.unlock()
            ui()
            setCoop((c) => ({ plan, result: null, key: (c?.key ?? 0) + 1, newBest: false }))
            setScreen('coop')
          }}
          onBack={() => setScreen('modes')}
        />
      )}
      {screen === 'coop' && coop && (
        <Coop
          graphics={save.graphics}
          key={coop.key}
          plan={coop.plan}
          looks={looks}
          keys={duoKeys}
          onKeys={(k) => patch({ duoKeys: k })}
          sound={soundRef.current}
          onDone={(r) => {
            // ikilinin rekoru: yalnız bitirilen koşu yazılır (canlar ya da süre biterse yazılmaz); şehir rekoruna karışmaz
            const key = coopKey(coop.plan)
            const old = saveRef.current?.coop?.[key]
            const better = !r.failed && (old === undefined || r.timeMs < old)
            if (better) persist((s) => ({ ...s, coop: { ...(s.coop ?? {}), [key]: r.timeMs } }))
            setCoop((c) => (c ? { ...c, result: r, best: old, newBest: better && old !== undefined } : c))
            setScreen('coopEnd')
          }}
          onQuit={() => setScreen('modes')}
        />
      )}
      {screen === 'coopEnd' && coop?.result && (
        <CoopEnd
          plan={coop.plan}
          result={coop.result}
          best={coop.best}
          newBest={coop.newBest}
          onAgain={() => {
            setCoop((c) => (c ? { ...c, result: null, key: c.key + 1, newBest: false } : c))
            setScreen('coop')
          }}
          onSetup={() => setScreen('coopSetup')}
          onMenu={() => setScreen('modes')}
        />
      )}

      {screen === 'duelEnd' && duel && <DuelEnd setup={duel.setup} rounds={duel.rounds} onRematch={() => duelStart(duel.setup)} onSetup={() => setScreen('duelSetup')} onMenu={() => setScreen('modes')} />}

      {screen === 'rushEnd' && rushResult && (
        <Overlay dim>
          <div className="rise pixel-panel w-full max-w-md p-6 text-center">
            <p className="text-[14px] font-semibold text-accent-2">{rushResult.daily ? (rushResult.best ? t('★ Bugünün En İyisi') : t('Günün Boss’u')) : rushResult.best ? t('Yeni Rekor') : rushResult.kind === 'kule' ? (rushResult.top ? t('Kulenin Tepesi!') : t('Boss Kulesi')) : rushResult.variant === 'kabus' ? t('Kâbus Boss Rush') : rushResult.variant === 'cifte' ? t('Çifte Boss Rush') : rushResult.kind === 'boss' ? t('Boss Rush') : t('Tam Tur')}</p>
            <h2 className="mt-2 font-display text-6xl tabular-nums text-cream">{rushResult.kind === 'kule' ? (rushResult.bosses > 0 ? t('{n}. Kat', { n: rushResult.bosses }) : t('Zemin Kat')) : formatTime(rushResult.timeMs)}</h2>
            <p className="mt-2 text-[13px] text-muted">{rushResult.kind === 'kule' ? t('{time} · {deaths} düşüş', { time: formatTime(rushResult.timeMs), deaths: rushResult.deaths }) : rushResult.kind === 'boss' ? t('{n} boss · {deaths} düşüş', { n: rushResult.bosses, deaths: rushResult.deaths }) : t('{n} şehir · {deaths} düşüş', { n: rushResult.bosses, deaths: rushResult.deaths })}</p>
            {rushResult.relaxed && <p className="mt-2 text-[13px] text-muted">{t("Rahat Mod’da koştun: rekor yazılmadı.")}</p>}
            {!rushResult.best && !rushResult.relaxed && rushResult.variant && save.rushPlus?.[rushResult.variant] && <p className="mt-2 text-[13px] text-muted">{t('Rekor: {time} · {n} boss', { time: formatTime(save.rushPlus[rushResult.variant].timeMs), n: save.rushPlus[rushResult.variant].bosses })}</p>}
            {!rushResult.best && !rushResult.relaxed && rushResult.kind === 'boss' && !rushResult.variant && save.rush && <p className="mt-2 text-[13px] text-muted">{t('Rekor: {time} · {n} boss', { time: formatTime(save.rush.timeMs), n: save.rush.bosses })}</p>}
            {!rushResult.best && !rushResult.relaxed && rushResult.kind === 'tur' && save.tur && <p className="mt-2 text-[13px] text-muted">{t('Rekorun: {time}', { time: formatTime(save.tur.timeMs) })}</p>}
            {!rushResult.best && !rushResult.relaxed && rushResult.kind === 'kule' && save.kule && <p className="mt-2 text-[13px] text-muted">{t('Rekor: {n}. kat · {time}', { n: save.kule.floors, time: formatTime(save.kule.timeMs) })}</p>}
            {skorHata ? (
              <p className="mt-2 text-[13px]">{skorHata}</p>
            ) : skorSira ? (
              <p className="mt-2 text-[13px] text-teal">{t(rushResult.daily ? 'Bugünün boss sıralamasında {rank}. sıradasın ({total} yolcu).' : rushResult.kind === 'boss' ? 'Boss Rush tablosunda {rank}. sıradasın ({total} yolcu).' : 'Speedrun tablosunda {rank}. sıradasın ({total} yolcu).', { rank: skorSira, total: skor.data.total ?? skorSira })}</p>
            ) : null}
            {!rushResult.relaxed && rushResult.kind !== 'kule' && !save.player && (
              <p className="mt-2 text-[13px]">
                <button className="text-gold underline underline-offset-4" onClick={() => ((returnRef.current = 'rushEnd'), setScreen('name'))}>
                  {t('Sıralamaya girmek için giriş yap')}
                </button>
              </p>
            )}
            {!rushResult.relaxed && rushResult.kind !== 'kule' && (
              <div className="overlay-scroll mt-3 max-h-[min(200px,26dvh)] overflow-y-auto pr-1 text-left short:hidden">
                <Board
                  kind={rushResult.kind === 'tur' ? 'tur' : rushResult.daily ? 'gunluk-b' : 'bossrush'}
                  day={rushResult.daily ?? ''}
                  extra={rushResult.kind === 'boss' && !rushResult.daily ? { variant: rushResult.variant ?? 'duz', n: String(rushResult.bosses) } : undefined}
                  me={save.player?.name ?? ''}
                  refresh={skor.status === 'sent' ? 1 : 0}
                  compact
                />
              </div>
            )}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button className="pixel-btn primary justify-center" onClick={rushResult.daily ? startDailyBoss : rushResult.kind === 'kule' ? startTower : rushResult.kind === 'boss' ? () => startRush(rushResult.variant) : startTour} autoFocus>
                {ic(t("↺ Yeniden Oyna"))}
              </button>
              <button className="pixel-btn justify-center" onClick={() => setScreen('modes')}>
                <BtnIcon kind="grid" />
                {t('Modlar')}
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {screen === 'end' && (
        <Ending
          hero={hero.id}
          heroShort={hero.short}
          scarf={heroScarf}
          accessory={heroAcc}
          totalFound={totalFound}
          totalMs={Object.values(save.best).reduce((a, b) => a + (b.stale ? 0 : b.timeMs), 0)}
          notebookLeft={notebookLeft}
          onCities={() => setScreen('map')}
          onScores={() => setScreen('scores')}
          onTour={() => setScreen('modes')}
          onSecondBook={() => loadLevel(FIRST_BOOK)}
        />
      )}
      {screen === 'bookEnd' && (
        <BookEnding
          book={bookById(bookId)}
          save={save}
          hero={hero.id}
          heroShort={hero.short}
          scarf={heroScarf}
          accessory={heroAcc}
          onSeen={bookEndSeen}
          onBook={() => openBook(bookId)}
          onCities={() => setScreen('map')}
          onTitle={() => setScreen('title')}
        />
      )}
      {screen === 'shop' && (
        <Shop
          hero={hero.id}
          onHero={(id) => (ui(), patch({ character: id }))}
          best={save.best}
          scarfIds={byHero((h) => scarfIdOf(save, h))}
          charms={charmCount}
          onScarf={(who, id) => (ui(), persist((s) => ({ ...s, scarfs: { ...s.scarfs, [who]: id } })))}
          owned={save.owned ?? {}}
          seals={ustaCount}
          kits={byHero((h) => kitOf(save, h))}
          earnedTotal={earned(sum.found, sum.bosses, ustaCount) + modeCoins + rewardCoins(save.odul)}
          parts={{ found: sum.found, bosses: sum.bosses, seals: ustaCount }}
          deals={byHero((h) => vitrinFor(today, h))}
          refunds={byHero((h) => dealRefund(save.odul, h))}
          rewardScarves={rewardScarves(save.odul)}
          today={today}
          onBuyDeal={buyDeal}
          onBuy={buyAccessory}
          onBuyLook={buyLook}
          onBuyBundle={buyBundle}
          outfits={save.outfits}
          onSaveOutfit={saveOutfit}
          onWear={wearKit}
          onBack={() => setScreen(shopBackRef.current)}
          onTasks={() => (ui(), setScreen('gorevler'))}
          onDance={(on) => soundRef.current?.setDance(on)}
        />
      )}
      {screen === 'custom' && custom && (
        <Overlay dim>
          <div className="rise pixel-panel w-full max-w-md p-6 text-center">
            <p className="text-[14px] font-semibold text-accent-2">{t('Bölüm Düzenleyici')}</p>
            <h2 className="mt-2 font-display text-3xl text-cream">{'error' in custom ? t('Bu Harita Açılamadı') : t('Özel Harita')}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-cream/85">
              {'error' in custom ? t(custom.error) : t('{city} temalı özel parkur · {w} sütun', { city: displayName(LEVELS.find((l) => l.city === custom.level.city)!), w: custom.level.map[0].length })}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {'error' in custom ? null : (
                <button className="pixel-btn primary justify-center" onClick={startCustom} autoFocus>
                  {ic(t('▶ Oyna'))}
                </button>
              )}
              <a className="pixel-btn justify-center" href={'error' in custom ? '/editor' : `/editor?kod=${custom.code}`}>
                <BtnIcon kind="pencil" />
                {t('Düzenleyicide Aç')}
              </a>
              <button className="pixel-btn col-span-2 justify-center" onClick={() => (history.replaceState(null, '', location.pathname), setCustom(null), setScreen('title'))}>
                <BtnIcon kind="home" />
                {t('Ana Menü')}
              </button>
            </div>
          </div>
        </Overlay>
      )}
      {screen === 'customEnd' && customResult && custom && !('error' in custom) && (
        <Overlay dim>
          <div className="rise pixel-panel w-full max-w-md p-6 text-center">
            <p className="text-[14px] font-semibold text-accent-2">{t('Özel Harita')}</p>
            <p className="mt-2 flex items-center justify-center gap-3 font-display text-6xl tabular-nums text-cream">
              {formatTime(customResult.timeMs)}
              {medalFor(custom.level, customResult.timeMs) && <MedalBadge medal={medalFor(custom.level, customResult.timeMs)} size="lg" />}
            </p>
            <p className="mt-2 text-[13px] text-muted">
              {t('{deaths} düşüş', { deaths: customResult.deaths })}
              {custom.level.map.join('').includes('C') ? ` · ${t('{n} hatıra', { n: customResult.found })}` : ''}
              {customResult.stamp !== null ? ` · ${t(customResult.stamp ? 'Pul ✓' : 'Pul ✗')}` : ''}
              {customResult.charm !== null ? ` · ${t(customResult.charm ? 'Nazar ✓' : 'Nazar ✗')}` : ''}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button className="pixel-btn primary justify-center" onClick={startCustom} autoFocus>
                {ic(t('↺ Yeniden Oyna'))}
              </button>
              <button className="pixel-btn justify-center" onClick={() => openEditor(custom.code)}>
                <BtnIcon kind="pencil" />
                {t('Düzenleyicide Aç')}
              </button>
              <button className="pixel-btn col-span-2 justify-center" onClick={() => (history.replaceState(null, '', location.pathname), setCustom(null), setScreen('title'))}>
                <BtnIcon kind="home" />
                {t('Ana Menü')}
              </button>
            </div>
          </div>
        </Overlay>
      )}
    </div>
    </MenuScene>
    </LangProvider>
  )
}

/* ── Parçalar ───────────────────────────────────────────────── */

/** elde anahtar var ve kilitli kapısı (ya da sandığı) daha geçilmedi: göstergede anahtar durur (Albuquerque: ölünce anahtar kayboldu sanıldı) */
const keyHeld = (w: World) => w.hasKey && (Math.max(...w.level.map.map((r) => Math.max(...['D', '5', 'K'].map((c) => r.lastIndexOf(c))))) + 2) * 16 > w.player.x

/** altta duran ipucu kartının yeri (ekran oranı); ezberlenecek taş oradaysa kart üstte kalır (elle oynanan Kanazawa) */
const TIP_LOW = { x0: 0.27, x1: 0.73, y0: 0.8, y1: 0.98 }
/** üst sıradaki kartın yeri (`.tip-row`) */
const TIP_TOP = { x0: 0.2, x1: 0.62, y0: 0, y1: 0.19 }

/** ekrandaki dikdörtgenin dünya kadrajındaki yeri: Ayna Ekran ve Baş Aşağı tuvali çevirir, kart yerinde kalır */
const flipRect = (c: typeof TIP_LOW, flip: string) => {
  const [x0, x1] = flip.includes('(-1') ? [1 - c.x1, 1 - c.x0] : [c.x0, c.x1]
  const [y0, y1] = flip.includes(', -1') ? [1 - c.y1, 1 - c.y0] : [c.y0, c.y1]
  return { x0, x1, y0, y1 }
}

/** yolcu ekranda ne kadar aşağıda (0 üst, 1 alt); Baş Aşağı tuvali çevirir */
const seenY = (p: { y: number }, r: { camY: number; viewH: number }, flip: string) => {
  const v = (p.y - r.camY) / r.viewH
  return flip.includes(', -1') ? 1 - v : v
}

/** Şehirler listesi ilk açılışta sıradaki şehri ortalar (yalnız liste kendi içinde kayıyorsa; dar ekranda harita yerinde kalır) */
const toNext = (list: HTMLElement) => {
  const next = list.querySelector<HTMLElement>('[data-state="next"]')?.closest('li')
  if (next) list.scrollTop = Math.max(0, next.offsetTop - (list.clientHeight - next.offsetHeight) / 2)
}

/** İlk karşılaşma kartının ve ipucunun (yatayda üst sıra, dikeyde orta) alanında yolcu var mı: varsa kart soluklaşır, yolcu ve yolu görünür. */
function tipCovers(p: { x: number; y: number }, r: { camX: number; camY: number; viewW: number; viewH: number }, flip: string, long: boolean): boolean {
  const { innerWidth: W, innerHeight: H } = window
  // Ayna Ekran ve Baş Aşağı tuvali çevirir (scale(-1, …)), kart yerinde kalır
  const u = (p.x - r.camX) / r.viewW
  const x = (flip.includes('(-1') ? 1 - u : u) * W
  const y = seenY(p, r, flip) * H
  // yatayda kart üst sıradadır (`.tip-row`); takılana verilen ipucu bir satır daha uzun
  if (W > H) return x > W * 0.15 && x < W * 0.7 && y < (long ? 92 : 76)
  return y > 68 && y < 220
}

/** arkasında görülmesi gereken bir şey olan dokunmatik düğme, joystick ve üst kart saydamlaşır (`game/touchCover.ts`); geri dönüşü yarım saniye gecikir, titremez */
function clearButtons(w: World, r: Parameters<typeof touchCovers>[1], flip: string, now: number) {
  const { innerWidth: W, innerHeight: H } = window
  for (const el of document.querySelectorAll<HTMLElement>('.touch-layer button[data-btn], .touch-layer [data-dial]')) {
    const b = el.getBoundingClientRect()
    const x = (b.left + b.width / 2) / W
    const y = (b.top + b.height / 2) / H
    if (touchCovers(w, r, { x: flip.includes('(-1') ? 1 - x : x, y: flip.includes(', -1') ? 1 - y : y, r: b.width / 2 / W })) el.dataset.over = String(now)
    else if (el.dataset.over && now - Number(el.dataset.over) > 500) delete el.dataset.over
  }
  for (const el of document.querySelectorAll<HTMLElement>('.hud-root .hud-card, .hud-root .pixel-btn')) {
    const b = el.getBoundingClientRect()
    if (cardCovers(w, r, flipRect({ x0: b.left / W, x1: b.right / W, y0: b.top / H, y1: b.bottom / H }, flip))) el.dataset.over = String(now)
    else if (el.dataset.over && now - Number(el.dataset.over) > 500) delete el.dataset.over
  }
}

const GOAL_TEXT: Record<Goal, string> = { square: 'Meydana Git', boss: 'Boss’u Yen', exit: 'Çıkışa Git' }

function Hud({ me, lives, level, hud, hero, scarf, kit, showGoal, penaltyFor, label, countdown, onPause, onDance }: { /** giriş yapmış yolcunun adı; misafirde satır hiç çizilmez */ me?: string; kit: Kit; scarf: { color: string; shade: string } | null; level: (typeof LEVELS)[number]; hud: HudState; /** Üç Can: kalan can */ lives: number | null; hero: CharacterId; showGoal: boolean; /** modlarda süreye eklenen ceza (ms); eksiyse toplananların düşürdüğü süre (net süre) */ penaltyFor?: (deaths: number, found: number) => number; /** şehir adının altındaki satır (mod adı); yoksa zorluk */ label?: string; /** Kum Saati: süre yerine bankada kalan (ms) */ countdown?: number; onPause: () => void; /** dans düğmesi: her basışta sıradaki dans (klavyede B) */ onDance: () => void }) {
  const t = useT()
  const lng = useLang()
  const shown = hud.time * 1000
  const penalty = penaltyFor ? penaltyFor(hud.deaths, hud.items.filter(Boolean).length) : 0
  // madalya temposu yalnız şehir koşusunda: altın, gümüş, bronz; süre geçince söner
  // şehrin adının altında kısa, gerçek bir bilgi (27 Aralık 2026, kullanıcı); modda ve parkurda onun etiketi durur
  const fact = label ? undefined : CITY_FACTS[level.id]?.[lng === 'en' ? 1 : 0]
  const pace = penaltyFor || label ? null : shown <= level.medals[0] * 1000 ? '#ffcc66' : shown <= level.medals[1] * 1000 ? '#d7dde6' : shown <= level.medals[2] * 1000 ? '#d08a52' : null
  return (
    <div
      className="hud-root pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 px-3"
      style={{ paddingTop: 'var(--safe-top)', paddingLeft: 'max(12px, env(safe-area-inset-left))', paddingRight: 'max(12px, env(safe-area-inset-right))' }}
    >
      {/* iki kart aynı boyda. Telefonda (dar ya da alçak ekran) sade: ince, yarı saydam şerit, yalnız plaka + hatıra + düşüş +
          süre (`.hud-root` kuralları globals.css); geniş ekranda 52 px, büyük ekranda orantılı büyür */}
      <div className="hud-card relative flex h-11 min-w-0 items-center gap-2.5 px-1.5 min-[400px]:pr-3 sm:h-[52px] sm:pl-[5px]">
        {hud.flags > 0 && !label && (
          <span className="flag-track" role="progressbar" aria-label={t('Checkpoint')} aria-valuenow={hud.reached} aria-valuemax={hud.flags}>
            {Array.from({ length: hud.flags }, (_, i) => <i key={i} data-on={i < hud.reached} />)}
          </span>
        )}
        <span className="hud-extra hidden min-[400px]:block">
          {!scarf && kitKey(kit) === kitKey(NO_KIT) ? (
            <span className="block size-10 rounded-xl ring-1 ring-gold/70"><PortraitTile id={hero} /></span>
          ) : <PortraitFace id={hero} scarf={scarf} accessory={kit} still />}
        </span>
        <span className="plate shrink-0 text-[15px] sm:text-[17px]" data-code={plateOf(level).strip} data-book={plateOf(level).book}>
          <span>{plateOf(level).text}</span>
        </span>
        <div className="hud-name min-w-0 leading-tight">
          <p className="truncate font-display text-[15px] leading-none text-cream sm:text-[18px]">{level.name}</p>
          {fact
            ? <p className="hud-fact mt-1 truncate text-[12px] font-semibold leading-tight text-cream/80 sm:text-[13px]">{fact}</p>
            : <p className={`hud-extra mt-1 truncate text-[11px] font-bold leading-none tracking-[0.08em] sm:text-[12px] ${label ? 'text-accent-2' : 'text-cream/70'}`}>{(label ?? t(level.difficulty)).toLocaleUpperCase(lng)}</p>}
        </div>
        {me && <p className="hud-me">{me}</p>}
      </div>
      <div className="pointer-events-auto flex shrink-0 items-center gap-2">
        <div className="hud-card flex h-11 items-center gap-1.5 px-2 text-[14px] font-semibold tabular-nums text-cream min-[400px]:gap-2 min-[400px]:px-2.5 sm:h-[52px] sm:gap-3 sm:px-3.5">
          {showGoal && (
            <span key={hud.goal} className="hud-goal rise flex h-full items-center whitespace-nowrap border-r border-white/15 pr-2 text-[13px] font-bold text-gold sm:pr-3" role="status">
              {t(GOAL_TEXT[hud.goal])}
            </span>
          )}
          <span className="flex gap-1" data-hud-items aria-label={t('{n} / 3 hatıra', { n: hud.items.filter(Boolean).length })}>
            {hud.items.map((v, i) => (
              <ItemIcon key={i} city={level.city} taken={v} />
            ))}
          </span>
          {hud.key && (
            <svg className="rise shrink-0" width="18" height="18" viewBox="0 0 20 20" role="img" aria-label={t('Anahtar Sende')}>
              <g fill="none" stroke="#5a3a10" strokeWidth="4.6" strokeLinecap="round"><circle cx="6" cy="10" r="3.4" /><path d="M9.5 10H18M14.6 10v3.4M17.6 10v2.6" /></g>
              <g fill="none" stroke="#ffcc66" strokeWidth="2.2" strokeLinecap="round"><circle cx="6" cy="10" r="3.4" /><path d="M9.5 10H18M14.6 10v3.4M17.6 10v2.6" /></g>
            </svg>
          )}
          {lives !== null && <span role="img" aria-label={t('{n} canın kaldı', { n: lives })} className="whitespace-nowrap text-coral">{'♥'.repeat(lives)}</span>}
          <span aria-label={t("Düşüş")} className="whitespace-nowrap text-cream/90"><span aria-hidden className="text-cream/60">✕</span> {hud.deaths}</span>
          {/* süre başlık fontunda (net rakamlar); yanındaki nokta şu an hangi madalya süresinin içinde olduğunu gösterir */}
          <span aria-label={t("Süre")} className="hud-time hidden items-center justify-end gap-1.5 font-display text-[19px] leading-none min-[380px]:flex sm:min-w-[3.6em] sm:border-l sm:border-white/15 sm:pl-3 sm:text-[22px]">
            {/* renk değişince nokta bir an büyür: altın sessizce gümüşe dönmez */}
            {pace && <span key={pace} data-drop={pace !== '#ffcc66' || undefined} className="pace-dot h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_0_1.5px_rgba(14,13,34,0.9)]" style={{ background: pace }} title={t('Madalya Temposu')} />}
            {countdown !== undefined ? <span className={countdown < 10_000 ? 'text-coral' : 'text-gold'} title={t('Kum Saati')}>⧗ {formatTime(countdown).slice(0, -2)}</span> : formatTime(shown).slice(0, -2)}
          </span>
          {penalty > 0 && <span className="hidden font-display text-[14px] leading-none text-accent-2 min-[380px]:inline">+{Math.round(penalty / 1000)}</span>}
          {penalty < 0 && <span className="hidden font-display text-[14px] leading-none text-teal min-[380px]:inline" title={t('Net Süre')}>−{Math.round(-penalty / 1000)}</span>}
        </div>
        {/* dans düğmesi: her basış sıradaki dans; tıklayınca odak kalmaz (Boşluk dash'tir) */}
        <button type="button" tabIndex={-1} className="hud-dance pixel-btn h-11 min-w-11 justify-center px-2 sm:h-[52px] sm:min-w-[52px]" aria-label={t('Dans')} title={`${t('Dans')} (M)`} onClick={(e) => (e.currentTarget.blur(), onDance())}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="7.6" cy="4.6" r="1.9" fill="currentColor" stroke="none" />
            <path d="M2 3.4 4.8 8h5.4l2.4 3.4M7.2 8.2l.6 4.4-3.2 2 .2 3.6M7.8 12.6l3.4 2.2-.6 3.4M14.4 7.6V2.4l3.4 1.4" />
            <circle cx="13.4" cy="7.7" r="1.3" fill="currentColor" stroke="none" />
          </svg>
        </button>
        {/* adlı düğme (11 Aralık 2026, kullanıcı: ana menü ve mağaza zor bulunuyordu): geniş ekranda "Menü" yazar */}
        <button className="hud-pause pixel-btn h-11 min-w-11 justify-center gap-1.5 px-2 sm:h-[52px] sm:px-3.5" aria-label={t('Mola · Menü')} onClick={onPause}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
            <rect x="4" y="2" width="4" height="16" rx="1.5" /><rect x="12" y="2" width="4" height="16" rx="1.5" />
          </svg>
          <span className="hidden text-[14px] font-semibold sm:inline">{t('Menü')}</span>
        </button>
      </div>
    </div>
  )
}
