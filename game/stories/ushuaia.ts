import { talk, type Talk } from './types'

/** Ushuaia: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_USHUAIA: Record<string, Talk> = {
  'Ushuaia Ustası (TASLAK)': talk(
    ['TASLAK: Ushuaia Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Ushuaia greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Ushuaia Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Ushuaia Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Ushuaia answers the curious question.']],
      [['TASLAK: Ushuaia Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Ushuaia Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Ushuaia answers the joke with a joke.']],
      [['TASLAK: Ushuaia Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Ushuaia Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Ushuaia answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Ushuaia Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Ushuaia has you write a saying in the notebook.']],
  ),
  'Ushuaia Teyzesi (TASLAK)': talk(
    ['TASLAK: Ushuaia Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Ushuaia greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Ushuaia Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Ushuaia Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Ushuaia answers the curious question.']],
      [['TASLAK: Ushuaia Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Ushuaia Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Ushuaia answers the joke with a joke.']],
      [['TASLAK: Ushuaia Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Ushuaia Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Ushuaia answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Ushuaia Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Ushuaia has you write a saying in the notebook.']],
  ),
}
