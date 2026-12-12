import { talk, type Talk } from './types'

/** Kyoto: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_KYOTO: Record<string, Talk> = {
  'Kyoto Ustası (TASLAK)': talk(
    ['TASLAK: Kyoto Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Kyoto greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Kyoto Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Kyoto Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Kyoto answers the curious question.']],
      [['TASLAK: Kyoto Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Kyoto Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Kyoto answers the joke with a joke.']],
      [['TASLAK: Kyoto Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Kyoto Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Kyoto answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Kyoto Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Kyoto has you write a saying in the notebook.']],
  ),
  'Kyoto Teyzesi (TASLAK)': talk(
    ['TASLAK: Kyoto Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Kyoto greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Kyoto Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Kyoto Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Kyoto answers the curious question.']],
      [['TASLAK: Kyoto Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Kyoto Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Kyoto answers the joke with a joke.']],
      [['TASLAK: Kyoto Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Kyoto Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Kyoto answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Kyoto Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Kyoto has you write a saying in the notebook.']],
  ),
}
