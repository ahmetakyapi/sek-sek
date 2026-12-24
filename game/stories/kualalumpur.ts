import { talk, type Talk } from './types'

/** Kuala Lumpur: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KUALALUMPUR: Record<string, Talk> = {
  'Nasi Lemakçı Zaiton': talk(
    ['Gel {rol}, buhar kaçmadan! Ben Zaiton. Saat kulesi beşi vurunca kazanı açarım; sabahın ilk müşterisi hep aynı çöpçüdür, ona iki yumurta koyarım.', 'Come here, {rol}, before the steam gets away! I’m Zaiton. I lift the lid when the clock tower strikes five; my first customer is always the same street sweeper, and he gets two eggs.'],
    [
      [['Pirinç neden bu kadar güzel kokuyor?', 'Why does the rice smell so good?'], ['Hindistan cevizi sütü ve pandan yaprağı. Pandanı düğüm yapıp tencereye atarım. Üstüne sambal, kızarmış hamsi, yer fıstığı, salatalık. Sambalı az koy, sonra bana kızma.', 'Coconut milk and pandan leaf. I tie the pandan in a knot and drop it in the pot. Then sambal, fried anchovies, peanuts, cucumber. Go easy on the sambal and don’t blame me later.']],
      [['Paketi yuvarlasam lobutları devirir mi?', 'If I rolled a parcel, would it knock down the pins?'], ['Bir kere denediler! Lobut devrilmedi ama kulvarın sonundaki çocuk çok mutlu oldu. Sen topu yuvarla, paketi ye.', 'Someone tried once! No pin fell, but the boy at the end of the lane was delighted. You roll the ball and eat the parcel.']],
      [['Bu tezgâh kaç yıldır burada?', 'How long has this stall been here?'], ['Annem açtı, ben on yaşındayken yaprakları silerdim. Şehir etrafımızda uzadı, kuleler çıktı. Yaprağı hâlâ aynı yerinden katlarım; katı bozulursa tadı da bozulur sanırım.', 'My mother opened it, and at ten I was the one wiping the leaves. The city grew tall around us and the towers went up. I still fold the leaf along the same line; I believe if the fold went wrong, so would the taste.']],
    ],
    [['Zaiton’un yaprağı', 'Zaiton’s leaf'], ['Güzel şey açılınca kokar; acele açma, ama soğutma da.', 'A good thing gives its scent when opened; don’t rush it, but don’t let it go cold.']],
  ),
  'Fenerci Kamariah': talk(
    ['Başını eğ {rol}, fener değmesin! Ben Kamariah. Kırmızısını, sarısını, yırtığını, hepsini ben asarım. Sokak karanlıkta kaybolmasın diye.', 'Mind your head, {rol}, don’t bump the lantern! I’m Kamariah. Red ones, yellow ones, torn ones, I hang them all, so the street won’t get lost in the dark.'],
    [
      [['Gongların sırasını kim belirledi?', 'Who decided the order of the gongs?'], ['Rahmetli Bay Yew. Sırayı panoya kendi çizdi, okuma bilmeyen de anlasın diye şekil koydu. Ortadakini en sona bıraktı; insan bir kere geri dönmeyi öğrensin, derdi.', 'The late Mr Yew. He drew the order on the board himself, in shapes, so that people who couldn’t read would understand too. He left the middle one for last. Everyone should learn to turn back once, he used to say.']],
      [['Bir feneri kafama taksam yolu aydınlatır mı?', 'If I wore a lantern on my head, would it light the way?'], ['Aydınlatır, ama bütün pervaneler peşine takılır! Geçen bayram torunum yaptı, eve kelebek sürüsüyle döndü.', 'It would, and every moth in town would follow you! My grandson tried it last festival and came home with a whole flock.']],
      [['Akşam herkes gidince ne yapıyorsunuz?', 'What do you do when everyone has gone home?'], ['Fenerleri birer birer söndürürüm, en sona köşedekini bırakırım. Geç kalan biri mutlaka olur. Onun ışığı sönmüş sokağa girmesini istemem.', 'I put the lanterns out one by one and leave the corner one for last. Somebody is always late. I don’t want them to walk into a dark street.']],
    ],
    [['Kamariah’nın feneri', 'Kamariah’s lantern'], ['Bir ışığı geç kalana bırakan sokak, yolunu kaybetmez.', 'A street that leaves one light for the latecomer never loses its way.']],
  ),
}
