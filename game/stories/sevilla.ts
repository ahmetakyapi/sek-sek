import { talk, type Talk } from './types'

/** Seville: Hikâye Gezisi conversations of the first two townspeople (names match levels.ts). */
export const STORY_SEVILLA: Record<string, Talk> = {
  'Çinici Rafael Usta': talk(
    ['Ben Rafael. Triana’da çini fırınım nehre bakar; sabah ilk iş mavi sırı karıştırırım.', 'I’m Rafael. My tile kiln in Triana looks out on the river; the first thing every morning I stir the blue glaze.'],
    [
      [['Çini neden hiç solmaz?', 'Why do tiles never fade?'], ['Renk fırında camın içine gömülür. Güneş ona dokunur ama alamaz; yüz yıl sonra da parlar. Bir çini kırılır, rengi kırılmaz.', 'The colour is sealed into the glass in the kiln. The sun touches it but cannot take it; it shines a hundred years later. A tile may break, its colour does not.']],
      [['Kaldırımda çatlak çini neden var?', 'Why are there cracked tiles on the pavement?'], ['Bilerek koymadım, ama her usta bir çiniyi kenarda bekletir. Durursan çatlar, atlarsan taşır: Sevilla’nın ritmi gibi.', 'I didn’t put them there on purpose, but every master keeps one tile waiting at the side. Stand and it cracks, jump and it carries: like the rhythm of Seville.']],
      [['Triana’yı neden seversin?', 'Why do you love Triana?'], ['Çünkü burada herkes bir şeyi elleriyle yapar: çini, gitar, ekmek. Nehir de hepsini birlikte dinler.', 'Because everyone here makes something with their hands: tiles, guitars, bread. And the river listens to all of it together.']],
    ],
    [['Rafael Usta’nın sözü', 'Master Rafael’s saying'], ['Mavi sır bir kez pişer ama beklemeyi bilen ustaya yüz yıl parlar.', 'The blue glaze is fired once, but it shines a hundred years for the master who knows how to wait.']],
  ),
  'Çancı Pilar Teyze': talk(
    ['Ben Pilar. Giralda’nın çanlarını kırk yıldır çalarım; kulenin her rampasını gözüm kapalı çıkarım.', 'I’m Pilar. I have rung the bells of the Giralda for forty years; I can climb every ramp of the tower with my eyes closed.'],
    [
      [['İçeride neden merdiven yok?', 'Why are there no stairs inside?'], ['Kule önce minareydi; müezzin günde beş kez çıkardı ve atıyla çıkması daha kolaydı. Rampalar da bu yüzden geniş ve yumuşaktır.', 'The tower began as a minaret; the muezzin climbed it five times a day and riding up was easier. That is why the ramps are wide and gentle.']],
      [['Çanlar neden bu kadar yüksekte?', 'Why are the bells so high up?'], ['Yüksekten çalınan çanın sesi damlara takılmaz, uzaklara gider. Sevilla uyansın diye en yüksek pencereyi seçmişler.', 'Up here the rooftops don’t block the sound, so it carries far. They chose the highest window so that Seville would wake.']],
      [['Okları sen mi kuruyorsun?', 'Do you set the arrows yourself?'], ['Ben yalnız çan çalarım; ok tuzakları nasıl geldi bilmem. Ama zamanında çıkan her zaman yukarıda serin bir rüzgâr bulur.', 'I only ring bells; how the arrow traps got there I don’t know. But whoever climbs on time always finds a cool breeze at the top.']],
    ],
    [['Pilar Teyze’nin öğüdü', 'Auntie Pilar’s advice'], ['Rampa uzun, çan sabırlı: acele eden değil, ritmi tutan tepeye varır.', 'The ramp is long and the bell is patient: it is not the hasty but the one who keeps the rhythm that reaches the top.']],
  ),
}
