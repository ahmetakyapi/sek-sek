import { talk, type Talk } from './types'

/** Vancouver: Hikâye Gezisi konuşmaları (ad levels.ts ile aynı). */
export const STORY_VANCOUVER: Record<string, Talk> = {
  'Saatçi Silas': talk(
    ['Merhaba, ben Silas. Gastown’da saat onarırım; dükkânımın önündeki buhar saati her çeyrekte öter, ben de ona göre mola veririm.', 'Hello, I’m Silas. I repair clocks in Gastown; the steam clock outside my shop whistles every quarter hour, and I take my breaks by it.'],
    [
      [['Buhar saati nasıl çalışır?', 'How does the steam clock work?'], ['Buharı şehrin ısıtma şebekesinden gelir; düdükleri çeyrekte bir öter. Dışı eski görünür ama 1977’de kuruldu: yeni bir saat, eski zaman havasında.', 'Its steam comes from the city’s heating network and its whistles sound each quarter hour. It looks old, but it was built in 1977: a new clock with an old charm.']],
      [['Hiç geç kaldın mı?', 'Have you ever been late?'], ['Saatçiyim, geç kalmam; ama müşterim saati bekletir, ben de çayımı. Dakikalar bizi bekler, biz onları değil.', 'I’m a clockmaker, I’m never late; but customers keep clocks waiting and I keep my tea waiting. The minutes wait for us, we don’t wait for them.']],
      [['Saat işçiliğinden ne öğrendin?', 'What has clockmaking taught you?'], ['Sabrı. Küçük bir dişli yanlış oturursa bütün saat şaşar; yani acele eden iki kez çalışır.', 'Patience. If one small gear sits wrong the whole clock goes astray; whoever hurries does the job twice.']],
    ],
    [['Silas’ın Sayfası', 'Silas’s Page'], ['Ritmi tutan, taşı değil sayıyı izler: buhar saati bir kez öter, sen iki kez bak.', 'Whoever keeps the rhythm watches the count, not the stone: the steam clock whistles once, you look twice.']],
  ),
  'Rıhtım Teyzesi Odette': talk(
    ['Günaydın! Ben Odette. Coal Harbour’da her sabah iskelede çay demler, deniz uçaklarının kalkışını sayarım.', 'Good morning! I’m Odette. Every morning on the Coal Harbour dock I brew tea and count the seaplanes taking off.'],
    [
      [['Deniz uçakları nereye gidiyor?', 'Where do the seaplanes go?'], ['Adalara, kıyıdaki kasabalara, bazen yalnız bir öğle yemeğine. Pist yok, su var: altlarındaki dubalarla suya konarlar.', 'To islands, to coastal towns, sometimes just to lunch. No runway, only water: their floats settle on it like buoys.']],
      [['Çay soğursa ne yaparsın?', 'What do you do if your tea goes cold?'], ['Uçak kalkarken sular dalgalanır, fincan sallanır; ben de yeniden demlerim. Rıhtımda soğuyan çay diye bir şey yok, bitmeyen çay var.', 'When a plane leaves the water ripples and the cup rocks; I just brew again. On the dock there is no such thing as cold tea, only tea that never runs out.']],
      [['Tekneyle ilgili bir tavsiye?', 'Any advice about the boat?'], ['Üstüne basınca hemen kalkmaz, durağa dönmesi de uzun sürer. Bir kez bin, bir kez in; sabırlı olan karşıya varır.', 'It doesn’t leave the moment you step on, and it takes a while to come back. Board once, step off once; the patient reach the far shore.']],
    ],
    [['Odette’in Sayfası', 'Odette’s Page'], ['Rıhtımda en güzel an, uçağın sudan ayrıldığı andır: önce hız alır, sonra havalanır. Tahterevallide de öyle yap.', 'The best moment on the dock is when the plane leaves the water: first it gathers speed, then it lifts. Do the same on the seesaw.']],
  ),
}
