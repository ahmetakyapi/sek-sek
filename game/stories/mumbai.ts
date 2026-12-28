import { talk, type Talk } from './types'

/** Mumbai: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_MUMBAI: Record<string, Talk> = {
  'Dublör Eğitmeni Meher': talk(
    ['Hoş geldin {rol}! Ben Meher. İnsanlara düşmeyi öğretirim, sonra da kalkmayı.', 'Welcome, {rol}! I’m Meher. I teach people how to fall, and then how to get up.'],
    [
      [['En zor düşüş hangisi?', 'Which fall is the hardest?'], ['Alçak olanı. Yüksekte herkes dikkat eder; iki basamakta kimse etmez.', 'The low one. Everyone is careful up high; nobody is careful on two steps.']],
      [['Hiç kendi dublörünüz oldu mu?', 'Have you ever had a double yourself?'], ['Bir kez. Çay molasında yerime o geçti, kimse fark etmedi. Üstelik o daha çok alkış aldı!', 'Once. She stood in for me during the tea break and nobody noticed. Worse, she got more applause!']],
      [['Bu işte neye güvenirsiniz?', 'What do you rely on in this job?'], ['Minderi kendi elimle koymaya. Bir de minderi benim için koyan arkadaşıma, her sabah aynı saatte gelir.', 'On laying the mat with my own hands. And on the friend who lays it for me; she comes at the same hour every morning.']],
    ],
    [['Meher’in minderi', 'Meher’s mat'], ['Cesaret atlamak değil, önce nereye düşeceğine bakmaktır.', 'Courage is not the jump. It is looking first at where you will land.']],
  ),
  'Çamaşırcı Damodar': talk(
    ['Buyur {rol}, ıslak taşa basma! Ben Damodar. Bu tekne babamındı, şimdi benim, yağmurda hepimizin.', 'Come in, {rol}, and mind the wet stone! I’m Damodar. This wash pen was my father’s, now it is mine, and when it rains it belongs to us all.'],
    [
      [['Bu kadar gömlek hiç karışmaz mı?', 'Do all these shirts never get mixed up?'], ['Her birinin yakasında küçük bir işaret var. Ben harflerden önce o işaretleri okumayı öğrendim.', 'Each one has a small mark inside the collar. I learned to read those marks before I learned my letters.']],
      [['Yağmurda ne yapıyorsunuz?', 'What do you do when it rains?'], ['Muson dört ay sürer, gömlek dört ay beklemez! İçeri asarız, bir gözümüz bulutta olur.', 'The monsoon lasts four months, and no shirt waits four months! We hang them inside and keep one eye on the clouds.']],
      [['İşinizin en güzel anı hangisi?', 'What is the best moment of your work?'], ['İkindi. Bütün ipler dolunca avlu bayram yerine döner; bir dakika durur, bakarız.', 'Late afternoon. When every line is full the yard looks like a festival; we stop for a minute, just to look.']],
    ],
    [['Damodar’ın ipi', 'Damodar’s line'], ['Küçük bir işaret, koca şehirde bir gömleği evine götürür.', 'One small mark can bring a shirt home across a whole city.']],
  ),
}
