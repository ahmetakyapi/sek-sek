import { talk, type Talk } from './types'

/** Osmaniye: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_OSMANIYE: Record<string, Talk> = {
  'Fıstıkçı Kadriye Usta': talk(
    ['Hoş geldin {rol}! Kadriye derler bana; tavada kabuklu yer fıstığı kavururum, kokusu tarlaya kadar gider.', 'Welcome, {rol}! They call me Kadriye; I roast peanuts in their shells in this pan, and the smell carries all the way to the fields.'],
    [
      [['Fıstık neden toprağın altında büyür?', 'Why do peanuts grow under the ground?'], ['Çiçeği önce yerin üstünde açar, sonra sapı eğilip toprağa gömülür. Fıstık karanlıkta olgunlaşır; biz de güzün söküp güneşe sereriz.', 'Its flower opens above the ground first, then the stalk bends down and buries itself in the soil. The peanut ripens in the dark; in autumn we pull it up and spread it out in the sun.']],
      [['Bir avuç da bana düşer mi?', 'Is there a handful for me too?'], ['Düşer düşer! Ama kabuğunu tavama atarsan bir daha vermem, ona göre.', 'Of course there is! But if you throw the shells into my pan, that’s the last you get, mind you.']],
      [['Bu tezgâhı kaç yıldır kuruyorsun?', 'How many years have you kept this stall?'], ['Annemin elinden aldım, otuz yıl oldu. Tavanın sapı bile onun avucunun şeklini almış; ben yalnız ateşi harlıyorum.', 'I took it over from my mother, thirty years ago now. Even the pan’s handle has taken the shape of her palm; I only stoke the fire.']],
    ],
    [['Kızıl Toprak', 'Red Earth'], ['Kadriye Usta deftere yazdırdı: “Fıstık sabır ister; toprak vermeden sökersen içi boş çıkar.”', 'Master Kadriye had you write in the notebook: “The peanut wants patience; pull it up before the earth is ready and you’ll find it empty.”']],
  ),
  'Rehber Avni': talk(
    ['Selam yolcu! Ben Avni, Karatepe’de gezenlere kapı aslanlarını tanıtırım.', 'Hello, traveller! I’m Avni; I introduce visitors at Karatepe to the gate lions.'],
    [
      [['Taşlardaki yazı ne anlatıyor?', 'What does the writing on the stones say?'], ['Bey Azatiwada bu kaleyi kurduğunu, ovaya bolluk ve barış getirdiğini anlatıyor. Aynı sözler iki dilde yazılmış; biri öbürünü okumaya yardım etmiş.', 'Lord Azatiwada tells how he built this fortress and brought plenty and peace to the plain. The same words are written in two languages, and one helped scholars read the other.']],
      [['Aslanlar hiç kükrer mi?', 'Do the lions ever roar?'], ['Gece müze kapanınca bazen bir gürültü duyuyorum. Bekçi kedidir diyor; ben aslanın yerinde olmadığını gördüm ama kimseye söyleme!', 'Sometimes I hear a rumble at night after the museum closes. The watchman says it’s a cat; I saw a lion missing from its spot, but don’t tell anyone!']],
      [['Kazıyı kimler yaptı?', 'Who carried out the dig?'], ['Halet Çambel hoca ömrünü buraya verdi. Taşları taşımayalım, yerinde kalsın dedi; bu yüzden müze gökyüzünün altında.', 'Professor Halet Çambel gave her life to this place. She said let’s not move the stones, let them stay where they stand; that’s why the museum is under the open sky.']],
    ],
    [['İki Dilli Taş', 'The Bilingual Stone'], ['Avni deftere yazdırdı: “Bir dili bilmeyen öbürünün yanında durursa ikisini de öğrenir.”', 'Avni had you write in the notebook: “If one who doesn’t know a language stands beside another, they learn both.”']],
  ),
}
