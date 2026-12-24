import type { Prelude } from './types'

/**
 * Kanal ağı (Prinsengracht ile Brouwersgracht'ın buluştuğu yer): köprü bekçisinin saati. Bulmaca zamanlama: bütün köprüler
 * aynı saatle kalkar, üstünde biri varken beklerler. Önce dokuz karoluk köprü (zilde dur, inince geç); sonra tekne
 * Brouwersgracht'ın boyunca gider: nazar boncuğu kanalın ortasında, teknenin üç karo üstünde havada: tekne altından
 * geçerken zıpla (kaçıran suya düşer, yüzüp kıyıya çıkar). En sonda iki köprü arasında iki karoluk iskele: ilk köprü
 * inince geç, iskelede ikincinin inmesini bekle (köprü üstündekini atmaz, iskele güvenli). Altlar hep derin su.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Köprü bekçisinin saati: bütün köprüler aynı anda kalkar. Zil çalınca kıyıda ya da iskelede dur, köprü inince geç. Üstünde biri varken köprü kalkmaz.'],
  hintsEn: ['The bridge keeper\'s clock: every bridge lifts at the same time. When the bell rings, wait on the quay or the jetty and cross once it comes down. It never lifts while you are on it.'],
  npcs: [{ name: 'Köprü Bekçisi Marijke', look: 'ko1vrE', text: 'Otuz yıldır bu köprüleri ben kaldırırım; mavnalar geçsin, bisikletliler beklesin. Tekneyle kanalın ortasına gelince başını kaldır: havada mavi bir şey parlar, teknenin üstünden zıplayan alır.' }],
  npcsEn: [{ name: 'Marijke the Bridge Keeper', text: 'I have raised these bridges for thirty years; the barges pass, the cyclists wait. When the boat reaches the middle of the canal, look up: something blue gleams in the air, and whoever jumps from the boat takes it.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                   !                                    ',
      '                                                                        ',
      ' ?  n               F                                                   ',
      '#########,,,,,,,,,######---WWWWWWWWWWWWWWWWW#####,,,,,,,,,##,,,,,,,,,###',
      '#########WWWWWWWWW######WWWWWWWWWWWWWWWWWWWW#####WWWWWWWWW##WWWWWWWWW###',
      '#########WWWWWWWWW######WWWWWWWWWWWWWWWWWWWW#####WWWWWWWWW##WWWWWWWWW###',
      '########################################################################',
    ],
  ],
}
