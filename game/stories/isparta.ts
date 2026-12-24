import { talk, type Talk } from './types'

/** Isparta: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_ISPARTA: Record<string, Talk> = {
  'Gülcü Muzaffer Usta': talk(
    ['Hoş geldin {rol}! Gün doğmadan bahçedeydim; gül, sabah serinliğinde toplanır, yoksa kokusu uçar gider. Gel, şu kazanın başına otur.', 'Welcome, {rol}! I was in the garden before sunrise; roses are picked in the cool of dawn, otherwise their scent flies away. Come, sit by the still.'],
    [
      [['Gül yağı nasıl çıkıyor?', 'How do you get the oil out of roses?'], ['Yaprakları bakır kazanda suyla kaynatırız. Buhar borudan geçer, soğur, damla damla toplanır. Gül suyunun üstünde ince bir yağ yüzer; işte o. Tonlarca yapraktan bir avuç çıkar, onun için ona “sıvı altın” deriz.', 'We boil the petals with water in a copper still. The steam runs through the pipe, cools and collects drop by drop. A thin oil floats on the rosewater; that is it. Tons of petals give a handful, which is why we call it “liquid gold”.']],
      [['Hiç gül reçeli kaçırdınız mı?', 'Have you ever lost a jar of rose jam?'], ['Kaçırmak ne kelime, üç kavanoz kendi kendine yürüdü! Biri bahçe duvarına çıkmış, biri lavanta tepesine, biri ta Davraz’ın zirvesine. Reçel bile bu şehirde gezmeden duramıyor.', 'Lost? Three jars walked off on their own! One climbed the garden wall, one the lavender hill, one all the way to the summit of Davraz. Even jam cannot sit still in this city.']],
      [['Bu işi kimden öğrendiniz?', 'Who taught you this trade?'], ['Babamdan. İlk yıl bana kazanı bile göstermedi; yalnız gül topladım, dikenler ellerimi tanısın diye. “Gülü sevmeyen yağını alamaz” derdi. Haklıymış.', 'My father. The first year he did not even show me the still; I only picked roses, so the thorns would learn my hands. “Whoever does not love the rose cannot take its oil,” he used to say. He was right.']],
    ],
    [['Gülcünün Defteri', 'The Rose Grower’s Page'], ['Koku sabırla damlar. Defterine yaz: gül sabah toplanır, akşam damıtılır, yıllarca kokar. Isparta’da bir damla yağın içinde bütün bir bahçe saklıdır.', 'Scent drips with patience. Write it down: the rose is picked in the morning, distilled in the evening, and smells for years. In Isparta a single drop of oil hides a whole garden.']],
  ),
  'Lavantacı Necla Teyze': talk(
    ['Gel yavrum, mor tarlanın ortasında yorulmuşsundur. Şu lavanta keselerinden birini cebine koy; yol boyu kokar, yorgunluğu alır.', 'Come, dear, you must be tired in the middle of the purple field. Put one of these lavender sachets in your pocket; it smells all the way and takes the tiredness away.'],
    [
      [['Lavanta ne zaman açar?', 'When does the lavender bloom?'], ['Yaz ortasında. Temmuzda bütün Kuyucak mora keser, arılar dolaşır, gezginler fotoğraf çeker. Hasattan sonra demet demet kuruturuz, yağını da çıkarırız.', 'In midsummer. In July the whole of Kuyucak turns purple, the bees go round and travellers take photos. After the harvest we dry it in bunches and distil its oil too.']],
      [['Arılar sizi sokmuyor mu?', 'Don’t the bees sting you?'], ['Onlar lavantaya o kadar dalmış ki beni görmüyorlar bile! Biraz sarhoş gibiler, vızıldaya vızıldaya dolanıyorlar. Asıl dikkat etmen gereken vadideki yay; basınca seni tepeye fırlatır.', 'They are so lost in the lavender they do not even see me! They are a bit tipsy, buzzing round and round. What you really need to watch is the spring in the valley; step on it and it throws you up the hill.']],
      [['Köyü bu kadar güzel yapan ne?', 'What makes the village so lovely?'], ['Komşuluk. Tarlayı birlikte biçeriz, kurutmayı birlikte yaparız. Gelen gezgine çay, gidene bir kese lavanta. Burada kimse eli boş dönmez.', 'Neighbourliness. We reap the field together, dry it together. Tea for the traveller who arrives, a sachet of lavender for the one who leaves. Nobody goes home empty-handed here.']],
    ],
    [['Lavantanın Defteri', 'The Lavender’s Page'], ['Mor bir yaz kısa sürer. Defterine yaz: tarla bir ay çiçek açar, kesesi bir yıl kokar. Kuyucak’ta güzellik toplanır, saklanır, paylaşılır.', 'A purple summer is short. Write it down: the field blooms for a month, its sachet smells for a year. In Kuyucak beauty is gathered, kept and shared.']],
  ),
}
