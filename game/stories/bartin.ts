import { talk, type Talk } from './types'

/** Bartın: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BARTIN: Record<string, Talk> = {
  'Salatacı Semra Hanım': talk(
    ['Buyur {rol}, tezgâhım ırmağa bakar! Sabah tekneler balığı getirir, ben de yanına salatayı keserim. Bıçağım tıkır tıkır, lahanam ipince.', 'Come on in, {rol}, my stall looks out over the river! In the morning the boats bring the fish, and I chop the salad to go with it. My knife goes tap-tap-tap, my cabbage comes out thin as thread.'],
    [
      [['Amasra salatasının sırrı ne?', 'What is the secret of Amasra salad?'], ['Bıçakta! Lahanayı saç teli gibi ince kıyacaksın, havucu rendelemeyeceksin, keseceksin. Limonu en son sıkarsın, yoksa yeşillik solar, balık küser.', 'It is all in the knife! You shred the cabbage as fine as a hair, and you cut the carrot, never grate it. The lemon goes on last, or the greens wilt and the fish sulks.']],
      [['Tabaklar yola nasıl dağıldı?', 'How did the plates end up all along the road?'], ['Irmağın yaşlı mavnası düdüğünü bir öttürdü, tezgâhım sallandı, tabaklar uçtu! Bacası tütmeyi kesip soluklanınca güvertesine bas, aklı başına gelsin.', 'The old river barge blew its whistle, my stall shook and the plates went flying! When its funnel stops smoking and it catches its breath, stomp its deck so it comes to its senses.']],
      [['Bu tezgâhı kaç yıldır açıyorsun?', 'How long have you kept this stall?'], ['Otuz yılı buldu. Önce annemin yanında yeşillik ayıklardım, şimdi kızım ayıklıyor, ben kesiyorum. Irmak aynı ırmak, tabaklar hep dolu.', 'Thirty years now. First I sorted greens beside my mother; now my daughter sorts them and I do the chopping. The river is the same river, and the plates are always full.']],
    ],
    [['Salatacının Defteri', 'The Salad Maker’s Page'], ['Balık denizden, yeşillik bahçeden gelir; ikisini sofrada buluşturan eldir. Defterine yaz: Bartın’da konuk aç kalkmaz, salatası eksik kalmaz.', 'The fish comes from the sea, the greens from the garden; it is the hand that brings them together at the table. Write it down: in Bartın no guest leaves hungry, and no plate goes without its salad.']],
  ),
  'Rehber Refik Bey': talk(
    ['Hoş geldin! Başını kaldır, şu kayaya bak: Romalılar bu yolu açarken kartalı taşa oymuşlar. Ben de yıllardır gelenlere onu gösteririm.', 'Welcome! Lift your head and look at that rock: the Romans carved the eagle into the stone when they opened this road. For years I have been showing it to everyone who passes.'],
    [
      [['Romalılar bu yolu neden açmış?', 'Why did the Romans open this road?'], ['Amasra o zaman da önemli bir limandı. Yük ve asker kıyıdan içeriye bu yoldan geçerdi. Kayayı oyup yol açanlar, işi bitirince anısına bu anıtı bırakmışlar.', 'Amasra was already an important harbour back then. Cargo and soldiers went inland from the coast along this road. Those who cut it through the rock left this monument behind when the work was done.']],
      [['Kartal hiç uçup gitmez mi?', 'Doesn’t the eagle ever fly off?'], ['İki bin yıldır kanadını kıpırdatmadı! Ama tüyünü yere düşürdü bak, al onu, zıplamayı basılı tut; kartal yapamadıysa sen uç.', 'It hasn’t stirred a wing in two thousand years! But look, it dropped a feather on the ground: take it and hold jump; if the eagle won’t fly, you can.']],
      [['Rehberliği nasıl seçtin?', 'How did you come to be a guide?'], ['Okuldan dönerken her gün bu kayanın önünden geçerdim. Bir gün öğretmenim kabartmadaki yazıyı okudu, o gün karar verdim: bu taşı anlatan biri olacaktım.', 'Every day on my way home from school I walked past this rock. One day my teacher read out the inscription on the relief, and that day I decided: I would be the one who tells the story of this stone.']],
    ],
    [['Rehberin Defteri', 'The Guide’s Page'], ['Yol taşı unutmaz, taş da yolu. Defterine yaz: Kuşkayası’nda iki bin yıllık bir kartal, yolcuyu hâlâ yukarıdan selamlar.', 'The road does not forget the stone, nor the stone the road. Write it down: at Kuşkayası a two-thousand-year-old eagle still greets travellers from above.']],
  ),
}
