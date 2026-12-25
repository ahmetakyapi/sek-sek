import { talk, type Talk } from './types'

/** Chiang Mai: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_CHIANGMAI: Record<string, Talk> = {
  'Çiçekçi Buakham': talk(
    ['Hoş geldin {rol}! Ben Buakham. Kapının dibinde çiçek satarım. Turist fotoğraf çeker, arı alışveriş eder.', 'Welcome, {rol}! I’m Buakham. I sell flowers by the gate. The tourists take photos; the bees do the shopping.'],
    [
      [['Bugün en çok ne gitti?', 'Which flower sells best?'], ['Yasemin. Sabah tapınağa gider, akşam birinin saçına. Bir çiçeğin iki kez işe yaraması güzel şey.', 'Jasmine. In the morning it goes to the temple, in the evening into someone’s hair. It is a fine thing for a flower to be useful twice.']],
      [['Khao soi çok mu acı?', 'Is khao soi very spicy?'], ['Yok canım, hafif. Bir kaşık alırsın, iki bardak su içersin, üçüncü kaşıkta eski hatalarını hatırlarsın.', 'Oh no, it is mild. You take one spoonful, drink two glasses of water, and at the third spoonful you remember your old mistakes.']],
      [['Neden hep bu köşede duruyorsunuz?', 'Why do you always stand in this corner?'], ['Annem de buradaydı. Çiçekçi yer değiştirmez; değiştirirse, dönen müşteri kapıyı bulur ama kokuyu bulamaz.', 'My mother stood here too. A flower seller does not move; if she did, people who came back would find the gate but not the scent.']],
    ],
    [['Buakham’ın sepeti', 'Buakham’s basket'], ['Aleve de çiçeğe de aynı şey iyi gelir: telaşsız bir el.', 'A flame and a flower like the same thing: a hand that is not in a hurry.']],
  ),
  'Balıkçı Inthorn': talk(
    ['Selam {rol}. Ben Inthorn. Ağı sabah atarım, akşama kadar düşünürüm. Balık gelirse o da misafirimdir.', 'Hello, {rol}. I’m Inthorn. I cast my net in the morning and think until evening. If a fish comes, it is my guest.'],
    [
      [['Köprüyü kim örüyor?', 'Who weaves the bridge?'], ['Ben örerdim, sonra köprü öğrendi, kendi örüyor. Ustalık budur: işin seni aratmaması.', 'I used to. Then the bridge learned, and now it weaves itself. That is mastery: when the work no longer needs you.']],
      [['Bugün balık var mı?', 'Any fish today?'], ['Var! Ama onlar da bana aynısını soruyor: “Bugün balıkçı var mı?” Karşılıklı bakışıyoruz.', 'There are! But they ask me the same thing: “Any fishermen today?” So we sit and look at each other.']],
      [['Nehir değişti mi?', 'Has the river changed?'], ['Çocukken bu kıyıda kardeşimle yarışırdık. Kıyı biraz kaydı, kardeşim uzağa gitti. Ama su aynı sesi çıkarıyor, telefonda ona dinletiyorum.', 'As a boy I raced my brother along this bank. The bank has shifted a little and my brother has moved away. But the water makes the same sound, and I let him listen to it on the phone.']],
    ],
    [['Inthorn’un ağı', 'Inthorn’s net'], ['Geri dönmek için bazen önce karşıya geçmek gerekir.', 'Sometimes, to go back, you must first cross to the other side.']],
  ),
}
