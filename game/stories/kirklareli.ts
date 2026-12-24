import { talk, type Talk } from './types'

/** Kırklareli: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_KIRKLARELI: Record<string, Talk> = {
  'Hardaliyeci Atilla Usta': talk(
    ['Hoş geldin {rol}! Bağ bozumundan beri tezgâhım hardaliye kokar; üzümü hardal tohumuyla, vişne yaprağıyla mayalarım.', 'Welcome, {rol}! Since the grape harvest my stall smells of hardaliye; I ferment the grapes with mustard seed and sour cherry leaves.'],
    [
      [['Üzüme neden hardal koyuyorsunuz?', 'Why do you put mustard in with the grapes?'], ['Hardal tohumu şıranın bozulmasını önler, tadına da hafif bir yakıcılık verir. Adı da oradan gelir: hardaliye.', 'Mustard seed keeps the grape juice from spoiling and gives it a gentle bite. That is where the name comes from: hardaliye.']],
      [['Hardaliye içen hardal gibi mi konuşur?', 'Does a hardaliye drinker talk as sharp as mustard?'], ['Bizde öyle derler! Bir bardak içen tatlı dilli olur, ikinci bardakta lafı biraz yakar. Üçüncüyü yarına saklarım, tadı kaçmasın.', 'So they say here! After one glass you are sweet-tongued, after the second your words sting a little. I keep the third for tomorrow, so it stays a treat.']],
      [['Hardaliyeyi size kim öğretti?', 'Who taught you to make hardaliye?'], ['Babaannemden. Fıçıyı serin kilerde tutardı, her sabah kokusuna bakardı. Ölçü yazmazdı; burnum söyler derdi.', 'From my grandmother. She kept the barrel in the cool cellar and smelled it every morning. She never wrote down a measure; my nose tells me, she used to say.']],
    ],
    [['Hardaliyecinin Sözü', 'The Hardaliye Maker’s Saying'], ['Yaz bakalım: “Üzüm acele edene şıra olur, sabredene hardaliye.” Yolun serin, bardağın dolu olsun.', 'Write this: “Grapes become plain juice for the hasty and hardaliye for the patient.” May your road be cool and your glass full.']],
  ),
  'Longoz Rehberi Aslı': talk(
    ['Merhaba! Ayakkabını sıkı bağla, longozda patika bazen suyun altında kalır. Ben bu ormanda kuş sayarım, ağaçları ezbere bilirim.', 'Hello! Tie your shoes tight, in the flooded forest the path sometimes ends up under water. I count birds in this forest and know the trees by heart.'],
    [
      [['Ağaçlar suyun içinde nasıl çürümüyor?', 'How do the trees not rot in the water?'], ['Dişbudak da kızılağaç da ıslak ayağa alışkındır. Kışın su basar, yazın çekilir; orman bu gidip gelmeyle yaşar.', 'Ash and alder are used to wet feet. In winter the water floods in, in summer it pulls back; the forest lives on that coming and going.']],
      [['Burada sivrisinek mi çok, kuş mu?', 'Are there more mosquitoes here or birds?'], ['Sivrisinekler kendini çok sanıyor ama kuşlar onları yiyor! Yaz biterken leylekler tepemizden sürü sürü geçer, sinekler o gün saklanır.', 'The mosquitoes think there are plenty of them, but the birds eat them! At the end of summer storks pass over us in flocks, and the mosquitoes hide that day.']],
      [['Bu ormanı korumak için ne yapmalıyız?', 'What should we do to protect this forest?'], ['Patikadan çıkma, çöpünü geri götür, kuşu ürkütme. Longoz binlerce yılda kuruldu; bozmak bir yaz yeter.', 'Stay on the path, take your rubbish back, don’t startle the birds. The flooded forest took thousands of years to grow; one summer is enough to ruin it.']],
    ],
    [['Longozun Dersi', 'The Lesson of the Flooded Forest'], ['Yaz: “Ayağı suda olan ağaç da başını güneşe uzatır.” Zor yerde kalsan da başını kaldır.', 'Write: “Even a tree with its feet in the water reaches its head to the sun.” Even when you are stuck somewhere hard, lift your head.']],
  ),
}
