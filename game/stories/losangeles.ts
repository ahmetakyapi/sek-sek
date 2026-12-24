import { talk, type Talk } from './types'

/** Los Angeles: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_LOSANGELES: Record<string, Talk> = {
  'Tacocu Benny': talk(
    ['Órale {rol}! Ben Benny. Arabam küçük ama saçı sabahtan akşama sıcaktır. Otur, bir taco bir yolu kısaltır.', 'Órale, {rol}! I’m Benny. My cart is small, but the griddle stays hot from morning to night. Sit down, a taco makes any road shorter.'],
    [
      [['İyi taconun sırrı ne?', 'What makes a good taco?'], ['Tortilla. İçine ne koyarsan koy, sıcak tortilla yoksa yalnız ıslak bir peçete tutarsın.', 'The tortilla. Whatever you put in it, without a warm tortilla you are just holding a wet napkin.']],
      [['Taco yerken üstünü hiç kirletmedin mi?', 'Have you never spilled a taco on yourself?'], ['Başını yana eğeceksin, tacoyu değil! Bunu öğrenene kadar üç gömlek, bir de düğün eskittim.', 'You tilt your head, not the taco! It cost me three shirts and one wedding to learn that.']],
      [['Bu işi kimden öğrendin?', 'Who taught you this?'], ['Büyükannemden. Ölçü kullanmazdı, elini gösterirdi. Benim elim küçüktü, yıllarca az tuzlu yedik.', 'My grandmother. She never measured, she just showed me her hand. Mine was small, so for years we ate everything short of salt.']],
    ],
    [['Benny’nin arabası', 'Benny’s cart'], ['Sıraya giren herkes acıkmıştır, önce kimin sırası olduğunu unutma. Limonu da en son sık.', 'Everyone in line is hungry, so remember whose turn it is. And squeeze the lime last.']],
  ),
  'Sokak Koçu Delroy': talk(
    ['Selam {rol}. Ben Delroy, gündüz otobüs sürerim, akşam burada düdük çalarım. Düdüğüm yok, ıslık çalıyorum.', 'Hey, {rol}. I’m Delroy. I drive a bus by day and blow the whistle here at night. I don’t own a whistle, so I use my fingers.'],
    [
      [['Bu sahada kim oynar?', 'Who plays on this court?'], ['Gelen oynar. Doktor da gelir, okuldan çıkan da. Top ikisine de aynı seker.', 'Whoever turns up. Doctors come, and so do kids straight from school. The ball bounces the same for both.']],
      [['Hiç gözün kapalı sayı attın mı?', 'Ever scored with your eyes shut?'], ['Bir kez. Kendi potamıza. O gün bugündür gözüm açık atıyorum.', 'Once. In our own hoop. I have kept them open ever since.']],
      [['Gençlere ilk ne öğretirsin?', 'What do you teach the kids first?'], ['Iskalamayı. Kaçan topun peşinden küsmeden koşan, gerisini kendi öğrenir.', 'How to miss. If you can chase a lost ball without sulking, you will teach yourself the rest.']],
    ],
    [['Delroy’un çizgisi', 'Delroy’s line'], ['Top elindeyken acele etme, elinden çıkınca da pişman olma. İkisinin arası bir nefestir.', 'Don’t rush while you hold the ball and don’t regret it once it leaves your hand. Between the two there is one breath.']],
  ),
}
