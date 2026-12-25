import { talk, type Talk } from './types'

/** Harbin: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_HARBIN: Record<string, Talk> = {
  'Buz Kesici Guo': talk(
    ['Hoş geldin {rol}! Ben Guo. Nehri kare kare keserim; baharda hepsi yeniden yuvarlak akar.', 'Welcome, {rol}! I’m Guo. I cut the river into squares; in spring it all flows round again.'],
    [
      [['Bir blok ne kadar ağır?', 'How heavy is a block?'], ['Dört kişi çeker, beşincisi şarkı söyler. Beşinci olmazsa blok yerinden oynamaz.', 'Four people pull and a fifth one sings. Without the fifth, the block does not move.']],
      [['Buz hiç kaçtı mı?', 'Has the ice ever run away?'], ['Bir kez! Yokuştan kaydı, üç sokak gitti, bir çayevinin kapısında durdu. Sahibi çay koydu, ne yapsın.', 'Once! It slid down the hill, went three streets and stopped at the door of a tea house. The owner poured it some tea; what else could he do?']],
      [['Baharda üzülmüyor musunuz?', 'Aren’t you sad in spring?'], ['Eskiden üzülürdüm. Sonra oğlum “Baba, nehir geri geldi” dedi. O günden beri baharı da işimden sayarım.', 'I used to be. Then my son said, “Dad, the river came back.” Since that day I count spring as part of my work.']],
    ],
    [['Guo’nun testeresi', 'Guo’s saw'], ['Bir şeyi itmeden önce durduğu yere değil, duracağı yere bak.', 'Before you push a thing, look not at where it stands but at where it will stop.']],
  ),
  'Tanghulucu Lihua': talk(
    ['Gel {rol}, gel! Ben Lihua. Tanghulu satarım: içi ekşi, dışı cam gibi tatlı. Bizim kışa benzer.', 'Come here, {rol}! I’m Lihua. I sell tanghulu: sour inside, sweet as glass outside. Just like our winter.'],
    [
      [['Bu soğukta dondurma mı yeniyor?', 'People eat ice cream in this cold?'], ['Tabii! Dışarıda erimez, elini kirletmez, acele ettirmez. Dondurma aslında kış yiyeceğidir, yazın yanlış anlaşılmış.', 'Of course! It does not melt, it does not make a mess, it does not rush you. Ice cream is really a winter food; summer misunderstood it.']],
      [['Caddedeki taşlar neden ekmeğe benziyor?', 'Why do the paving stones look like bread?'], ['Ben de çocukken sordum. Babam “Isır da anla” dedi. Isırdım. Ekmek değilmiş.', 'I asked that too when I was small. My father said, “Bite one and see.” I did. It was not bread.']],
      [['Akşam kaça kadar buradasınız?', 'How late do you stay?'], ['Son kişi eve gidene kadar. Genç biri vardı, sınavdan çıkıp geç gelirdi; ona hep bir çubuk ayırırdım. Şimdi doktor, hâlâ geç geliyor.', 'Until the last person goes home. There was a young student who always came late after exams, and I kept one stick aside. Now that student is a doctor, and still comes late.']],
    ],
    [['Lihua’nın tezgâhı', 'Lihua’s stall'], ['Çatlayan şeker bozulmuş sayılmaz; tam kıvamındadır.', 'Sugar that cracks has not gone wrong; it is exactly right.']],
  ),
}
