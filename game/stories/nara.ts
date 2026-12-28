import { talk, type Talk } from './types'

/** Nara: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_NARA: Record<string, Talk> = {
  'Mochici Haruki': talk(
    ['Dikkat {rol}, tokmak iniyor! Ben Haruki. Biri vurur, biri çevirir; benim işim çevirmek, yani parmaklarımı saymak.', 'Mind the mallet, {rol}! I’m Haruki. One of us pounds, one of us turns the dough. I turn it, so I count my fingers often.'],
    [
      [['Neden bu kadar hızlı dövüyorsunuz?', 'Why do you pound it so fast?'], ['Pirinç sıcakken söz dinler. Soğudu mu inatçı olur. Hızımız gösteriş değil, pazarlık.', 'Hot rice listens. Once it cools it turns stubborn. The speed is not for show; we are bargaining.']],
      [['Tokmak hiç elinize değdi mi?', 'Has the mallet ever caught your hand?'], ['Bir kez. Ortağım özür diledi, ben de ritmi bozduğum için ondan özür diledim. Akşam birlikte mochi yedik.', 'Once. My partner apologised, and I apologised for breaking the rhythm. We had mochi together that evening.']],
      [['Bu işte en zor şey nedir?', 'What is the hardest part of the work?'], ['Güvenmek. Bağırarak saymak kolay. Karşındakinin sesini duyup elini oraya uzatmak yıllar ister.', 'Trust. Shouting out the count is easy. Putting your hand there because you heard a voice takes years.']],
    ],
    [['Haruki’nin tokmağı', 'Haruki’s mallet'], ['İyi ritim iki kişiliktir: biri vururken öbürü bekler.', 'A good rhythm takes two: one strikes while the other waits.']],
  ),
  'Mürekkepçi Natsumi': talk(
    ['Hoş geldin {rol}. Ben Natsumi. Ellerime bakma, bu siyahlık çıkmaz; ailede herkesin parmak ucu böyledir.', 'Welcome, {rol}. I’m Natsumi. Never mind my hands, the black does not wash off; everyone in the family has fingertips like these.'],
    [
      [['Mürekkep neden çubuk hâlinde?', 'Why does ink come in a stick?'], ['Yazmadan önce onu taşın üstünde suyla ezersin. O birkaç dakikada ne yazacağını düşünürsün; asıl işe yarayan odur.', 'Before you write, you grind it on a stone with a little water. In those few minutes you think about what to say. That is the useful part.']],
      [['Eviniz bu kadar uzun, içeride kaybolan var mı?', 'Your house is so long. Does anyone get lost in it?'], ['Kedimiz! Sabah mutfaktan girer, öğlen ön kapıdan çıkar. Yolda ne yaptığını bize hiç anlatmaz.', 'Our cat! She goes in by the kitchen in the morning and comes out at the front at noon. She never says what she did on the way.']],
      [['Bu işi sürdürmek zor değil mi?', 'Isn’t it hard to keep this craft going?'], ['Zor. Ama bir mektup yüz yıl sonra da okunuyorsa, o siyahta bizim payımız var. Bu bana yeter.', 'It is. But if a letter can still be read in a hundred years, a little of that black is ours. That is enough for me.']],
    ],
    [['Natsumi’nin çubuğu', 'Natsumi’s ink stick'], ['Mürekkep ağır ağır ezilir; söz de aceleye gelmez.', 'Ink is ground slowly, and words should not be rushed either.']],
  ),
}
