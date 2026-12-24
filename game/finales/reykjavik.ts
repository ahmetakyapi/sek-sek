import type { Prelude } from './types'

/**
 * Aurora Salonu: kuzey ışıklarının altında iki evren (evren kapısı 0; Gün = güneş taşı (, Gölge = gece taşı )). Gayzer
 * sıcak havayla (V) seni yukarıdaki kapılara taşır. Taşın hangi evrende katı olduğuna bakmak, hangi kapıya girip
 * hangisinin üstünden atlayacağını seçmek gerekir. Meydan yolu Gün Evreni'nde başlar.
 *  1. Birinci gayzer seni basamaktaki kapıya çıkarır: kapıdan geçince Gölge olur, Gün taşından duvar hayalet gibi çözülür.
 *  2. Dikenli çukurda gece taşlarıyla ilk adaya; adadaki kapı Gün'ü getirir ve güneş taşları katılaşır. İkinci adanın
 *     kapısı tuzak: girersen Gölge döner, güneş taşları çözülür; üstünden atla. Bayraklar ikisinde de evreni saklar.
 *  3. İkinci gayzerin kapısı Gölge'yi getirir, güneş taşından duvar açılır. Sonda üçüncü gayzer.
 *  Nazar boncuğu: üçüncü gayzerin ucundaki basamakta (kuzey ışığı gibi parlar).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Aurora Salonu: evren kapısından geçince Gün Evreni ile Gölge Evreni yer değiştirir. Güneş taşı yalnız Gün’de, gölge taşı yalnız Gölge’de katıdır; kapının üstünden atlarsan evren dönmez. Önce taşlara bak, sonra kapıdan geç. Gayzer seni kapıya taşır.'],
  hintsEn: ['The Aurora Hall: pass a realm gate and the Sun Realm and the Shadow Realm swap. Sun stones are solid only in the Sun, shadow stones only in the Shadow; jump over a gate and the realm stays as it is. Look at the stones first, then pass the gate. The geyser carries you up to it.'],
  npcs: [{ name: 'Gözcü Katla', look: 'kg1vaQ', text: 'Kuzey ışıkları kışın gökte yeşil perde gibi dalgalanır; bu salonda yerin buharı onları taklit eder. İlk gayzer seni kapıya çıkarır: gölge taşları yalnız karanlıkta durur. Adadaki ilk kapı gündüzü getirir, ikincisi tuzak: onun üstünden atla, yoksa taşlar çözülür. Son gayzerin ucunda mavi bir boncuk parlıyor; yukarı bak.' }],
  npcsEn: [{ name: 'Katla the Watcher', text: 'In winter the northern lights ripple across the sky like a green curtain; in this hall the steam from the ground imitates them. The first geyser lifts you to the gate: shadow stones hold only in the dark. The first gate on the island brings back the day, the second is a trap: jump over it or the stones melt away. A blue bead glints at the tip of the last geyser; look up.' }],
  chunks: [
    [
      '              (                                          (              ',
      '              (                                          (              ',
      '              (                                          (              ',
      '              (                                          (              ',
      '              (                                          (              ',
      '              (                                          (              ',
      '              (                                          (     VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      '      VVV     (                                    VVV   (     VVV  !   ',
      '      VVV  0  (                                    VVV 0 (     VVV####  ',
      '      VVV#####(###                                 VVV###(###  VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      '      VVV     (                                    VVV   (     VVV      ',
      ' ?  n VVV     (            F0           F0         VVV   (   F VVV      ',
      '#####################  ))  ###  ((  ((  ###  ((  #######################',
      '#####################                            #######################',
      '#####################^^^^^^^^^^^^^^^^^^^^^^^^^^^^#######################',
      '########################################################################',
    ],
  ],
}
