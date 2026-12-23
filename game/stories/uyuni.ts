import { talk, type Talk } from './types'

/** Uyuni: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_UYUNI: Record<string, Talk> = {
  'Tuzcu Fermín': talk(
    ['Hoş geldin {rol}! Ben Fermín. Sabah tuz kürer, öğleden sonra ondan lama oyarım. Elime bakma, çatlaklar da tuzdan.', 'Welcome, {rol}! I’m Fermín. In the morning I rake salt, in the afternoon I carve llamas from it. Never mind my hands, the cracks are salt too.'],
    [
      [['Tuzu neden küçük tepeler yapıyorsunuz?', 'Why do you pile the salt into little hills?'], ['Suyu süzülsün, rüzgâr kurutsun diye. Düz bırakırsan altı hep ıslak kalır. Tepe yapınca tuz kendi kendine hafifler.', 'So the water drains and the wind can dry it. Leave it flat and the bottom stays wet. Pile it up and the salt grows light all by itself.']],
      [['Oyduğun lamalar yağmurda erimiyor mu?', 'Don’t your llamas melt in the rain?'], ['Eriyor! Geçen yıl bir sürüm vardı, yağmurdan sonra üç koyunla bir tavşan kaldı.', 'They do! Last year I had a whole herd. After the rain I was left with three sheep and a rabbit.']],
      [['Bu kadar beyazın içinde yolunu nasıl buluyorsun?', 'How do you find your way in so much white?'], ['Babam öğretti: önüne değil, uzaktaki dağa bak. Yakındaki her yer birbirine benzer. Dağ ise hep yerinde durur ve seni eve götürür.', 'My father taught me: don’t look at your feet, look at the far mountain. Everything near looks the same. The mountain stays where it is, and it brings you home.']],
    ],
    [['Fermín’in öğüdü', 'Fermín’s advice'], ['Ayna sana göğü gösterir, yolu değil. Yolu ayağının sesi söyler.', 'The mirror shows you the sky, not the road. It is the sound of your step that tells you the road.']],
  ),
  'Otelci Lidia': talk(
    ['Gel {rol}, içerisi sıcak. Ben Lidia. Tuz tuğladan duvar ördük, tuzdan sandalye yaptık; battaniyeler neyse ki yün.', 'Come in, {rol}, it’s warm. I’m Lidia. We built the walls from salt bricks and the chairs from salt; the blankets, thankfully, are wool.'],
    [
      [['Tuzdan duvar nasıl ayakta duruyor?', 'How does a wall of salt stay up?'], ['Tuğlaları düzlükten keseriz, aralarına tuzlu su süreriz. Kuruyunca tek parça olur. Yağmurdan sonra da biraz onarırız, ev dediğin zaten bakım ister.', 'We cut the bricks from the flat and brush salt water between them. Once it dries it is all one piece. After the rains we patch it a little; any home needs looking after.']],
      [['Çorbaya tuz lazım olursa ne yapıyorsunuz?', 'What do you do when the soup needs salt?'], ['Kaşığı duvara sürtüyorum desem inanır mısın? Misafirlerin yarısı inanıyor!', 'Would you believe I rub the spoon on the wall? Half my guests do!']],
      [['Geceleri burası çok sessiz olmalı.', 'It must be very quiet here at night.'], ['O kadar sessiz ki kendi adımını duyarsın. İlk gece herkesi ürkütür. Sonra anlarlar: yankı seni takip etmez, sana eşlik eder.', 'So quiet you hear your own step. It frightens everyone the first night. Then they understand: an echo does not follow you, it keeps you company.']],
    ],
    [['Lidia’nın sözü', 'Lidia’s saying'], ['Acele eden kapıyı kapalı bulur. Önce dur, bıraktığın ses senden önce varsın.', 'Hurry and you will find the door shut. Stand still first, and let the sound you leave arrive before you.']],
  ),
}
