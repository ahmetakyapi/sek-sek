import { talk, type Talk } from './types'

/** Bilecik: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BILECIK: Record<string, Talk> = {
  'Ayva Tatlıcısı Hanife Hanım': talk(
    ['Hoş geldin {rol}! Tencerede ayva kızarıyor, karanfil kokusu bütün Söğüt’e yayıldı. Otur bir tabak ye, kaymağını da esirgemem.', 'Welcome, {rol}! The quince is turning red in the pot and the scent of cloves has spread all over Söğüt. Sit down and eat a plate; I will not spare the clotted cream.'],
    [
      [['Ayva tatlısı neden kırmızı olur?', 'Why does quince dessert turn red?'], ['Sır çekirdekte! Ayvayı oyarsın, çekirdeklerini atmazsın, bir tülbente bağlayıp tencereye koyarsın. Kısık ateşte saatlerce pişince ayva yakut gibi kızarır.', 'The secret is in the seeds! You hollow out the quince but keep the seeds, tie them in a muslin cloth and put them in the pot. After hours on a low flame the quince turns red as a ruby.']],
      [['Ayvalar yola nasıl saçıldı?', 'How did the quinces get scattered along the road?'], ['Söğüt’ün yaşlı çınarı uyandı, dallarını bir silkeledi, sepetim havaya uçtu! Yorulup yaprakları sarkınca tepesine bas, belki aklı başına gelir.', 'The old plane tree of Söğüt woke up and shook its branches, and my basket flew into the air! When it tires and its leaves droop, stomp its crown; maybe it will come to its senses.']],
      [['Söğüt’te bu işi kimden öğrendin?', 'Who taught you this craft in Söğüt?'], ['Kayınvalidemden. Her eylül şenlikte obalara tatlı taşırdık; o tencereyi karıştırır, ben tabak dizerdim. Şimdi tencere bende, tabakları torunum diziyor.', 'My mother-in-law. Every September at the festival we carried dessert to the camps; she stirred the pot and I laid out the plates. Now the pot is mine and my grandchild lays out the plates.']],
    ],
    [['Tatlıcının Defteri', 'The Dessert Maker’s Page'], ['Ayva sert meyvedir, sabırla yumuşar. Defterine yaz: Söğüt’te tatlı, kısık ateşte ve uzun sohbette pişer.', 'Quince is a hard fruit; it softens with patience. Write it down: in Söğüt, dessert cooks on a low flame and through a long chat.']],
  ),
  'Bahçıvan Arslan Amca': talk(
    ['Gel evlat, gel! Şu dallara bak, ayvalar sapsarı, her biri yumruk kadar. Osmaneli’nin toprağı Sakarya’nın suyunu içer, meyvesi ondan böyle kokar.', 'Come along, come! Look at these branches: the quinces are golden yellow, each as big as a fist. The soil of Osmaneli drinks the water of the Sakarya; that is why its fruit smells like this.'],
    [
      [['Ayva ne zaman toplanır?', 'When are quinces picked?'], ['Ekimde, sonbahar serinliği gelince. Tüyü kolay silinir hâle gelince olgundur. Çok bekletirsen kuşlar senden önce davranır.', 'In October, when the autumn chill arrives. It is ripe once its fuzz rubs off easily. Wait too long and the birds get there before you.']],
      [['Bu sergiler merdiven mi, raf mı?', 'Are these racks a ladder or a shelf?'], ['İkisi de! Ayvayı üstünde kuruturuz, ben de üstüne çıkıp en tepedeki dalı budarım. Belim ağrıyınca torunlar tırmanıyor, onlar benden çevik.', 'Both! We dry the quinces on them, and I climb up to prune the highest branch. When my back aches the grandchildren climb; they are nimbler than me.']],
      [['Kaç yıldır bu bahçedesin?', 'How many years have you been in this orchard?'], ['Elli yılı geçti. Babamın diktiği ağaçlar hâlâ meyve veriyor, benim diktiklerimi torunlarım toplayacak. Bahçe insandan uzun yaşar, evlat.', 'Over fifty years. The trees my father planted still bear fruit, and my grandchildren will pick the ones I planted. An orchard outlives its people, child.']],
    ],
    [['Bahçıvanın Defteri', 'The Gardener’s Page'], ['Ağaç diken gölgesinde oturmayı beklemez. Defterine yaz: Osmaneli’de her ayva, bir öncekinin emeğidir.', 'Whoever plants a tree does not expect to sit in its shade. Write it down: in Osmaneli every quince is the labour of the one before.']],
  ),
}
