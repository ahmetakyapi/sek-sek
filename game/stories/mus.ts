import { talk, type Talk } from './types'

/** Muş: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_MUS: Record<string, Talk> = {
  'Kilimci Mihriban Usta': talk(
    ['Hoş geldin {rol}! Ben Mihriban, tezgâhımda kilim dokurum. Bak, şu kızıl desen Muş lalesi; ilmek ilmek bir haftada açtı.', 'Welcome, {rol}! I’m Mihriban, and I weave kilims at my loom. Look, that red pattern is the Muş tulip; it bloomed row by row in a week.'],
    [
      [['Lale deseni ilmeğe nasıl geçer?', 'How does a tulip pattern get into the weave?'], ['Baharda ovaya çıkar, bir laleyi uzun uzun seyrederim, hiç koparmam. Yaprağın kıvrımını aklıma yazarım, akşam tezgâhta parmaklarım hatırlar.', 'In spring I go out to the plain and gaze at a tulip for a long time, never picking it. I write the curve of its petals in my mind, and in the evening my fingers remember it at the loom.']],
      [['Bu kilime basmaya kıyılır mı?', 'Could anyone bear to step on this kilim?'], ['Kilim basılsın diye dokunur canım! Ama çamurlu ayakkabıyla basanın ayağına mekik atarım, haberin olsun.', 'A kilim is woven to be walked on, dear! But whoever steps on it in muddy shoes gets a shuttle thrown at their feet, just so you know.']],
      [['Tezgâhın başına ilk kim oturttu sizi?', 'Who first sat you down at the loom?'], ['Anneannem. Uzun kış gecelerinde yanına alır, ipi tutmayı öğretirdi. Ellerim onun ellerinden öğrendi; her kilimde bir ilmek de onun için atarım.', 'My grandmother. On long winter nights she kept me beside her and taught me to hold the yarn. My hands learned from hers; in every kilim I weave one thread for her.']],
    ],
    [['Dokuyucunun Sözü', 'The Weaver’s Saying'], ['Mihriban Usta deftere yazdırdı: “Kilim acele dokunmaz. Her ilmek bir gün, her desen bir mevsim; sabredenin ayağı ısınır.”', 'Master Mihriban had you write in the notebook: “A kilim is never woven in a hurry. Each row a day, each pattern a season; the patient one’s feet stay warm.”']],
  ),
  'Tarih Öğretmeni Faik': talk(
    ['Gel {rol}, ders açık havada bugün! Ben Faik, Malazgirt’te tarih öğretirim. Öğrencilerim bu ovayı kitaptan değil, toprağından tanır.', 'Come, {rol}, today’s lesson is outdoors! I’m Faik, and I teach history in Malazgirt. My students know this plain from its soil, not from books.'],
    [
      [['Savaş tam olarak bu ovada mı oldu?', 'Did the battle really happen on this very plain?'], ['Yeri tam bilinmez, tarihçiler hâlâ tartışır. Ama ova budur: Alparslan’ın atlıları bu otların üstünden geçti, eminim.', 'Its exact place is unknown; historians still argue about it. But this is the plain: Alp Arslan’s riders crossed this very grass, I’m sure of it.']],
      [['Sınavda en çok hangi tarih çıkar?', 'Which date comes up most in your exams?'], ['Hangisi olacak, bin yetmiş bir! Bilmeyen öğrenci ovanın bir ucundan öbür ucuna koşar. Kimse unutmuyor, tuhaf.', 'Which do you think? Ten seventy-one! A student who forgets runs from one end of the plain to the other. Strangely, nobody forgets.']],
      [['Bu topraklar size ne öğretti?', 'What have these lands taught you?'], ['Bir kapı açmanın bir günde olduğunu, o kapıyı korumanın bin yıl sürdüğünü. Çocuklara da bunu anlatırım.', 'That opening a gate takes a day, and keeping it takes a thousand years. That is what I tell the children too.']],
    ],
    [['Öğretmenin Sözü', 'The Teacher’s Saying'], ['Faik Öğretmen deftere yazdırdı: “Tarih yalnız kitapta durmaz; ovada, taşta, rüzgârda da yazılıdır. Okumayı bilene her yer kitaptır.”', 'Faik the teacher had you write in the notebook: “History doesn’t live only in books; it is written on the plain, in the stone, in the wind. For one who can read, every place is a book.”']],
  ),
}
