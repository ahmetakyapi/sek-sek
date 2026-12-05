import { talk, type Talk } from './types'

/** Yozgat: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_YOZGAT: Record<string, Talk> = {
  'Aşçı Kezban Usta': talk(
    ['Hoş geldin {rol}! Kazanın başında kırk yıldır arabaşı karıştırırım; kışın Yozgat’ta hangi sofraya otursan benim çorbamın kokusu gelir.', 'Welcome, {rol}! I have been stirring arabaşı by the pot for forty years; in a Yozgat winter, whichever table you sit at, you smell my soup.'],
    [
      [['Hamuru neden çiğnemiyorsunuz?', 'Why don’t you chew the dough?'], ['Hamur sıcak çorbaya batınca kayar gider; çiğnersen tadı kaçar derler. Bizde hamuru yutmadan konuşan ilk lafı kaybeder.', 'Once the dough is dipped in the hot soup, it slides right down; chew it and the taste is gone, they say. Here, whoever talks before swallowing loses the first word.']],
      [['Bu çorba bu kadar acıyken nasıl içiliyor?', 'How do you drink soup this spicy?'], ['Acısı kışı kovmak için! Bozkırın ayazında bir kâse içen paltosunu çıkarır, iki kâse içen türkü söyler.', 'The spice is there to chase off the winter! In the steppe frost, one bowl and you take off your coat, two bowls and you start singing.']],
      [['Arabaşını kimden öğrendiniz?', 'Who taught you to make arabaşı?'], ['Anneannemden. Kış gecelerinde konu komşu toplanır, sırayla bir evde arabaşı pişerdi. Kazanı o karıştırır, ben kâseleri dizerdim.', 'From my grandmother. On winter nights the neighbours gathered and arabaşı was cooked in a different house each time. She stirred the pot and I set out the bowls.']],
    ],
    [['Aşçının Sözü', 'The Cook’s Saying'], ['Yaz bakalım: “Arabaşı kalabalıkla pişer; tek kâse soğur, on kâse ısıtır.” Yolun açık olsun, içine sıcak bir şey koy.', 'Write this: “Arabaşı is cooked for a crowd; one bowl grows cold, ten bowls keep you warm.” May your road be open, and keep something warm inside you.']],
  ),
  'Kazıcı Bekir': talk(
    ['Selam! Mala ile fırça benden sorulur. Kerkenes’in tepesinde, toprağın altında yanmış bir kent arıyoruz; her yaz biraz daha buluyoruz.', 'Hello! Trowel and brush are my department. On top of Kerkenes we search for a burned city under the soil; every summer we find a little more.'],
    [
      [['Bu kent neden yanmış?', 'Why did this city burn?'], ['Kesin bilen yok. Kent kurulduktan birkaç kuşak sonra büyük bir yangınla yıkılmış, kimse geri dönmemiş. Biz de külün içinden hikâyeyi okumaya çalışıyoruz.', 'Nobody knows for sure. A few generations after it was founded, a great fire destroyed it and nobody ever came back. We try to read the story out of the ashes.']],
      [['Hiç altın buldunuz mu?', 'Have you ever found gold?'], ['Bulduğum en değerli şey bir çömlek kırığı! Ama arkadaşlar yine de her akşam “Bugün hazine var mı?” diye sorar; ben de “Toz var, bol bol” derim.', 'The most precious thing I have found is a pottery shard! But every evening my friends still ask “Any treasure today?”, and I say “Dust, plenty of it.”']],
      [['Bu işte en çok neyi seviyorsunuz?', 'What do you love most about this work?'], ['Bir taşı kaldırıp iki buçuk bin yıl önce birinin bıraktığı ayak izini görmeyi. O an insan yalnız olmadığını anlıyor.', 'Lifting a stone and seeing a footprint someone left two and a half thousand years ago. In that moment you realise you are not alone.']],
    ],
    [['Kazıcının Öğüdü', 'The Digger’s Advice'], ['Yaz: “Acele eden kırar, sabreden bulur.” Toprak da yol da aynıdır; yavaş kazarsan çok görürsün.', 'Write: “Whoever hurries breaks things; whoever is patient finds them.” Soil and road are the same; dig slowly and you see a lot.']],
  ),
}
