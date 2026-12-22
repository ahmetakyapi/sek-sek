import { talk, type Talk } from './types'

/** Québec: the first two townspeople's Story Journey talks (names match levels.ts). */
export const STORY_QUEBEC: Record<string, Talk> = {
  'Şekerci Armand': talk(
    ['Selam yolcu! Ben Armand. Kış boyunca karın üstüne akçaağaç şerbeti dökerim; çubuğa sarılıp donunca şekerleme olur.', 'Hello traveller! I’m Armand. All winter I pour maple syrup onto the snow; wrapped on a stick it sets into taffy.'],
    [
      [['Şekerleme neden karda yapılır?', 'Why is taffy made on snow?'], ['Şerbet kaynayınca kıvam alır; soğuk kar onu bir anda koyulaştırır ama sert yapmaz. Çubuğa sararsın, hâlâ yumuşaktır.', 'Once the syrup has boiled down it thickens; the cold snow sets it at once without making it hard. You wind it around a stick and it is still soft.']],
      [['Akçaağaç nasıl şerbet olur?', 'How does a maple tree become syrup?'], ['İlkbaharın başında gövdeden özsu akar; çok su kaynatılıp azıcık şerbet kalır. Kırk ölçü özsudan bir ölçü şerbet çıkar derler.', 'In early spring sap runs from the trunk; a lot of it is boiled down to a little syrup. They say forty measures of sap give one of syrup.']],
      [['Buzlu sokakta nasıl yürünür?', 'How do you walk on the icy lane?'], ['Adımını küçük at, ayağını sürüme. Petit-Champlain’de herkes kışın ilk gününde bir kez kayar, sonra öğrenir.', 'Take small steps and don’t drag your feet. In Petit-Champlain everyone slips once on the first day of winter, then learns.']],
    ],
    [['Armand’ın sözü', 'Armand’s saying'], ['Şerbet de yol da acele sevmez: kaynamasını bekle, sonra dök.', 'Neither syrup nor road likes a hurry: wait for the boil, then pour.']],
  ),
  'Fünikülerci Mireille Teyze': talk(
    ['Ben Mireille. Otuz yıldır fünikülerin çanını çalarım; kabin benden izinsiz kalkmaz.', 'I’m Mireille. For thirty years I’ve rung the funicular bell; the cabin doesn’t leave without my say.'],
    [
      [['Füniküler yokuşu nasıl çıkıyor?', 'How does the funicular climb the slope?'], ['Ray yamacın eğimini izler; kabin bir halatla çekilir. Biri yukarı çıkarken öbürü aşağı iner, birbirlerini dengelerler.', 'The track follows the slope of the hill and the cabin is hauled by a cable. While one goes up the other comes down, and they balance each other.']],
      [['Üst Kent ile Alt Kent neden ayrı?', 'Why are the Upper and Lower Town separate?'], ['Şehir bir kayalığın hem tepesinde hem eteğinde kurulmuş. Tepede kale ve surlar, eteğinde liman ve küçük sokaklar var; fünikülerle ikisi bir adımda birleşir.', 'The city grew both on top of a cliff and at its foot. The fortress and walls are on top, the port and little streets below; the funicular joins them in a single step.']],
      [['Direkler neden sırayla açılıyor?', 'Why do the pillars open in turn?'], ['Karnaval ışıkları gibi: biri yanarken öbürü söner. Yanıp sönene bakma, açılana bak; ritmi tutan geçer.', 'Like the carnival lights: while one shines the next goes out. Don’t watch the one that flashes, watch the one that opens; whoever keeps the rhythm gets through.']],
    ],
    [['Mireille Teyze’nin öğüdü', 'Auntie Mireille’s advice'], ['Çan çaldı mı kabin gider; binmeden önce nefes al, indikten sonra ver.', 'Once the bell has rung the cabin goes; breathe in before you board and out after you step off.']],
  ),
}
