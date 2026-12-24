import { talk, type Talk } from './types'

/** Hanoi: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_HANOI: Record<string, Talk> = {
  'Kahveci Tuấn': talk(
    ['Xin chào! Ben Tuấn. Eski Mahalle’nin bir köşesinde sabah beşte kahve demlerim; ilk fincan soğumadan sokak kalabalıklaşır.', 'Xin chào! I’m Tuấn. I brew coffee on a corner of the Old Quarter at five in the morning; the street fills up before the first cup cools.'],
    [
      [['Yumurtalı kahve nasıl yapılır?', 'How is egg coffee made?'], ['Yumurta sarısı şekerle köpük olana dek çırpılır, sıcak kahvenin üstüne kaşıkla konur. Tadı tiramisuya benzer ama sıcak içilir. Süt kıt olunca yumurtayla yapmayı akıl ettiler.', 'The yolk is whipped with sugar until foamy and spooned over hot coffee. It tastes a little like tiramisu, but you drink it warm. When milk was scarce someone thought of using egg.']],
      [['Fincanları neden yola düşürdün?', 'Why did you drop the cups along the road?'], ['Düşürmedim, motosikletler arasında taşırken bacaların tepesine bıraktım; ellerim doluydu. Çıkan içer, çıkamayan koklar.', 'I didn’t drop them, I set them on top of the shafts while carrying them between mopeds; my hands were full. Whoever climbs drinks, whoever can’t just smells.']],
      [['Motosikletler neden hiç durmaz?', 'Why do the mopeds never stop?'], ['Sokaklar dar, şehir kalabalık: akış bir nehir gibidir, herkes birbirini kollar. Karşıya bir büyüğünle geç; ani durma, yavaş ve düzenli yürü.', 'The streets are narrow and the city is busy: the stream is like a river and everyone watches out for everyone else. Cross with a grown-up: don’t stop suddenly, walk slow and steady.']],
    ],
    [['Tuấn’ın sözü', 'Tuấn’s saying'], ['Köpük bir kere çırpılır ama sıcakken yenir: her işin bir vakti var.', 'The foam is whipped once, but eaten while hot: a job too has its moment.']],
  ),
  'Çay Teyze Hạnh': talk(
    ['Ben Hạnh. Tren Sokağı’nda otuz yıldır eşiğe çay koyarım; trenin saatini ezbere bilirim.', 'I’m Hạnh. I have put tea on the doorstep of Train Street for thirty years; I know the train’s hours by heart.'],
    [
      [['Tren evlere bu kadar yakın mı geçer?', 'Does the train really pass this close to the houses?'], ['Birkaç adım ötemizden. Düdüğü duyunca herkes içeri girer, sandalyeler çekilir, tren geçer; sonra sokak yeniden çay içer.', 'A few steps from us. When the whistle sounds everyone goes in, the chairs are pulled back, the train passes; then the street goes back to its tea.']],
      [['Çay neden küçük bardakta?', 'Why is the tea in tiny glasses?'], ['Çünkü sık sık yenilenir. Küçük bardakta çay soğumaz, sohbet de bitmez. Plastik tabureye oturup bir bardak içmeden gitme.', 'Because it gets refilled often. In a small glass the tea doesn’t cool and the chat doesn’t end. Don’t leave without a glass on a plastic stool.']],
      [['Taşlar neden ritimle yanıp sönüyor?', 'Why do the stones blink in rhythm?'], ['Kuklaların sahneye çıkış sırası gibi: biri iner, öbürü çıkar. Yanana değil, yanacak olana zıplarsan düşmezsin.', 'Like the order puppets take the stage: one goes down, the next comes up. Jump to the one about to light, not the one lit, and you won’t fall.']],
    ],
    [['Hạnh Teyze’nin öğüdü', 'Auntie Hạnh’s advice'], ['Düdük çalınca bekle, tren geçince yürü: acele eden çayını döker.', 'Wait when the whistle sounds, walk when the train has passed: whoever hurries spills the tea.']],
  ),
}
