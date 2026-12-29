import { talk, type Talk } from './types'

/** Kopenhag: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KOPENHAG: Record<string, Talk> = {
  'Pastacı Henrik': talk(
    ['Hej! Ben Henrik. Nyhavn’da sabahın beşinde fırını yakarım; ilk kanelsnegl çıkmadan kanalın kazları bile kapıya gelir.', 'Hej! I’m Henrik. I light my oven in Nyhavn at five in the morning; before the first kanelsnegl is out, even the canal’s geese are at the door.'],
    [
      [['Kanelsnegl neden “salyangoz”?', 'Why is a kanelsnegl called a “snail”?'], ['Hamur tarçınlı tereyağıyla sarılıp dilimlenir, kıvrımı bir kabuğa benzer. Danca “kanel” tarçın, “snegl” salyangoz demek; yani adı tarçınlı salyangoz.', 'The dough is rolled up with cinnamon butter and sliced, and the curl looks like a shell. In Danish “kanel” is cinnamon and “snegl” is snail, so the name is a cinnamon snail.']],
      [['Nyhavn’ın evleri neden renkli?', 'Why are the houses of Nyhavn coloured?'], ['Kanal boyunca sıralanan dar evler sarı, kırmızı, mavi boyanır; suya vuran renk fırının tezgâhına kadar gelir. Boya kabarınca her ev komşusundan ayrı bir renk seçer.', 'The narrow houses along the canal are painted yellow, red and blue; the colour on the water reaches the counter of the bakery. When the paint peels, each house picks a colour different from its neighbour’s.']],
      [['Pulu gerçekten sen mi sakladın?', 'Did you really hide the stamp yourself?'], ['Ben mi? Ben yalnız hamur saklarım, pul çatının gölgesinde kendiliğinden birikir. Yine de dibindeki karanlık aralığa bakan onu bulur.', 'Me? I only hide dough; stamps gather by themselves in the shade of the roof. Whoever looks into the dark gap at its foot will find it, though.']],
    ],
    [['Henrik’in sözü', 'Henrik’s saying'], ['Hamuru acele açan kıvrımı bozar; kanal da öyle, acele geçeni suya atar.', 'Whoever rolls dough in a hurry spoils the curl; the canal is the same and tips the hasty into the water.']],
  ),
  'Kuleci Ingrid Teyze': talk(
    ['Ben Ingrid. Rundetårn’ın kapısını her sabah ben açarım; rampada ayak sesi hiç eksik olmaz.', 'I’m Ingrid. I open the door of Rundetårn every morning; there is never a day without footsteps on the ramp.'],
    [
      [['Kulede neden merdiven yerine rampa var?', 'Why does the tower have a ramp instead of stairs?'], ['Kral IV. Christian kuleye ağır aletlerle çıkılabilsin istedi; rampa yedi buçuk tur atar, tepede gözlemevi bekler. Kırk basamak insanı yorar, rampa yormaz.', 'King Christian IV wanted the tower to be climbable with heavy instruments; the ramp winds seven and a half turns and the observatory waits at the top. Forty stairs wear you out; a ramp never does.']],
      [['Tepeden Copenhagen nasıl görünür?', 'How does Copenhagen look from the top?'], ['Bakır çatılar yeşile döner, kanallar gümüşe; Tivoli’nin dönme dolabı bir saat kadranı gibi görünür. Rüzgâr da bedava geliyor.', 'The copper roofs turn green and the canals silver; Tivoli’s Ferris wheel looks like a clock face. The wind comes free of charge.']],
      [['Bu bacaları kim yaptı?', 'Who built these shafts?'], ['Kule değil, yapının yanındaki dar sokaklar; evler yan yana sıkışınca aralarında baca gibi bir boşluk kalır. Çıkarken duvardan duvara bak, kendini yukarı bırak.', 'Not the tower but the narrow lanes next to it; when houses squeeze together a shaft is born between them. When you climb look from wall to wall and let yourself rise.']],
    ],
    [['Ingrid’in sözü', 'Ingrid’s saying'], ['Tepeye koşan hem nefesini hem manzarayı kaçırır; ritmini bul, ikisi de sana kalsın.', 'Whoever runs up loses both breath and view; find your rhythm and you keep the two.']],
  ),
}
