import type { Prelude } from './types'

/**
 * Reichstag kubbesi: cam kubbenin iki sarmal rampası ve ortadaki ayna koni (evren kapısı 0, güneş taşı (, gölge taşı )).
 * Gün (realm 0) gündüzdür, Gölge (realm 1) gecedir. Meydan yolu gündüzde başlar.
 *  1. Girişteki kapıdan geçen geceye düşer, gündüzün çıkış rampası (güneş taşı) hayalet olur: kapının üstünden atla
 *     (ya da geri geçip üstünden atla). Rampadan koninin tepesindeki seyir terasına çık; bayrak orada (gündüzde alınır).
 *  2. Terastaki kapıdan geçince gece olur, iniş rampası (gölge taşı) belirir; dikenli meclis çukurunun ortasındaki ayağın
 *     üstündeki kapı yeniden gündüze döndürür, son güneş taşı basamağından karşı kıyıya. Kapının üstünden atlayan düşer.
 *  Nazar boncuğu: giriş kapısının solundaki gece merdiveninin tepesinde. Kapıdan geçip gece olunca geri dönerken kapının
 *  üstünden atla (gecede kal), merdivenden çık; inince kapıdan yürüyerek geç: gündüz olur, rampa belirir.
 * Ayna koni asılıdır, altından yürünür; aradaki boşluklar dash'li zıplayışla aşılmaz (terastan ayağa 11 karo).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Reichstag kubbesi: kapıdan geçince gündüz ile gece yer değiştirir. Güneş taşı gündüz, gölge taşı gece katıdır; kapının üstünden atlarsan değişmez. Gündüz yukarı, gece aşağı.'],
  hintsEn: ['The Reichstag dome: pass through a gate and day and night swap. Sun stones are solid by day, shadow stones by night; jump over a gate and nothing changes. Climb by day, come down by night.'],
  npcs: [{ name: 'Kubbe Rehberi Hilde', look: 'ky1bgKg', text: 'Guten Tag! Ortadaki ayna koni gündüz güneşi aşağıdaki meclis salonuna indirir; gece salonun ışığı kubbeden dışarı vurur. Gündüz rampasına çıkmak için girişteki kapının üstünden atla. Kapıdan geçip gece olunca soluna bak: gecenin merdiveni bir göze çıkar; dönerken yine kapının üstünden atla.' }],
  npcsEn: [{ name: 'Hilde the Dome Guide', text: 'Guten Tag! By day, the mirrored cone in the middle sends sunlight down into the debating chamber; at night the chamber’s light shines out through the dome. To climb the day ramp, jump over the gate at the entrance. Walk through it and, once it is night, look to your left: the night stair leads up to an eye; on the way back, jump over the gate again.' }],
  chunks: [
    [
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                             F    0                                   ',
      '                           ###########                                ',
      '                     ((((  ###########                                ',
      '                            #########  ))))                           ',
      '               ((((         #########                                 ',
      '                             #######        ))))                      ',
      '       !            ((((     #######              0                   ',
      '                              #####              ##                   ',
      '      )))     ((((            #####              ##                   ',
      '                               ###               ## ((((              ',
      '  )))              ((((                          ##                   ',
      '                                                 ##                   ',
      '      ))     ((((                                ##                   ',
      ' ?  n ))  0  ((((                                ##                   ',
      '######################################           ##      #############',
      '######################################^^^^^^^^^^^##^^^^^^#############',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
