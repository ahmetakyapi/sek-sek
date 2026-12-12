import { talk, type Talk } from './types'

/** Tokyo: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_TOKYO: Record<string, Talk> = {
  'Tokyo Ustası (TASLAK)': talk(
    ['TASLAK: Tokyo Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Tokyo greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Tokyo Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Tokyo Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Tokyo answers the curious question.']],
      [['TASLAK: Tokyo Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Tokyo Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Tokyo answers the joke with a joke.']],
      [['TASLAK: Tokyo Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Tokyo Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Tokyo answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Tokyo Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Tokyo has you write a saying in the notebook.']],
  ),
  'Tokyo Teyzesi (TASLAK)': talk(
    ['TASLAK: Tokyo Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Tokyo greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Tokyo Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Tokyo Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Tokyo answers the curious question.']],
      [['TASLAK: Tokyo Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Tokyo Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Tokyo answers the joke with a joke.']],
      [['TASLAK: Tokyo Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Tokyo Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Tokyo answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Tokyo Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Tokyo has you write a saying in the notebook.']],
  ),
}
