import { talk, type Talk } from './types'

/** Chiang Mai: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_CHIANGMAI: Record<string, Talk> = {
  'Chiang Mai Ustası (TASLAK)': talk(
    ['TASLAK: Chiang Mai Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Chiang Mai greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Chiang Mai Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Chiang Mai Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Chiang Mai answers the curious question.']],
      [['TASLAK: Chiang Mai Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Chiang Mai Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Chiang Mai answers the joke with a joke.']],
      [['TASLAK: Chiang Mai Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Chiang Mai Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Chiang Mai answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Chiang Mai Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Chiang Mai has you write a saying in the notebook.']],
  ),
  'Chiang Mai Teyzesi (TASLAK)': talk(
    ['TASLAK: Chiang Mai Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Chiang Mai greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Chiang Mai Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Chiang Mai Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Chiang Mai answers the curious question.']],
      [['TASLAK: Chiang Mai Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Chiang Mai Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Chiang Mai answers the joke with a joke.']],
      [['TASLAK: Chiang Mai Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Chiang Mai Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Chiang Mai answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Chiang Mai Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Chiang Mai has you write a saying in the notebook.']],
  ),
}
