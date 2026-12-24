import { talk, type Talk } from './types'

/** Sakarya: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_SAKARYA: Record<string, Talk> = {
  'Köfteci Abdi Usta': talk(
    ['Hoş geldin {rol}! Otuz yıldır Adapazarı’nda köfte pişiririm; ekmeği et suyuna batırırım, ıslama köfte derler.', 'Welcome, {rol}! I have been grilling köfte in Adapazarı for thirty years; I dip the bread in the broth, and they call it islama köfte.'],
    [
      [['Ekmeği neden ıslatıyorsunuz?', 'Why do you soak the bread?'], ['Bayat ekmek boşa gitmesin diye! Biberli kemik suyuna batırır, ızgarada kızartırım. Sofrada en önce o biter.', 'So the day-old bread doesn’t go to waste! I dip it in peppery bone broth and toast it on the grill. It is always the first thing gone from the table.']],
      [['Islak ekmek yemek ayıp değil mi?', 'Isn’t it rude to eat soggy bread?'], ['Ayıp olan kuru ekmek bırakmak! Bizde ıslak ekmeğe kuyruk olur, kuru ekmeğe güvercin bile bakmaz.', 'What’s rude is leaving the bread dry! Here people queue for soggy bread; not even the pigeons look at dry bread.']],
      [['Ustalığı kimden öğrendiniz?', 'Who taught you the trade?'], ['Çırak girdiğim dükkânın ustası öğretti. Köfteyi elle yoğurursun, ateşi gözle ayarlarsın; tartı yalan söyler, el söylemez derdi.', 'The master of the shop I joined as an apprentice. You knead köfte by hand and judge the fire by eye; he used to say the scale lies but the hand never does.']],
    ],
    [['Köftecinin Sözü', 'The Köfte Maker’s Saying'], ['Yaz bakalım: “Islama köfte sabırla pişer, aceleyle ıslanmaz.” Yolun açık olsun, karnın tok.', 'Write this: “Islama köfte is cooked with patience; rush it and the bread stays dry.” May your road be open and your belly full.']],
  ),
  'Köprü Başında Afife Teyze': talk(
    ['Gel otur yavrum, köprünün gölgesi serindir. Ben bu taşların dibinde büyüdüm, her kemerini adıyla bilirim.', 'Come and sit, dear, the bridge’s shade is cool. I grew up at the foot of these stones and know every arch by name.'],
    [
      [['Köprünün altında neden nehir yok?', 'Why is there no river under the bridge?'], ['Sakarya yüzyıllar önce yatağını değiştirmiş, köprüyü kuruda bırakmış. Şimdi altından yalnız Çark Deresi akar, o da nazlı nazlı.', 'Centuries ago the Sakarya changed its bed and left the bridge high and dry. Now only the Çark stream flows beneath it, and lazily at that.']],
      [['Köprü bu kadar yaşlıyken siz kaç yaşındasınız?', 'If the bridge is this old, how old are you?'], ['Köprüden gençim, o kadarını söyleyeyim! Ama kemerleri benden dik duruyor, orası doğru.', 'Younger than the bridge, I will tell you that much! Though its arches stand straighter than I do, that much is true.']],
      [['Bu köprü size ne anlatıyor?', 'What does this bridge tell you?'], ['Sabrı anlatır. Ordular geçmiş, kervanlar geçmiş, sel gelmiş gitmiş; taş yerinden oynamamış. İyi yapılan iş uzun yaşar, evladım.', 'It tells of patience. Armies have crossed, caravans have crossed, floods have come and gone; the stones never moved. Work done well lives long, dear.']],
    ],
    [['Köprünün Öğüdü', 'The Bridge’s Advice'], ['Yaz: “Su yolunu değiştirir, iyi yapılmış köprü yerinde kalır.” Gittiğin yerde de sağlam bir şey bırak.', 'Write: “Water changes its course, but a well-built bridge stays put.” Wherever you go, leave something sturdy behind.']],
  ),
}
