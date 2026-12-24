import { talk, type Talk } from './types'

/** Osaka: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_OSAKA: Record<string, Talk> = {
  'Takoyaki Ustası Hiroshi': talk(
    ['Maido! Ben Hiroshi. Dotonbori’nin köşesinde otuz yıldır takoyaki çeviririm; elim uyurken bile bilek hareketini yapar.', 'Maido! I’m Hiroshi. I have been turning takoyaki on this corner of Dotonbori for thirty years; my wrist keeps moving even in my sleep.'],
    [
      [['İyi takoyakinin sırrı ne?', 'What is the secret of good takoyaki?'], ['Dışı ince bir kabuk, içi akacak kadar yumuşak. Çubuğu erken sokarsan dağılır, geç kalırsan yanar. Ben içimden sayarım: sen de neonlarda aynısını yap.', 'A thin shell outside, almost runny inside. Turn it too soon and it falls apart, too late and it burns. I count under my breath: do the same with the neons.']],
      [['Hiç bütün gün yemek yiyip batan oldu mu?', 'Has anyone really gone broke from eating all day?'], ['Burada ona kuidaore derler: yiye yiye batmak. Ben batanı görmedim ama kemerini açık bırakanı çok gördüm!', 'We have a word for it here, kuidaore: eating yourself into ruin. I have never seen anyone ruined, but plenty with their belts undone!']],
      [['Bu işi kimden öğrendiniz usta?', 'Who taught you this trade, master?'], ['Babamdan. Bana ilk gün yalnız tepsiyi sildirdi. Sıcağın nerede olduğunu bilmeyen, hamuru dökemez derdi.', 'From my father. On the first day he only let me wipe the pan. He used to say you cannot pour the batter until you know where the heat is.']],
    ],
    [['Hiroshi’nin tepsisi', 'Hiroshi’s pan'], ['Acele çevrilen dağılır, sayarak çevrilen yuvarlanır.', 'Turned in a hurry it falls apart, turned to a count it comes out round.']],
  ),
  'Balıkçı Teyze Akemi': talk(
    ['Ben Akemi, evladım. Kuromon’da balık satarım; annem de burada satardı, önlüğü hâlâ dolapta durur.', 'I’m Akemi, dear. I sell fish at Kuromon; my mother sold here too, and her apron still hangs in the cupboard.'],
    [
      [['Çarşıya neden şehrin mutfağı deniyor?', 'Why is the market called the kitchen of the city?'], ['Lokantaların aşçıları alışverişe buraya gelir, evlerin aşçıları da. Sabah balık seçerken herkes aynı sırada bekler, işte şehrin en adil yeri burasıdır.', 'Restaurant cooks shop here, and so do home cooks. In the morning they all wait in the same queue for fish: that makes this the fairest place in the city.']],
      [['Balon balığı bana kızar mı?', 'Will the pufferfish be angry with me?'], ['Kızmadan önce şişer, haberin olur! Havası inince uslanır. Tezgâhtakine yalnız belgeli usta dokunur, sen meydandakine bak.', 'It puffs up before it gets angry, so you will know! Once the air is out it calms down. Only a licensed cook may handle the ones on my stall; you mind the one in the square.']],
      [['Bunca yıl aynı tezgâhta kalmak zor mu?', 'Is it hard to stay at the same stall all these years?'], ['Kışın eller donar. Ama her gün aynı yüzler gelir, çocukları büyür, sonra kendi çocuklarıyla gelirler. İnsan tezgâhta değil, onların arasında yaşlanır.', 'In winter my hands freeze. But the same faces come every day, their children grow up and then bring children of their own. You do not grow old at a stall, you grow old among them.']],
    ],
    [['Akemi’nin sözü', 'Akemi’s saying'], ['Yol yanıyorsa yürü, sönüyorsa bekle; ikisi de yol almaktır.', 'If the path is lit, walk; if it goes dark, wait. Both will get you there.']],
  ),
}
