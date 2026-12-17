import { talk, type Talk } from './types'

/** New Orleans: ilk iki şehir insanının Hikâye Gezisi konuşması. (ad levels.ts ile aynı). */
export const STORY_NEWORLEANS: Record<string, Talk> = {
  'Trompetçi Satchel Usta': talk(
    ['Hey, cher! Ben Satchel. Bourbon Sokağı’nda otuz yıldır trompet çalarım; dudağım sert, kalbim yumuşaktır.', 'Hey, cher! I’m Satchel. I’ve played trumpet on Bourbon Street for thirty years; my lip is hard, my heart is soft.'],
    [
      [['Caz nasıl başladı?', 'How did jazz begin?'], ['Bu şehirde bando, blues ve kilise şarkıları aynı sokakta karşılaştı. Kimse “caz yapalım” demedi; herkes herkesi dinledi, caz kendiliğinden doğdu.', 'In this city brass bands, blues and church songs met on the same street. Nobody said “let’s make jazz”; everyone listened to everyone and jazz was born by itself.']],
      [['Bir trompet çalmak zor mu?', 'Is it hard to play a trumpet?'], ['İlk yıl komşular kapıyı kapatır! İkinci yıl pencereyi açarlar. Üçüncü yıl dinlemeye gelirler.', 'The first year the neighbours close the door! The second year they open the window. The third year they come to listen.']],
      [['Sokak neden hiç susmaz?', 'Why is the street never quiet?'], ['Burada sessizlik bir arada çalmaktır. Biri durunca öbürü başlar; bu yüzden sokak hep birinin sırasıdır.', 'Here silence means taking turns. When one stops another starts; that is why the street is always somebody’s turn.']],
    ],
    [['Satchel’in sözü', 'Satchel’s saying'], ['Notayı kaçırırsan üzülme; ritim seni bir sonraki vuruşta yine bekler.', 'If you miss a note, do not mourn; the rhythm waits for you on the next beat.']],
  ),
  'Tramvaycı Nadine Teyze': talk(
    ['Ben Nadine. St. Charles hattında kırk yıldır çan çalarım; yeşil vagon benim ikinci evim.', 'I’m Nadine. I’ve rung the bell on the St. Charles line for forty years; the green car is my second home.'],
    [
      [['Tramvay neden bu kadar yavaş?', 'Why is the streetcar so slow?'], ['Evlerin verandalarına bakasın diye! Hızlı giden yolu görür, yavaş giden şehri.', 'So you can look at the porches! The fast see the road, the slow see the city.']],
      [['Hiç yolcu unuttunuz mu?', 'Have you ever forgotten a passenger?'], ['Bir keresinde adamın biri uyumuş, üç tur attık. Çanı çalınca uyandı, “Hâlâ burada mıyım?” dedi.', 'Once a man fell asleep and we did three rounds. When I rang the bell he woke and said, “Am I still here?”']],
      [['Hat ne kadar eski?', 'How old is the line?'], ['1835’ten beri çalışır; çok sürücü gelip geçti, çan aynı kaldı.', 'It has run since 1835; many drivers have come and gone, the bell stayed the same.']],
    ],
    [['Nadine’in öğüdü', 'Nadine’s advice'], ['Tramvay bir kez çalar, bir kez gider; sen binmeden önce hazır ol, bindikten sonra rahat ol.', 'The streetcar rings once and goes once; be ready before you board, relax once you are on.']],
  ),
}
