import { talk, type Talk } from './types'

/** Seul: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_SEUL: Record<string, Talk> = {
  'Seul Ustası (TASLAK)': talk(
    ['TASLAK: Seul Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Seul greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Seul Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Seul Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Seul answers the curious question.']],
      [['TASLAK: Seul Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Seul Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Seul answers the joke with a joke.']],
      [['TASLAK: Seul Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Seul Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Seul answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Seul Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Seul has you write a saying in the notebook.']],
  ),
  'Seul Teyzesi (TASLAK)': talk(
    ['TASLAK: Seul Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Seul greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Seul Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Seul Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Seul answers the curious question.']],
      [['TASLAK: Seul Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Seul Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Seul answers the joke with a joke.']],
      [['TASLAK: Seul Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Seul Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Seul answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Seul Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Seul has you write a saying in the notebook.']],
  ),
}
