import { talk, type Talk } from './types'

/** Rio de Janeiro: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_RIO: Record<string, Talk> = {
  'Rio de Janeiro Ustası (TASLAK)': talk(
    ['TASLAK: Rio de Janeiro Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Rio de Janeiro greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Rio de Janeiro Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Rio de Janeiro Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Rio de Janeiro answers the curious question.']],
      [['TASLAK: Rio de Janeiro Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Rio de Janeiro Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Rio de Janeiro answers the joke with a joke.']],
      [['TASLAK: Rio de Janeiro Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Rio de Janeiro Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Rio de Janeiro answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Rio de Janeiro Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Rio de Janeiro has you write a saying in the notebook.']],
  ),
  'Rio de Janeiro Teyzesi (TASLAK)': talk(
    ['TASLAK: Rio de Janeiro Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Rio de Janeiro greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Rio de Janeiro Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Rio de Janeiro Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Rio de Janeiro answers the curious question.']],
      [['TASLAK: Rio de Janeiro Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Rio de Janeiro Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Rio de Janeiro answers the joke with a joke.']],
      [['TASLAK: Rio de Janeiro Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Rio de Janeiro Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Rio de Janeiro answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Rio de Janeiro Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Rio de Janeiro has you write a saying in the notebook.']],
  ),
}
