import { talk, type Talk } from './types'

/** Selanik: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SELANIK: Record<string, Talk> = {
  'Bougatsacı Stelios': talk(
    ['Kalimera {rol}! Ben Stelios. Hamuru öyle ince açarım ki arkasından denizi görürsün.', 'Kalimera, {rol}! I’m Stelios. I stretch the dough so thin that you can see the sea through it.'],
    [
      [['Kremalı mı, peynirli mi?', 'Custard or cheese?'], ['Thessaloniki’de bu soru aileleri böler. Bizim evde babam peynirli yerdi, annem kremalı. Ben ikisini de satarım, barış öyle sağlandı.', 'In this city that question splits families. My father ate cheese, my mother custard. I sell both; that is how we made peace.']],
      [['Rüzgârda hamur açılır mı?', 'Can you stretch dough in the wind?'], ['Bir kez denedim. Hamur karşı kaldırıma kondu, bir amca onu çarşaf sanıp katladı.', 'I tried it once. The dough landed on the pavement opposite, and an old man folded it up like a bedsheet.']],
      [['Kaçta kalkıyorsunuz?', 'What time do you get up?'], ['Üçte. Fırın yanarken sokakta kimse olmaz, bir de temizlikçi Anna. İlk tepsinin ilk dilimi otuz yıldır onundur.', 'At three. When the oven is lit there is nobody in the street but Anna, who sweeps it. The first slice of the first tray has been hers for thirty years.']],
    ],
    [['Stelios’un tezgâhı', 'Stelios’s counter'], ['İnce hamur aceleyi sevmez. Yavaş açarsan yırtılmaz, uzar.', 'Thin dough does not like haste. Stretch it slowly and it will not tear; it will grow.']],
  ),
  'Kule Rehberi Kyriaki': talk(
    ['Hoş geldin {rol}. Ben Kyriaki. Bu kuleyi günde dört kez çıkarım, saymayı bıraktığımdan beri yorulmuyorum.', 'Welcome, {rol}. I’m Kyriaki. I climb this tower four times a day, and since I stopped counting I no longer get tired.'],
    [
      [['Kule beyaz değil ki?', 'But the tower isn’t white?'], ['Bir zamanlar badanalıydı, adı o günden kaldı. Yağmur boyayı aldı, adı alamadı.', 'It was whitewashed once, and the name stayed from those days. The rain took the paint, but it could not take the name.']],
      [['İçeride kaybolan oluyor mu?', 'Does anyone get lost inside?'], ['Tek yol var, dönüp duruyor. Yine de geçen hafta bir bey üç kez aynı pencereden bana selam verdi.', 'There is one way and it goes round. Still, last week a gentleman greeted me three times from the same window.']],
      [['En sevdiğiniz kat hangisi?', 'Which floor is your favourite?'], ['Tepeden bir önceki. Rüzgârı duyarsın ama henüz görmezsin. Kızım ilk adımlarını orada, o rampada attı.', 'The one below the top. You hear the wind but you cannot see it yet. My daughter took her first steps there, on that ramp.']],
    ],
    [['Kyriaki’nin rampası', 'Kyriaki’s ramp'], ['Döne döne çıkan, aynı manzarayı her seferinde biraz daha yukarıdan görür.', 'Whoever climbs in circles sees the same view, each time from a little higher.']],
  ),
}
