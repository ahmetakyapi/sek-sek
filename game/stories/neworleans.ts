import { talk, type Talk } from './types'

/** New Orleans: ilk iki şehir insanının Hikâye Gezisi konuşması. (ad levels.ts ile aynı). */
export const STORY_NEWORLEANS: Record<string, Talk> = {
  'Trompetçi Satchel Usta': talk(
    ['Hey, cher! Ben Satchel. Bourbon Sokağı’nda otuz yıldır trompet çalarım; dudağım sert, kalbim yumuşaktır.', 'Hey, cher! I’m Satchel. I’ve played trumpet on Bourbon Street for thirty years; my lip is hard, my heart is soft.'],
    [
      [['Caz nasıl başladı?', 'How did jazz begin?'], ['Cazı bu şehrin siyah müzisyenleri yarattı: Congo Meydanı’nın ritimlerini, bandoyu, blues’u ve kilise şarkılarını aynı sokakta buluşturdular. Herkes birbirini dinledi, caz böyle doğdu.', 'The Black musicians of this city made it: they brought the rhythms of Congo Square, brass bands, blues and church songs together on the same street. Everyone listened to everyone, and that is how jazz was born.']],
      [['Trompet çalmak zor mu?', 'Is the trumpet hard to play?'], ['İlk yıl komşular kapıyı kapatır! İkinci yıl pencereyi açarlar. Üçüncü yıl dinlemeye gelirler.', 'The first year the neighbours close the door! The second year they open the window. The third year they come to listen.']],
      [['Sokak neden hiç susmaz?', 'Why is the street never quiet?'], ['Biri durunca öbürü başlar; bu sokakta sıra hep birindedir.', 'When one stops another starts; on this street it is always somebody’s turn.']],
    ],
    [['Satchel’in sözü', 'Satchel’s saying'], ['Notayı kaçırırsan üzülme; ritim seni bir sonraki vuruşta yine bekler.', 'If you miss a note, do not mourn; the rhythm waits for you on the next beat.']],
  ),
  'Tramvaycı Nadine Teyze': talk(
    ['Ben Nadine. St. Charles hattının çanı bende; yeşil vagon benim ikinci evim.', 'I’m Nadine. I ring the bell on the St. Charles line; the green car is my second home.'],
    [
      [['Tramvay neden bu kadar yavaş?', 'Why is the streetcar so slow?'], ['Evlerin verandalarına bakasın diye! Hızlı giden yolu görür, yavaş giden şehri.', 'So you can look at the porches! The fast see the road, the slow see the city.']],
      [['Hiç yolcu unuttunuz mu?', 'Have you ever forgotten a passenger?'], ['Bir keresinde adamın biri uyumuş, üç tur attık. Çanı çalınca uyandı, “Hâlâ burada mıyım?” dedi.', 'Once a man fell asleep and we did three rounds. When I rang the bell he woke and said, “Am I still here?”']],
      [['Hat ne kadar eski?', 'How old is the line?'], ['1835’ten beri çalışır; çok sürücü gelip geçti, çan aynı kaldı.', 'It has run since 1835; many drivers have come and gone, the bell stayed the same.']],
    ],
    [['Nadine’in öğüdü', 'Nadine’s advice'], ['Tramvay bir kez çalar, bir kez gider; sen binmeden önce hazır ol, bindikten sonra rahat ol.', 'The streetcar rings once and goes once; be ready before you board, relax once you are on.']],
  ),
}
