import { talk, type Talk } from './types'

/** Rio de Janeiro: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_RIO: Record<string, Talk> = {
  'Brigadeirocu Arlindo Usta': talk(
    ['Olá! Ben Arlindo. Lapa’da brigadeiro yaparım; tencereyi ocaktan indirmeden karıştırır, sonra her birini elde yuvarlarım.', 'Olá! I’m Arlindo. I make brigadeiros in Lapa; I stir the pot without taking it off the stove, then roll each one by hand.'],
    [
      [['Brigadeiro kıvamını nasıl anlarsınız?', 'How do you know when the brigadeiro is ready?'], ['Kaşığı tencerenin dibinde gezdirirsin; karışım dibi gösterip ağır ağır kapanıyorsa tamamdır. Acele eden yanık kokusuyla öğrenir.', 'You run the spoon along the bottom of the pot; if the mixture shows the bottom and closes over it slowly, it’s done. Whoever hurries learns from the smell of burning.']],
      [['Hiç kendi tezgâhınızdan yiyor musunuz?', 'Do you ever eat from your own stall?'], ['Her sabah bir tane, kalite denetimi için! Öğleden sonra bir tane daha, ikinci denetim.', 'One every morning, for quality control! Another one in the afternoon, for the second inspection.']],
      [['Rio’da bir doğum günü brigadeirosuz geçer mi?', 'Can a birthday in Rio go by without brigadeiros?'], ['Geçmez! Pasta gelmeden önce masada küçük kâğıt kapsüllerde dizilir; çocuklar mumdan önce onlara koşar.', 'Never! Before the cake arrives they’re lined up on the table in little paper cups; the children run to them before the candles.']],
    ],
    [['Arlindo’nun sözü', 'Arlindo’s saying'], ['Tatlı acele sevmez; ateşi kısık tut, kaşığı bırakma.', 'Sweets don’t like hurry; keep the flame low and don’t let go of the spoon.']],
  ),
  'Zilda Teyze': talk(
    ['Ben Zilda. Elli yıldır Lapa’dayım; penceremden hem kemerler hem Selarón Merdiveni görünür.', 'I’m Zilda. I’ve lived in Lapa for fifty years; from my window I can see both the arches and the Selarón Steps.'],
    [
      [['Merdivenin çinilerini gerçekten dünyanın her yerinden mi getirmişler?', 'Did the tiles on the steps really come from all over the world?'], ['Önce ressam kendi buldukça döşedi, sonra gezginler yanlarında çini getirmeye başladı. Bir basamakta memleketinin çinisini arayanı hâlâ görürüm.', 'At first the painter laid whatever tiles could be found, then travellers began bringing tiles with them. I still see people searching the steps for a tile from home.']],
      [['Lapa’da geceleri uyuyabiliyor musunuz?', 'Can you sleep at night in Lapa?'], ['Uyumak mı? Samba başlayınca terlik giyip balkona çıkarım; komşular da çıkar, sabahı birlikte ederiz.', 'Sleep? When the samba starts I put on my slippers and go out on the balcony; the neighbours come out too, and we see the morning in together.']],
      [['Bunca yılda Lapa’da en çok ne değişti?', 'What has changed most in Lapa over all these years?'], ['Evlerin boyası soldu, yeniden boyandı; tramvay durdu, yeniden yürüdü. Değişmeyen tek şey akşamları kemerlerin altında çalınan müzik.', 'The houses faded and were painted again; the tram stopped and ran again. The only thing that never changed is the music played under the arches in the evening.']],
    ],
    [['Zilda Teyze’nin öğüdü', 'Aunt Zilda’s advice'], ['Merdiveni çıkarken arkana bak; her basamak başka bir ülkeden selam getirir.', 'Look back as you climb the steps; every step brings greetings from another country.']],
  ),
}
