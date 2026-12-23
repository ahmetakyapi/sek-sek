import { talk, type Talk } from './types'

/** Bakü: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BAKU: Record<string, Talk> = {
  'Pastacı Sevinc': talk(
    ['Gel {rol}, ellerim unlu ama kapım açık. Ben Sevinc; Nevruz gelince bu sokak kakule kokar.', 'Come in, {rol}; my hands are floury but my door is open. I’m Sevinc. When Novruz comes, this street smells of cardamom.'],
    [
      [['Hamurun üstündeki desenleri nasıl yapıyorsun?', 'How do you make the patterns on the dough?'], ['Küçük bir maşayla, tek tek. Buğday başağına benzesin diye. Acele edersen başak değil çalı olur.', 'With a little pair of tongs, one pinch at a time, so that it looks like an ear of wheat. Rush it and you get a bush instead.']],
      [['Tepsiden kaç tane eksiliyor?', 'How many go missing from the tray?'], ['Ben sayarken on iki, kocam geçince on. Onun hesabına göre ikisi havadan uçmuş!', 'Twelve when I count them, ten after my husband walks by. By his reckoning, two of them blew away!']],
      [['Şekerburanın kenarını bükmeyi sana kim gösterdi?', 'Who showed you how to plait the edge of a shekerbura?'], ['Ninem. Kenarını bükerken susardı, bitince konuşurdu. Ben de öyleyim: örgünün bitmesini bekle, sonra sor.', 'My grandmother. She was silent while she plaited the edge and talked when it was done. I am the same: wait until the plait is finished, then ask.']],
    ],
    [['Sevinc’in örgüsü', 'Sevinc’s plait'], ['Tatlının içi ceviz, sabrı kenarındadır.', 'The filling is walnut, but the patience is in the edge.']],
  ),
  'Kitapçı Rauf': talk(
    ['Hoş geldin {rol}. Ben Rauf. Usulca kapat kapıyı; burada en hafif şey sayfalardır, esen her şey onları sever.', 'Welcome, {rol}. I’m Rauf. Close the door gently; pages are the lightest things here, and every breeze is fond of them.'],
    [
      [['Bu kadar küçük kitabı kim basmış?', 'Who printed books this small?'], ['Sabırlı ustalar. Harf küçüldükçe yanlış büyür derlerdi. Bir virgül kayarsa bütün sayfa eğri durur.', 'Patient craftsmen. They used to say that the smaller the letter, the bigger the mistake. If one comma slips, the whole page looks crooked.']],
      [['Hiç kitap kaybettiğin oldu mu?', 'Have you ever lost a book?'], ['Bir kez. Üç gün aradım, gömleğimin cebinden çıktı. Meğer en çok okuduğum kitabı hiç açmadan taşımışım!', 'Once. I looked for three days and it was in my shirt pocket. It turned out I had carried my favourite book about without opening it!']],
      [['Küçük şeyleri neden seviyorsun?', 'Why do you love small things?'], ['Çünkü yaklaşmadan görünmezler. Büyük kapıyı herkes bulur; küçüğü bulan eğilmeyi bilendir.', 'Because you cannot see them without coming close. Everyone finds the big door; the small one is found by those who know how to bend.']],
    ],
    [['Rauf’un cep notu', 'Rauf’s pocket note'], ['Sığmak için küçülmek ayıp değildir, büyümeyi unutmak ayıptır.', 'There is no shame in shrinking to fit; the shame is in forgetting to grow again.']],
  ),
}
