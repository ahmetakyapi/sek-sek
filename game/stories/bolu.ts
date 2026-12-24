import { talk, type Talk } from './types'

/** Bolu: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BOLU: Record<string, Talk> = {
  'Aşçı Kadri Usta': talk(
    ['Hoş geldin {rol}, ocak yeni yandı! Mengen’den geliyorum, oranın çocukları kepçeyle doğar derler. Otur şöyle, bir tas sıcak çorba içmeden yola çıkmak yok.', 'Welcome, {rol}, the stove has just been lit! I come from Mengen; they say children there are born holding a ladle. Sit down, nobody leaves before a bowl of hot soup.'],
    [
      [['Mengen neden aşçılarıyla ünlü?', 'Why is Mengen famous for its cooks?'], ['Yüzyıllardır Mengen’in gençleri saray mutfaklarına, konaklara, sonra dünyanın dört bir yanına aşçı olarak gitti. Usta çırağına öğretti, çırak usta oldu. Her yıl Mengen’de aşçılar şenliği yapılır, bütün kazanlar meydana çıkar.', 'For centuries the young people of Mengen went off as cooks to palace kitchens, mansions and then all over the world. The master taught the apprentice, and the apprentice became a master. Every year Mengen holds a cooks’ festival and every cauldron comes out to the square.']],
      [['Hiç yemeğin tuzunu kaçırdınız mı?', 'Has a dish ever got away from you?'], ['Ben tuzu kaçırmam ama Gümüş Yeleli At kaçtı! Meydanda kişneyip duruyor, Köroğlu’nu arıyor. Önce toslar, sonra sıçrar, sonra gökten dalar. Soluk soluğa kalıp başını eğince sırtına basarsın, sakinleşir.', 'No dish ever gets away from me, but the Silver-Maned Steed did! It stands neighing in the square, looking for Köroğlu. First it charges, then it leaps, then it dives from the sky. When it is out of breath and lowers its head, stomp its back and it calms down.']],
      [['Aşçılığı size kim öğretti?', 'Who taught you to cook?'], ['Rahmetli ustam, kepçeyi elime ilk verdiğinde “Önce soğanı ağlamadan doğra” demişti. Üç yıl soğan doğradım! Şimdi bir bakışta tencerenin ne istediğini anlarım.', 'My late master, the first time he handed me the ladle, said: “First learn to chop onions without crying.” I chopped onions for three years! Now I can tell at a glance what a pot needs.']],
    ],
    [['Aşçının Defteri', 'The Cook’s Page'], ['Sofra paylaşınca bereketlenir. Defterine yaz: aceleyle pişen yemek doyurur, sabırla pişen yemek gönlü ısıtır. Bolu’da her ocak bir misafir bekler.', 'A table grows rich when it is shared. Write it down: food cooked in a hurry fills you, food cooked with patience warms the heart. In Bolu every stove is waiting for a guest.']],
  ),
  'Ormancı Leman Abla': talk(
    ['Sessiz yürü, sincabı ürkütme! Bu ormanın her ağacını tanırım; kayın, göknar, sarıçam. Gel, sana Yedigöller’e giden patikayı göstereyim.', 'Walk softly, don’t startle the squirrel! I know every tree in this forest: beech, fir, Scots pine. Come, let me show you the path to the Seven Lakes.'],
    [
      [['Yedigöller nasıl oluşmuş?', 'How were the Seven Lakes formed?'], ['Dağdan kopan topraklar dereyi basamak basamak tıkamış; her basamağın ardında bir göl birikmiş. Göller birbirine çağlayanla bağlanır, sonbaharda yapraklar suya düşünce her biri başka renge döner.', 'Earth that slid off the mountain dammed the stream step by step, and a lake gathered behind each step. The lakes are linked by little falls, and in autumn, when the leaves fall, each one turns a different colour.']],
      [['Göle dalınca hiç balık gördün mü?', 'Have you ever seen fish when diving into the lake?'], ['Gördüm de ne gördüm, bir alabalık bana göz kırptı! Suda uzun kalma ama, nefesin bitmeden yüzeye çık. Göller derindir, dibinde parlayan bir şey görürsen sakin sakin in.', 'Did I ever! A trout winked at me! Don’t stay under too long though; come up before your breath runs out. The lakes are deep; if you see something glinting at the bottom, go down calmly.']],
      [['Ormanın en sevdiğin hâli hangisi?', 'What is your favourite season in the forest?'], ['Sonbahar. Kayınlar sarıya, kızıla döner; sanki biri dağın üstüne kına yakmış. Sisli sabahlarda geyik sesi gelir, o zaman bütün yorgunluğum geçer.', 'Autumn. The beeches turn yellow and red, as if someone had painted the mountain with henna. On misty mornings you hear the deer call, and all my tiredness melts away.']],
    ],
    [['Ormancının Defteri', 'The Forester’s Page'], ['Orman sabredeni ödüllendirir. Defterine yaz: bugün dikilen fidan yarının gölgesidir. Bolu’nun dağlarında her ağaç bir nöbetçidir.', 'The forest rewards the patient. Write it down: the sapling planted today is tomorrow’s shade. In the mountains of Bolu every tree stands guard.']],
  ),
}
