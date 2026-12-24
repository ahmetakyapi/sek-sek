import { talk, type Talk } from './types'

/** Berlin: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BERLIN: Record<string, Talk> = {
  'Currywurstçu Horst Usta': talk(
    ['Guten Tag! Ben Horst. Kreuzberg’de, Markthalle Neun’un önünde otuz yıldır sosis kızartırım; sosum kendi tarifim.', 'Guten Tag! I’m Horst. I’ve been frying sausages in front of Markthalle Neun in Kreuzberg for thirty years; the sauce is my own recipe.'],
    [
      [['Kabuklu mu kabuksuz mu, hangisi gerçek currywurst?', 'With skin or without: which is the real currywurst?'], ['Doğu Berlin’de kabuksuz, Batı’da kabuklu yenirdi. Şehir birleşti ama bu kavga bitmedi!', 'East Berlin ate it skinless, West Berlin with the skin. The city came back together, but that argument never ended!']],
      [['Sosun tarifini bana da verir misin?', 'Will you give me the recipe for your sauce?'], ['Verirdim ama sonra seni de tezgâhın arkasına almam gerekir! Biraz domates, biraz köri, gerisi sır.', 'I would, but then I’d have to put you behind the counter too! A little tomato, a little curry, the rest is a secret.']],
      [['Bu pazarın en güzel günü hangisi?', 'Which is the best day at this market?'], ['Perşembe akşamı. Salon dünyanın dört bir yanından tezgâhla dolar; ben de bir köşede sosisimi çeviririm.', 'Thursday evening. The hall fills with stalls from all over the world, and I turn my sausages in a corner.']],
    ],
    [['Ustanın sözü', 'The master’s saying'], ['Sosis de yol da acele kaldırmaz; iki yanı da kızarsın, sonra yürü.', 'Neither a sausage nor a road likes to be rushed; let both sides brown, then walk on.']],
  ),
  'U-Bahn Sürücüsü Jonas': talk(
    ['Hallo! Ben Jonas, U1’in sarı trenini sürerim. Kreuzberg’in kemerlerinden Oberbaum Köprüsü’ne, her gün defalarca.', 'Hallo! I’m Jonas, and I drive the yellow train on the U1. From the arches of Kreuzberg to the Oberbaum Bridge, again and again every day.'],
    [
      [['Trenler neden sarı?', 'Why are the trains yellow?'], ['Eskiden ikinci mevki vagonlar kırmızı, üçüncü mevki vagonlar sarıydı. Mevkiler kalktı, sonunda hepsi sarıya boyandı.', 'Long ago second-class cars were red and third-class cars yellow. The classes went away, and in the end they were all painted yellow.']],
      [['Hiç kendi trenine geç kaldığın oldu mu?', 'Have you ever been late for your own train?'], ['Bir kez! Kahvemi peronda unuttum, döndüğümde kapılar kapanıyordu. Neyse ki tren benim, beni bekledi.', 'Once! I left my coffee on the platform, and when I came back the doors were closing. Luckily it’s my train, so it waited for me.']],
      [['Köprüden geçerken en çok neyi seversin?', 'What do you love most when you cross the bridge?'], ['Spree’nin üstüne vuran akşam ışığını. Köprünün kuleleri kızarır, su altın olur; yolcular bir an konuşmayı keser.', 'The evening light on the Spree. The bridge’s towers turn red, the water turns gold, and the passengers stop talking for a moment.']],
    ],
    [['Sürücünün öğüdü', 'The driver’s advice'], ['Kapı kapanırken koşma; bir sonraki tren hep gelir.', 'Don’t run while the doors are closing; there’s always another train.']],
  ),
}
