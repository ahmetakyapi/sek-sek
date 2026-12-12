import { talk, type Talk } from './types'

/** Cusco: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_CUSCO: Record<string, Talk> = {
  'Cusco Ustası (TASLAK)': talk(
    ['TASLAK: Cusco Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Cusco greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Cusco Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Cusco Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Cusco answers the curious question.']],
      [['TASLAK: Cusco Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Cusco Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Cusco answers the joke with a joke.']],
      [['TASLAK: Cusco Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Cusco Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Cusco answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Cusco Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Cusco has you write a saying in the notebook.']],
  ),
  'Cusco Teyzesi (TASLAK)': talk(
    ['TASLAK: Cusco Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Cusco greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Cusco Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Cusco Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Cusco answers the curious question.']],
      [['TASLAK: Cusco Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Cusco Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Cusco answers the joke with a joke.']],
      [['TASLAK: Cusco Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Cusco Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Cusco answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Cusco Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Cusco has you write a saying in the notebook.']],
  ),
}
