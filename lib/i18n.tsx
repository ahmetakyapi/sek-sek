'use client'

import { createContext, useContext } from 'react'
import { BOSSES } from '@/game/boss'
import { BOOK_ENDINGS_EN, CHARACTERS_EN, ENDING_EN, LEVELS_EN, STORY_EN } from '@/game/content.en'
import { PRELUDES } from '@/game/finales'
import { WORLD_BOOKS } from '@/game/levels'
import { SIGNATURES } from '@/game/signatures'
import { BOOK_ENDINGS } from '@/game/story'
import type { BookId, LevelDef } from '@/game/types'
import { UI_EN } from './ui.en'

export type Lang = 'tr' | 'en'

const LangCtx = createContext<Lang>('tr')
export const LangProvider = LangCtx.Provider
export const useLang = () => useContext(LangCtx)

/** Türkçe metni anahtar olarak kullanır: sözlükte yoksa Türkçesi görünür. {ad} yer tutucularını doldurur. */
export function makeT(lang: Lang) {
  return (s: string, vars?: Record<string, string | number>) => {
    let out = lang === 'en' ? (UI_EN[s] ?? s) : s
    if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v))
    return out
  }
}

export const useT = () => makeT(useLang())

const cache = new Map<string, LevelDef>()

/** Bölümün metinlerini seçili dile çevirir; harita ve sayılar aynı kalır. */
export function localize(level: LevelDef, lang: Lang): LevelDef {
  if (lang === 'tr') return level
  const hit = cache.get(level.id)
  if (hit) return hit
  // şehirden türetilen haritalar (mücadele, Ayna Yolu, özel harita): tabela ve kişi yok, şehrin metinleri çevrilir
  if (!LEVELS_EN[level.id] && !level.hints.length && !level.npcs.length) {
    const base = LEVELS_EN[level.city]
    if (!base) return level
    const out: LevelDef = { ...level, subtitle: base.subtitle, nickname: base.nickname, item: base.item, intro: base.intro, note: base.note, facts: base.facts, secret: base.secret, quips: base.quips }
    cache.set(level.id, out)
    return out
  }
  const en = LEVELS_EN[level.id]
  if (!en) return level
  // imza bölümünün ipucu ve kişisi, Türkçedekiyle aynı sıraya girer
  const sig = SIGNATURES[level.id]
  let hints = en.hints
  let npcs = en.npcs
  if (sig?.hintAt !== undefined) hints = [...hints.slice(0, sig.hintAt), ...sig.en.hints, ...hints.slice(sig.hintAt)]
  if (sig?.npcAt !== undefined) npcs = [...npcs.slice(0, sig.npcAt), ...sig.en.npcs, ...npcs.slice(sig.npcAt)]
  // final: meydan yolunun ipuçları ve boss’un nasıl yenileceği en sona eklenir
  const pre = PRELUDES[level.city]
  const at = level.finaleAt ?? { hint: hints.length, npc: npcs.length }
  hints = [...Array.from({ length: at.hint }, (_, i) => hints[i] ?? level.hints[i] ?? ''), ...pre.hintsEn, BOSSES[level.city].tauntEn]
  npcs = [...npcs.slice(0, at.npc), ...(pre.npcsEn ?? [])]
  const out: LevelDef = {
    ...level,
    // book cities: the plan carries the English spelling (Copenhagen, Singapore), LEVELS_EN.name only overrides it
    name: en.name ?? WORLD_BOOKS.find((b) => b.id === level.book)?.plan.find((p) => p.id === level.id)?.nameEn ?? level.name,
    subtitle: en.subtitle,
    nickname: en.nickname,
    item: en.item,
    intro: en.intro,
    note: en.note,
    facts: en.facts,
    secret: en.secret,
    hints: hints.length === level.hints.length ? hints : level.hints,
    npcs: level.npcs.map((n, i) => (npcs[i] ? { ...n, name: npcs[i].name, text: npcs[i].text } : n)),
    quips: en.quips,
  }
  cache.set(level.id, out)
  return out
}

export const storyFor = (lang: Lang) => (lang === 'en' ? STORY_EN : null)
export const endingFor = (lang: Lang) => (lang === 'en' ? ENDING_EN : null)
/** yurt dışı defterinin son sözü (defter sonu sahnesi) */
export const bookEndingFor = (lang: Lang, id: BookId) => (lang === 'en' ? BOOK_ENDINGS_EN[id] : BOOK_ENDINGS[id])
export const characterFor = (lang: Lang, id: keyof typeof CHARACTERS_EN) => (lang === 'en' ? CHARACTERS_EN[id] : null)
