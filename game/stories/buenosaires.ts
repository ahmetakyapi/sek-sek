import { talk, type Talk } from './types'

/** Buenos Aires: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_BUENOSAIRES: Record<string, Talk> = {
  'Buenos Aires Ustası (TASLAK)': talk(
    ['TASLAK: Buenos Aires Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Buenos Aires greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Buenos Aires Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Buenos Aires Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Buenos Aires answers the curious question.']],
      [['TASLAK: Buenos Aires Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Buenos Aires Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Buenos Aires answers the joke with a joke.']],
      [['TASLAK: Buenos Aires Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Buenos Aires Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Buenos Aires answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Buenos Aires Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Buenos Aires has you write a saying in the notebook.']],
  ),
  'Buenos Aires Teyzesi (TASLAK)': talk(
    ['TASLAK: Buenos Aires Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Buenos Aires greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Buenos Aires Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Buenos Aires Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Buenos Aires answers the curious question.']],
      [['TASLAK: Buenos Aires Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Buenos Aires Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Buenos Aires answers the joke with a joke.']],
      [['TASLAK: Buenos Aires Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Buenos Aires Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Buenos Aires answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Buenos Aires Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Buenos Aires has you write a saying in the notebook.']],
  ),
}
