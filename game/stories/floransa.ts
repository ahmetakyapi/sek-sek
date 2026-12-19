import { talk, type Talk } from './types'

/** Floransa: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_FLORANSA: Record<string, Talk> = {
  'Taşçı Matteo': talk(
    ['Ben Matteo. Carrara’dan gelen mermeri bu tezgâhta yontarım; Floransa’da taş bile sabır ister.', 'I’m Matteo. I carve Carrara marble at this stall; in Florence even stone asks for patience.'],
    [
      [['Mermer neden Carrara’dan geliyor?', 'Why does the marble come from Carrara?'], ['Apuan Dağları’nda yüzyıllardır taş ocağı var; orası beyaz ve ince taneli mermeriyle ünlüdür. Heykeltıraşlar eskiden de oradan taş getirtirdi.', 'There have been quarries in the Apuan Alps for centuries; the place is famous for its white, fine-grained marble. Sculptors fetched their stone from there long ago too.']],
      [['Lamba neden ışığı ayna ile gönderiyor?', 'Why does the lamp send its light through a mirror?'], ['Atölyede kapıyı ışık açar, anahtar değil: ışın aynaya çarpıp alıcıya varırsa perde kalkar. Aynayı çevirmek için üstüne inmen yeter.', 'In the workshop light opens the door, not a key: if the beam hits the mirror and reaches the receiver, the curtain lifts. To turn the mirror you only have to land on it.']],
      [['Yontulmamış mermer blok ne oluyor?', 'What happens to an uncarved marble block?'], ['Kimi blok yıllarca bekler. Ustalar yarım bıraktıkları heykellere “bitmemiş” der; bazıları gerçekten öyle kalıp müzelerde durur.', 'Some blocks wait for years. Masters call the statues they leave half done “unfinished”; some really stay that way and stand in museums.']],
    ],
    [['Matteo’nun sözü', 'Matteo’s saying'], ['Mermere acele vurma: çatlar. İş de öyle, sabırla yontulur.', 'Do not strike marble in a hurry: it cracks. Work is the same, carved with patience.']],
  ),
  'Vittoria Teyze': talk(
    ['Ben Vittoria. Uffizi’nin kapısında oturur, gelene geçene yolu tarif ederim.', 'I’m Vittoria. I sit at the door of the Uffizi and tell everyone who passes the way.'],
    [
      [['Uffizi ne demek?', 'What does Uffizi mean?'], ['“Ofisler” demek: burası önce devletin büroları olarak yapıldı, sonra Medici ailesinin resim ve heykel koleksiyonu buraya taşındı.', 'It means “offices”: this place was first built for the government’s offices, then the Medici family’s collection of paintings and statues was moved here.']],
      [['Kasayı neden önce açmalıyım?', 'Why should I open the vault first?'], ['Alt aynayı çevirince ışın yukarı çıkıp sola gider, kasanın kapısını açar. Üst aynayı çevirdikten sonra ışın sağa döner ve sol kapı kapanır; kutuyu önce alırsan pişman olmazsın.', 'When you turn the low mirror the beam climbs and goes left, opening the vault’s door. After you turn the top mirror the beam swings right and the left door shuts; take the box first and you will not regret it.']],
      [['Vasari Koridoru buradan mı geçiyor?', 'Does the Vasari Corridor pass through here?'], ['Evet: Palazzo Vecchio’dan çıkar, Uffizi’nin üstünden, Ponte Vecchio’nun üstünden geçip Pitti Sarayı’na varır. Dükkânların üstünden yürüyen kapalı bir köprü gibi.', 'Yes: it leaves the Palazzo Vecchio, runs over the Uffizi and the Ponte Vecchio and reaches the Pitti Palace. Like a covered bridge walking above the shops.']],
    ],
    [['Vittoria Teyze’nin öğüdü', 'Auntie Vittoria’s advice'], ['Kasayı atlayan koridoru da atlar: önce küçük kapıyı aç, sonra büyüğüne bak.', 'Whoever skips the vault skips the corridor too: open the small door first, then look at the big one.']],
  ),
}
