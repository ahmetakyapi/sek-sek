import { talk, type Talk } from './types'

/** Semerkant: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_SEMERKANT: Record<string, Talk> = {
  'Semerkant Ustası (TASLAK)': talk(
    ['TASLAK: Semerkant Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Semerkant greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Semerkant Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Semerkant Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Semerkant answers the curious question.']],
      [['TASLAK: Semerkant Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Semerkant Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Semerkant answers the joke with a joke.']],
      [['TASLAK: Semerkant Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Semerkant Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Semerkant answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Semerkant Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Semerkant has you write a saying in the notebook.']],
  ),
  'Semerkant Teyzesi (TASLAK)': talk(
    ['TASLAK: Semerkant Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Semerkant greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Semerkant Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Semerkant Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Semerkant answers the curious question.']],
      [['TASLAK: Semerkant Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Semerkant Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Semerkant answers the joke with a joke.']],
      [['TASLAK: Semerkant Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Semerkant Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Semerkant answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Semerkant Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Semerkant has you write a saying in the notebook.']],
  ),
}
