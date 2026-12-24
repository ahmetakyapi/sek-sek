import { talk, type Talk } from './types'

/** Agra: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_AGRA: Record<string, Talk> = {
  'Agra Ustası (TASLAK)': talk(
    ['TASLAK: Agra Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Agra greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Agra Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Agra Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Agra answers the curious question.']],
      [['TASLAK: Agra Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Agra Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Agra answers the joke with a joke.']],
      [['TASLAK: Agra Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Agra Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Agra answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Agra Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Agra has you write a saying in the notebook.']],
  ),
  'Agra Teyzesi (TASLAK)': talk(
    ['TASLAK: Agra Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Agra greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Agra Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Agra Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Agra answers the curious question.']],
      [['TASLAK: Agra Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Agra Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Agra answers the joke with a joke.']],
      [['TASLAK: Agra Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Agra Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Agra answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Agra Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Agra has you write a saying in the notebook.']],
  ),
}
