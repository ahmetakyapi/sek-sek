import { talk, type Talk } from './types'

/** Pekin: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_PEKIN: Record<string, Talk> = {
  'Pekin Ustası (TASLAK)': talk(
    ['TASLAK: Pekin Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Pekin greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Pekin Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Pekin Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Pekin answers the curious question.']],
      [['TASLAK: Pekin Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Pekin Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Pekin answers the joke with a joke.']],
      [['TASLAK: Pekin Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Pekin Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Pekin answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Pekin Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Pekin has you write a saying in the notebook.']],
  ),
  'Pekin Teyzesi (TASLAK)': talk(
    ['TASLAK: Pekin Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Pekin greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Pekin Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Pekin Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Pekin answers the curious question.']],
      [['TASLAK: Pekin Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Pekin Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Pekin answers the joke with a joke.']],
      [['TASLAK: Pekin Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Pekin Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Pekin answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Pekin Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Pekin has you write a saying in the notebook.']],
  ),
}
