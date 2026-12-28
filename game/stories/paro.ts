import { talk, type Talk } from './types'

/** Paro: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_PARO: Record<string, Talk> = {
  'Okçu Ugyen': talk(
    ['Kuzuzangpo {rol}! Bizde merhaba böyle denir. Ben Ugyen; yayım bambudan, sabrım babamdan.', 'Kuzuzangpo, {rol}! That is hello in our language. I’m Ugyen; my bow is bamboo, and my patience comes from my father.'],
    [
      [['Hedefi bu kadar uzaktan görebiliyor musunuz?', 'Can you even see the target from this far?'], ['Tahtayı zor görürüm, arkadaşlarımı iyi görürüm. Kollarını nasıl salladıklarından okun nereye düştüğünü anlarım.', 'The board, barely. My friends, very well. I can tell where the arrow landed from the way they wave their arms.']],
      [['Karşı takım sizi şaşırtmaya çalışır mı?', 'Does the other team try to distract you?'], ['Hem de nasıl! Şapkamla, burnumla, kayınvalidemle dalga geçerler. Güldüysen ok da güler, yanından geçer gider.', 'And how! They tease me about my hat, my nose, my mother-in-law. If you laugh, the arrow laughs too and flies right past.']],
      [['Size en çok ne gurur verir?', 'What makes you proudest?'], ['Vurunca belime takılan renkli atkı. Eve gidince kızım sayar: iki tane varsa akşam yemeğinde hikâyeyi iki kere anlattırır.', 'The coloured scarf they tuck in my belt after a hit. My daughter counts them at home: if there are two, she makes me tell the story twice at supper.']],
    ],
    [['Ugyen’in yayı', 'Ugyen’s bow'], ['Oku yay atar, ama uzağa götüren arkandaki şarkıdır.', 'The bow sends the arrow; the song behind you carries it far.']],
  ),
  'Dokumacı Dechen': talk(
    ['Gel {rol}, eşiğe otur. Ben Dechen. Konuşurken elim durmaz, kusura bakma.', 'Come, {rol}, sit on the doorstep. I’m Dechen. My hands keep working while I talk, so forgive me.'],
    [
      [['Bir kumaş ne kadar sürede biter?', 'How long does one cloth take?'], ['Sade olanı birkaç hafta. İpek desenlisi aylar ister, bazısı bir yılı geçer. O yüzden acele eden müşteriye çay veririm.', 'A plain one, a few weeks. One with silk patterns takes months, sometimes over a year. That is why I give impatient customers tea.']],
      [['Deseni şaşırdığınız olur mu?', 'Do you ever get the pattern wrong?'], ['Olur! Bir keresinde çiçek yerine kurbağa çıktı. Komşum çok beğendi, şimdi herkes kurbağalı istiyor.', 'Oh yes! Once a flower came out as a frog. My neighbour loved it, and now everybody wants frogs.']],
      [['Dokumayı kimden öğrendiniz?', 'Who taught you to weave?'], ['Ninemden. İlk kumaşımı söktü, ikincisini de söktü. Üçüncüsünü sökmedi, yıllarca omzunda taşıdı.', 'My grandmother. She undid my first cloth, and my second. The third she did not undo; she wore it on her shoulders for years.']],
    ],
    [['Dechen’in tezgâhı', 'Dechen’s loom'], ['Yanlış atılan ilmek kaybolmaz; desen onu da içine alır.', 'A wrong stitch is never lost; the pattern makes room for it.']],
  ),
}
