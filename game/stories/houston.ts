import { talk, type Talk } from './types'

/** Houston: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_HOUSTON: Record<string, Talk> = {
  'Roketçi Darlene': talk(
    ['Howdy {rol}! Ben Darlene. Kırk yıldır aynı roketin tozunu alırım, daha yarısına gelemedim.', 'Howdy, {rol}! I’m Darlene. I have been dusting the same rocket for forty years and I am not halfway yet.'],
    [
      [['Bu roket hiç uçtu mu?', 'Did this rocket ever fly?'], ['Bu uçmadı, kardeşleri uçtu. O da bekledi, bekledi, sonra yattı. Yine de her sabah motorlarına günaydın derim.', 'This one did not; its sisters did. It waited and waited, and then it lay down. I still say good morning to its engines every day.']],
      [['Yan yatınca uykusu mu geldi?', 'Did it lie down because it was sleepy?'], ['Sen de yüz on metre boyunda ol, bakalım ayakta uyuyabiliyor musun! Bir kez horladığını duydum, meğer klimaymış.', 'Try being a hundred and ten metres tall and see if you can sleep standing up! I heard it snore once. It turned out to be the air conditioning.']],
      [['Onu yapanları tanıdın mı?', 'Did you know the people who built it?'], ['Annem kablo örerdi. Adı hiçbir armada yazmaz ama ben hangi kablonun onun olduğunu bilirim. Büyük işler böyle, bin küçük elden çıkar.', 'My mother wove the wiring. No patch carries her name, but I know which cables are hers. Great things are like that, made by a thousand small hands.']],
    ],
    [['Darlene’in sözü', 'Darlene’s saying'], ['Ay’a bakan çok olur, vidayı sıkan az. İkisi de gerekir.', 'Many look at the Moon, few tighten the bolts. You need both.']],
  ),
  'Dalgıç Emmett': talk(
    ['Selam {rol}! Ben Emmett. İşim, astronotların suda düşmemesini sağlamak. Tuhaf ama maaşı iyi.', 'Hi, {rol}! I’m Emmett. My job is to keep astronauts from falling, under water. Strange work, but it pays.'],
    [
      [['Neden suda çalışıyorlar?', 'Why do they practise in water?'], ['Giysiye tam ayarında ağırlık takarız: ne batar ne çıkar. Uzaya en çok benzeyen yer, bizim havuzun ortasıdır.', 'We weigh the suit just right, so it neither sinks nor rises. The place most like space is the middle of our pool.']],
      [['Havuzda balık var mı?', 'Are there any fish in the pool?'], ['Bir kez plastik bir ördek bırakmıştım. Üç hafta boyunca raporlara “tanımlanamayan cisim” diye geçti.', 'I once let a rubber duck loose. For three weeks it appeared in the reports as an “unidentified object”.']],
      [['En çok neye dikkat ediyorsun?', 'What do you watch most closely?'], ['Nefese. Biri acele edince kabarcıkları sıklaşır. Yanına yüzer, elimi kaldırırım: yavaş. Suda öğrendim, kıyıda da işe yarıyor.', 'Breathing. When someone hurries, the bubbles come faster. I swim over and raise my hand: slowly. I learned it in the water, and it works on land too.']],
    ],
    [['Emmett’in kuralı', 'Emmett’s rule'], ['Hangi yönün yukarı olduğunu unutursan kabarcıklarına bak.', 'If you forget which way is up, look at your bubbles.']],
  ),
}
