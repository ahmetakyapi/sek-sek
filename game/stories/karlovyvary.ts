import { talk, type Talk } from './types'

/** Karlovy Vary: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_KARLOVYVARY: Record<string, Talk> = {
  'Karlovy Vary Ustası (TASLAK)': talk(
    ['TASLAK: Karlovy Vary Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Karlovy Vary greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Karlovy Vary Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Karlovy Vary Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Karlovy Vary answers the curious question.']],
      [['TASLAK: Karlovy Vary Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Karlovy Vary Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Karlovy Vary answers the joke with a joke.']],
      [['TASLAK: Karlovy Vary Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Karlovy Vary Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Karlovy Vary answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Karlovy Vary Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Karlovy Vary has you write a saying in the notebook.']],
  ),
  'Karlovy Vary Teyzesi (TASLAK)': talk(
    ['TASLAK: Karlovy Vary Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Karlovy Vary greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Karlovy Vary Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Karlovy Vary Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Karlovy Vary answers the curious question.']],
      [['TASLAK: Karlovy Vary Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Karlovy Vary Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Karlovy Vary answers the joke with a joke.']],
      [['TASLAK: Karlovy Vary Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Karlovy Vary Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Karlovy Vary answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Karlovy Vary Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Karlovy Vary has you write a saying in the notebook.']],
  ),
}
