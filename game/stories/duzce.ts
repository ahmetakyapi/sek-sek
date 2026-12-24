import { talk, type Talk } from './types'

/** Düzce: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_DUZCE: Record<string, Talk> = {
  'Mısır Ekmekçisi Gaye Usta': talk(
    ['Hoş geldin {rol}! Fırınım sabahın köründe yanar; mısır ununu yoğurur, kara lahana yaprağına serip taşın üstünde pişiririm.', 'Welcome, {rol}! My oven is lit at the crack of dawn; I knead maize-flour dough, spread it on a collard leaf and bake it on the stone.'],
    [
      [['Ekmeği neden yaprağın üstünde pişiriyorsunuz?', 'Why do you bake the bread on a leaf?'], ['Yaprak hamuru taştan ayırır, alt yüzü yanmaz. Pişince yaprak ekmeğe hafif bir koku bırakır; kimi soyar, kimi yaprağıyla yer.', 'The leaf keeps the dough off the stone so the bottom doesn’t burn. Once baked it leaves a light aroma on the bread; some peel it off, some eat it leaf and all.']],
      [['Mısır ekmeği bayatlarsa ne olur?', 'What happens when cornbread goes stale?'], ['Bizim evde bayatlamaya vakit bulamaz ki! Kalırsa ufalayıp sütün içine doğrarız; çocuklar ona tatlı der, ben ona akıllılık derim.', 'In our house it never gets the chance to go stale! If any is left, we crumble it into milk; the children call it dessert, I call it good sense.']],
      [['Taş fırının ısısını nasıl tutturuyorsunuz?', 'How do you get the stone oven just hot enough?'], ['Annemden öğrendim. Elini fırının ağzına tutar, ısısını öyle anlardı. Ben hâlâ öyle yaparım; saat bakmam, el bilir.', 'From my mother. She could tell the oven’s heat by holding her hand at its mouth. I still do the same; I never look at a clock, the hand knows.']],
    ],
    [['Fırıncının Sözü', 'The Baker’s Saying'], ['Yaz bakalım: “Ekmeğin sıcağı paylaşılınca soğumaz.” Yolun açık, sofran bereketli olsun.', 'Write this: “Warm bread never cools when it is shared.” May your road be open and your table plentiful.']],
  ),
  'Fındıkçı Adnan Amca': talk(
    ['Selam evladım! Bu yamaçta dedemin diktiği ocaklar var. Ağustos gelince bütün köy fındık toplamaya iner, türküler söylenir.', 'Hello, my child! On this slope are the clumps my grandfather planted. When August comes the whole village comes out to pick hazelnuts, and songs are sung.'],
    [
      [['Fındık neden ağaç değil de ocak olarak büyür?', 'Why do hazelnuts grow in clumps instead of as single trees?'], ['Fındık dibinden çok sürgün verir; birkaç gövde bir arada büyür, ona ocak deriz. Yaşlı dalı keser, genç sürgüne yer açarız.', 'The hazel sends up many shoots from its base; several trunks grow together, and we call that a clump. We cut the old branches and make room for the young shoots.']],
      [['Toplarken kaç tane yiyorsunuz?', 'How many do you eat while picking?'], ['Hiç! Ama cebim nedense hep boş dönüyor, sincaplar da akşamları çok tok görünüyor. Bir şey diyemem.', 'None at all! Though somehow my pockets always come back empty, and the squirrels look very full in the evenings. I can’t say a thing.']],
      [['Bahçenin bakımı zor mu?', 'Is it hard to look after the orchard?'], ['Yamaç diktir, yağmur boldur, iş hiç bitmez. Ama dal dolu olunca bütün yorgunluk gider; toprak emeği unutmaz.', 'The slope is steep, the rain is plentiful and the work never ends. But when the branches are full, all the tiredness goes away; the soil never forgets the labour.']],
    ],
    [['Bahçıvanın Dersi', 'The Grower’s Lesson'], ['Yaz: “Fındık dalı eğilir ama kırılmaz.” Yükün ağırsa eğil, ama bırakma.', 'Write: “The hazel branch bends, but it does not break.” If your load is heavy, bend, but don’t let go.']],
  ),
}
