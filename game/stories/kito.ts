import { talk, type Talk } from './types'

/** Kito: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KITO: Record<string, Talk> = {
  'Topaççı Don Segundo': talk(
    ['Ben Segundo. La Ronda’da topaç yontarım; bu sokakta kimin kapısını çalsan içeriden bir talaş kokusu gelir.', 'I’m Segundo. I carve spinning tops on La Ronda; knock on any door in this street and you will smell wood shavings.'],
    [
      [['İyi bir topaç hangi ağaçtan olur?', 'Which wood makes a good top?'], ['Sert ve kuru olanından. Ucundaki çiviyi tam ortaya çakarsan dakikalarca uyur; biz dönerken hiç kımıldamayan topaca “uyuyor” deriz.', 'A hard, dry one. Set the nail dead centre and it will sleep for minutes; that is what we say when a top spins without moving at all.']],
      [['Çatıdan geçenlere topaç mı atıyorsun?', 'Are you throwing tops at people on the roof?'], ['Atmıyorum, deniyorum! Çatı düz, sokak yokuş. Sesini duyunca bir zıpla, topaç altından geçer; ikimiz de kimseye söylemeyiz.', 'I am not throwing, I am testing! The roof is flat, the street is steep. Hop when you hear one and it rolls under you; neither of us needs to mention it.']],
      [['Bu sokağı ayakta tutan ne?', 'What keeps this street alive?'], ['Kapısını açık bırakan ustalar. Şapkacı, tenekeci, şekerci… Biri kapanırsa öbürü onun aletini saklar, belki bir çırak gelir diye.', 'Craftsmen who leave their doors open. The hatter, the tinsmith, the candy maker… When one closes, another keeps his tools, in case an apprentice turns up.']],
    ],
    [['Segundo’nun sayısı', 'Segundo’s count'], ['Topaç da insan da ortasını bulunca ayakta kalır. Dünyanın ortasında yaşayan bunu erken öğrenir.', 'A top and a person both stay upright once they find their centre. Live in the middle of the world and you learn that early.']],
  ),
  'Masalcı Doña Marlene': talk(
    ['Ben Marlene. San Francisco’nun merdivenlerinde masal anlatırım; güvercinler ezbere bilir, sen ilk kez duyacaksın.', 'I’m Marlene. I tell tales on the steps of San Francisco; the pigeons know them by heart, but you will be hearing them for the first time.'],
    [
      [['Cantuña şeytanı nasıl kandırmış?', 'How did Cantuña fool the devil?'], ['Şafak sökerken avlu bitti sanılmış. Cantuña eğilip duvardaki boşluğu göstermiş: tek bir taş yok! Söz “tamamı” diyordu, tamam olmayınca söz de düşmüş.', 'At dawn everyone thought the courtyard was done. Cantuña bent down and pointed to a gap in the wall: one stone was missing! The deal said “all of it”, and all of it there was not.']],
      [['Eksik taş cebinde olmasın?', 'Could the missing stone be in your pocket?'], ['Her çocuk bunu sorar, ben de her seferinde ceplerimi boşaltırım: iki şeker, bir düğme, bir bilet. Taşı arayan mahzene insin, orada yerini nöbet tutan biri doldurur.', 'Every child asks, and every time I empty my pockets: two sweets, a button, a ticket. If you want the stone, go down to the crypt; someone on guard duty fills its place there.']],
      [['Bu masalı sana kim emanet etti?', 'Who entrusted this tale to you?'], ['Babaannem, bu merdivenin üçüncü basamağında. “Sonunu değiştirme, ama her gün başka bir yerinde sus” dedi. Dinleyen o sessizlikte kendi taşını arar.', 'My grandmother, on the third step of these stairs. “Never change the ending,” she said, “but pause in a different place each day.” In that silence each listener looks for a stone of their own.']],
    ],
    [['Marlene’nin sustuğu yer', 'Where Marlene pauses'], ['Bir işi güzel yapan bazen eksik bırakılan taştır: oradan içeri ışık girer.', 'Sometimes it is the stone left out that makes a work beautiful: that is where the light gets in.']],
  ),
}
