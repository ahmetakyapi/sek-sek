import { talk, type Talk } from './types'

/** Mostar: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_MOSTAR: Record<string, Talk> = {
  'Bakırcı Nedžad': talk(
    ['Hoş geldin {rol}! Ben Nedžad. Bakır döverim; bütün sokak saatini benim çekicime göre ayarlar.', 'Welcome, {rol}! I’m Nedžad. I beat copper, and the whole street sets its clock by my hammer.'],
    [
      [['Bir cezveyi kaç vuruşta yaparsınız?', 'How many blows does a coffee pot take?'], ['Saymam. Bakır “yeter” deyince dururum. Acele edenin cezvesi kahveyi devirir.', 'I do not count. When the copper says “enough”, I stop. A pot made in a hurry spills its coffee.']],
      [['Komşular gürültüden şikâyet etmiyor mu?', 'Don’t the neighbours mind the noise?'], ['Bir gün hastalandım, dövmedim. Akşama kapımda üç komşu, bir tencere çorba: “Uyuyamadık, ne oldu sana?”', 'One day I was ill and did not hammer. By evening there were three neighbours and a pot of soup at my door: “We could not sleep. What happened to you?”']],
      [['Bu el size kimden geçti?', 'Who did you get this hand from?'], ['Annemden. Dükkân dedemindi ama en ince deseni annem vururdu. Tepsilerin altına onun işaretini hâlâ koyarım.', 'My mother. The shop was my grandfather’s, but the finest patterns were hers. I still put her mark under every tray.']],
    ],
    [['Nedžad’ın çekici', 'Nedžad’s hammer'], ['Aynı çekiç hem süsler hem ezer; farkı ne kadar yukarıdan indiğidir.', 'The same hammer can decorate or flatten; the difference is how high it falls from.']],
  ),
  'Pazarcı Safija': talk(
    ['Gel {rol}, gel! Ben Safija. İncir tatmadan soru sorulmaz, pazarın kuralı bu.', 'Come here, {rol}! I’m Safija. No questions before you taste a fig; that is the rule of the market.'],
    [
      [['İyi nar nasıl seçilir?', 'How do you choose a good pomegranate?'], ['Eline al, ağırsa iyidir. Kabuğu biraz çatlaksa daha iyidir: içi sığmamış demektir.', 'Hold it in your hand; heavy is good. A little crack in the skin is better still: there was no room left inside.']],
      [['Terazi hep doğru mu tartıyor?', 'Are your scales always right?'], ['Terazi doğru, elim biraz ağır. Müşterinin lehine ağır, merak etme!', 'The scales are right, my hand is a little heavy. In the customer’s favour, don’t worry!']],
      [['Her sabah kaçta kalkıyorsunuz?', 'What time do you get up?'], ['Güneşten önce. İlk müşterim yaşlı bir öğretmendir, bir tek elma alır. O elma için erken kalkmaya değer.', 'Before the sun. My first customer is an old teacher who buys a single apple. That apple is worth getting up for.']],
    ],
    [['Safija’nın tezgâhı', 'Safija’s stall'], ['Çatlak nar bozuk değildir; söyleyecek sözü çoktur.', 'A cracked pomegranate is not spoiled; it simply has a lot to say.']],
  ),
}
