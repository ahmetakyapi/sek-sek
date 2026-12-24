import { talk, type Talk } from './types'

/** Oslo: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_OSLO: Record<string, Talk> = {
  'Peynirci Espen': talk(
    ['Hei {rol}! Ben Espen. Kahverengi peynir satarım. Görenler önce çikolata sanır, tadanlar karamel der, ikisi de sonunda bir dilim daha ister.', 'Hei, {rol}! I’m Espen, and I sell brown cheese. People see it and think chocolate, they taste it and say caramel, and then they all ask for another slice.'],
    [
      [['Peynir nasıl kahverengi olur?', 'How does cheese turn brown?'], ['Peynir altı suyunu saatlerce kaynatırsın. Su uçar, sütün şekeri ağır ağır karamele döner. Başından ayrılırsan yanar; ben o yüzden kazanın yanında çok kitap bitirdim.', 'You boil the whey for hours. The water goes and the milk sugar slowly caramelises. Walk away and it burns, which is why I have finished a great many books beside that pot.']],
      [['Bu dilimleyiciyle kayak yapılır mı?', 'Could I ski on that cheese slicer?'], ['Peynirin üstünde kayar, senin altında kaymaz! Ama ikisinin de sırrı aynı: hafif bastır, durma, sonuna kadar götür.', 'It glides over cheese, not under you! The secret is the same for both, though: press lightly, don’t stop, and follow it through to the end.']],
      [['Bu işe nasıl başladınız?', 'How did you start in this trade?'], ['Annem kayak çantama hep bir parça brunost koyardı. Bir gün tipide yolu şaşıran biriyle paylaştım; ısındı, güldü, birlikte indik. O gün karar verdim: ben insanları ısıtan bir şey satacağım.', 'My mother always put a piece of brunost in my ski bag. One day I shared it with someone who had lost the way in a snowstorm. They warmed up, they laughed, and we came down together. That day I decided to sell something that keeps people warm.']],
    ],
    [['Espen’in dilimi', 'Espen’s slice'], ['İnce kes ki herkese yetsin.', 'Cut it thin, so there is enough for everyone.']],
  ),
  'Kale Nöbetçisi Synne': talk(
    ['Dur, {rol}! Şaka şaka, geç. Ben Synne. Gündüz kaleyi beklerim, gece de kale beni bekler; en azından bana öyle geliyor.', 'Halt, {rol}! Only joking, come through. I’m Synne. By day I guard the fortress, and by night the fortress guards me; at least that is how it feels.'],
    [
      [['Nöbette insan ne düşünür?', 'What do you think about on guard?'], ['Önce ayakların üşür, onu düşünürsün. Sonra fiyorda bakarsın, vapurları sayarsın. En sonunda hiçbir şey düşünmezsin; işte asıl nöbet o zaman başlar.', 'First your feet get cold and you think about that. Then you look at the fjord and count the ferries. In the end you think about nothing at all, and that is when the real watch begins.']],
      [['Taş nöbetçiler hiç gülmez mi?', 'Do the stone sentries never smile?'], ['Bir kere güldüklerini gördüm! Biri adanın üstünde zıplayacağını unutmuş, öylece bakakalmıştı. Ada çatladı, nöbetçi gülmekten yerini şaşırdı.', 'I saw them smile once! Somebody forgot to jump on an island and just stood there staring. The island cracked, and a sentry laughed so hard it lost its place.']],
      [['Bu kaleyi beklemek sizin için ne demek?', 'What does guarding this fortress mean to you?'], ['Bu surun dibinde yedi yüz yıldır birileri üşüyerek beklemiş ki içeridekiler rahat uyusun. Ben de o sıranın ucundayım. Uzun bir sıra ama yanındaki hiç yalnız bırakmıyor.', 'For seven hundred years people have stood cold beneath this wall so that those inside could sleep well. I am at the end of that line. It is a long one, but nobody in it is ever alone.']],
    ],
    [['Synne’nin nöbeti', 'Synne’s watch'], ['Beklemek de bir iştir; iyi yapılırsa kimse fark etmez.', 'Waiting is work too; do it well and nobody notices.']],
  ),
}
