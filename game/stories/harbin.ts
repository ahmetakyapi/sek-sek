import { talk, type Talk } from './types'

/** Harbin: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_HARBIN: Record<string, Talk> = {
  'Harbin Ustası (TASLAK)': talk(
    ['TASLAK: Harbin Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Harbin greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Harbin Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Harbin Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Harbin answers the curious question.']],
      [['TASLAK: Harbin Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Harbin Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Harbin answers the joke with a joke.']],
      [['TASLAK: Harbin Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Harbin Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Harbin answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Harbin Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Harbin has you write a saying in the notebook.']],
  ),
  'Harbin Teyzesi (TASLAK)': talk(
    ['TASLAK: Harbin Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Harbin greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Harbin Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Harbin Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Harbin answers the curious question.']],
      [['TASLAK: Harbin Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Harbin Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Harbin answers the joke with a joke.']],
      [['TASLAK: Harbin Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Harbin Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Harbin answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Harbin Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Harbin has you write a saying in the notebook.']],
  ),
}
