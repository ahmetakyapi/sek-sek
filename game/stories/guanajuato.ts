import { talk, type Talk } from './types'

/** Guanajuato: ilk iki şehir insanının Hikâye Gezisi konuşması. TASLAK (yeni-sehir: metin ajanı yazar; ad levels.ts ile aynı). */
export const STORY_GUANAJUATO: Record<string, Talk> = {
  'Guanajuato Ustası (TASLAK)': talk(
    ['TASLAK: Guanajuato Ustası selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Master of Guanajuato greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Guanajuato Ustası için merak sorusu', 'TASLAK: curious question for person 1'], ['TASLAK: Guanajuato Ustası merak sorusuna cevap verir.', 'TASLAK: person 1 of Guanajuato answers the curious question.']],
      [['TASLAK: Guanajuato Ustası için şaka sorusu', 'TASLAK: joking question for person 1'], ['TASLAK: Guanajuato Ustası şakaya şakayla karşılık verir.', 'TASLAK: person 1 of Guanajuato answers the joke with a joke.']],
      [['TASLAK: Guanajuato Ustası için saygı sorusu', 'TASLAK: respectful question for person 1'], ['TASLAK: Guanajuato Ustası saygılı soruya içten cevap verir.', 'TASLAK: person 1 of Guanajuato answers the respectful question warmly.']],
    ],
    [['TASLAK: 1. defter sayfası', 'TASLAK: notebook page 1'], ['TASLAK: Guanajuato Ustası deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 1 of Guanajuato has you write a saying in the notebook.']],
  ),
  'Guanajuato Teyzesi (TASLAK)': talk(
    ['TASLAK: Guanajuato Teyzesi selam verir, kendini ve işini bir cümleyle anlatır.', 'TASLAK: The Auntie of Guanajuato greets you and sums up their trade in a sentence.'],
    [
      [['TASLAK: Guanajuato Teyzesi için merak sorusu', 'TASLAK: curious question for person 2'], ['TASLAK: Guanajuato Teyzesi merak sorusuna cevap verir.', 'TASLAK: person 2 of Guanajuato answers the curious question.']],
      [['TASLAK: Guanajuato Teyzesi için şaka sorusu', 'TASLAK: joking question for person 2'], ['TASLAK: Guanajuato Teyzesi şakaya şakayla karşılık verir.', 'TASLAK: person 2 of Guanajuato answers the joke with a joke.']],
      [['TASLAK: Guanajuato Teyzesi için saygı sorusu', 'TASLAK: respectful question for person 2'], ['TASLAK: Guanajuato Teyzesi saygılı soruya içten cevap verir.', 'TASLAK: person 2 of Guanajuato answers the respectful question warmly.']],
    ],
    [['TASLAK: 2. defter sayfası', 'TASLAK: notebook page 2'], ['TASLAK: Guanajuato Teyzesi deftere şehre özgü bir söz yazdırır.', 'TASLAK: person 2 of Guanajuato has you write a saying in the notebook.']],
  ),
}
