import { talk, type Talk } from './types'

/** Valletta: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_VALLETTA: Record<string, Talk> = {
  'Valletta Ustası (TASLAK)': talk(
    ['TASLAK: Valletta Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Valletta greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Valletta Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Valletta Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Valletta answers the curious question.']],
      [['TASLAK: Valletta Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Valletta Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Valletta answers the joke with a joke.']],
      [['TASLAK: Valletta Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Valletta Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Valletta answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Valletta Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Valletta has you write a saying in the notebook.']],
  ),
  'Valletta Teyzesi (TASLAK)': talk(
    ['TASLAK: Valletta Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Valletta greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Valletta Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Valletta Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Valletta answers the curious question.']],
      [['TASLAK: Valletta Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Valletta Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Valletta answers the joke with a joke.']],
      [['TASLAK: Valletta Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Valletta Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Valletta answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Valletta Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Valletta has you write a saying in the notebook.']],
  ),
}
