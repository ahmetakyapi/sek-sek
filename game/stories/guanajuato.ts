import { talk, type Talk } from './types'

/** Guanajuato: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_GUANAJUATO: Record<string, Talk> = {
  'Çömlekçi Jacinta': talk(
    ['Hoş geldin {rol}! Ben Jacinta. Kavanoz yaparım, içine ne koyacağını sen bilirsin; ben en çok sessizlik koyarım, hiç dökülmez.', 'Welcome, {rol}! I’m Jacinta. I make jars, and what goes in them is up to you; I mostly keep silence in mine, it never spills.'],
    [
      [['Bu boyalar nereden geliyor?', 'Where do these colours come from?'], ['Topraktan ve madenden. Yeşil bakırdan, mavi kobalttan. Fırına solgun girerler, ateşte kendilerini hatırlarlar.', 'From earth and metal. The green is copper, the blue is cobalt. They go into the kiln pale, and the fire reminds them who they are.']],
      [['Hiç kavanoz kırdınız mı?', 'Have you ever broken a jar?'], ['Hiç! Kavanozlar bazen parçalarını ayrı ayrı görmek ister, ben de karışmam.', 'Never! Sometimes a jar wishes to see its pieces one by one, and I don’t interfere.']],
      [['İşi kime öğretiyorsunuz?', 'Who do you teach your craft to?'], ['Sokağın çocuklarına. İlk gün herkes elini kile basar; o izleri duvarda saklıyorum. Büyüyenler gelip ellerini yanına koyuyor.', 'The children of the street. On the first day they all press a hand into the clay, and I keep the prints on the wall. When they are grown they come back and hold their hands beside them.']],
    ],
    [['Jacinta’nın fırını', 'Jacinta’s kiln'], ['Boya fırından çıkmadan rengini söylemez; sen de acele etme.', 'Paint does not tell you its colour until it leaves the kiln; do not hurry yours either.']],
  ),
  'Balkon Bekçisi Evaristo': talk(
    ['Selam {rol}. Ben Evaristo. İki balkona bakarım; aralarından bir bisiklet zor geçer, ama bir ömür dedikodu geçti.', 'Hello, {rol}. I’m Evaristo. I look after two balconies; a bicycle barely fits between them, but a lifetime of gossip has gone through.'],
    [
      [['Sokağın adı neden Öpücük?', 'Why is it called the Alley of the Kiss?'], ['Eskiden karşı balkonlarda oturan iki sevgiliden söz edilir. Kavuşmaları için sokağın dar olması yetmiş, ailelerinin geniş olması gerekmiş.', 'They tell of two sweethearts on opposite balconies. A narrow alley was enough to bring them close; it was their families who needed to be broader.']],
      [['Balkonlar yaklaşıyor mu, uzaklaşıyor mu?', 'Are the balconies moving closer or apart?'], ['Her sabah ölçüyorum: 68 santim. Pazartesileri bana 69 gibi geliyor, o benim pazartesim.', 'I measure every morning: 68 centimetres. On Mondays it looks like 69 to me, but that is just my Monday.']],
      [['Kaç yıldır buradasınız?', 'How long have you been here?'], ['Saymayı bıraktım. Karşıdaki sardunyayı eşim dikmişti; o her yıl açtıkça ben de bir yıl daha kalıyorum.', 'I stopped counting. My wife planted the geranium across the way; each year it flowers, I stay another year.']],
    ],
    [['Evaristo’nun metresi', 'Evaristo’s tape measure'], ['Uzaklık santimle ölçülür, yakınlık seslenince duyulmakla.', 'Distance is measured in centimetres; closeness, in being heard when you call.']],
  ),
}
