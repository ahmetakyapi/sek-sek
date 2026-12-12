import { talk, type Talk } from './types'

/** Bangkok: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_BANGKOK: Record<string, Talk> = {
  'Bangkok Ustası (TASLAK)': talk(
    ['TASLAK: Bangkok Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Bangkok greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Bangkok Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Bangkok Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Bangkok answers the curious question.']],
      [['TASLAK: Bangkok Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Bangkok Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Bangkok answers the joke with a joke.']],
      [['TASLAK: Bangkok Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Bangkok Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Bangkok answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Bangkok Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Bangkok has you write a saying in the notebook.']],
  ),
  'Bangkok Teyzesi (TASLAK)': talk(
    ['TASLAK: Bangkok Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Bangkok greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Bangkok Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Bangkok Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Bangkok answers the curious question.']],
      [['TASLAK: Bangkok Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Bangkok Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Bangkok answers the joke with a joke.']],
      [['TASLAK: Bangkok Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Bangkok Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Bangkok answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Bangkok Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Bangkok has you write a saying in the notebook.']],
  ),
}
