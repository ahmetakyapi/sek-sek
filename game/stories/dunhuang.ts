import { talk, type Talk } from './types'

/** Dunhuang: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_DUNHUANG: Record<string, Talk> = {
  'Yeşim Ustası Changming': talk(
    ['Hoş geldin {rol}! Ben Changming. Taşı kesmem, inceltirim; acele eden elinde tozla kalır.', 'Welcome, {rol}! I’m Changming. I don’t cut the stone, I thin it; the hasty end up with a handful of dust.'],
    [
      [['Bardak neden bu kadar ince?', 'Why is the cup so thin?'], ['Ay ışığına tutunca parlasın diye. Eski bir şiirde üzüm şarabını böyle bardaktan içerler. Ben çay koyarım, o da şikâyet etmez.', 'So that it glows when you hold it up to the moon. In an old poem they drink grape wine from cups like these. I pour tea in mine and it has never complained.']],
      [['Kaç bardak kırdın bugüne kadar?', 'How many cups have you broken so far?'], ['Saymadım, süpürdüm. Bahçemin yolu yeşimden: şehrin en pahalı patikası benim beceriksizliğim!', 'I never counted, I swept. My garden path is paved with jade: the most expensive trail in town is my own clumsiness!']],
      [['Bu işi kime öğretiyorsun?', 'Who are you teaching the craft to?'], ['Kızıma. İlk yıl yalnız taşı dinletirim. Parmağıyla vurur, çatlağı sesinden bulur. Geçen gün benim duymadığımı duydu; o akşam erken kapattım, sevinçten.', 'My daughter. For the first year she only listens to the stone. She taps it and finds the crack by ear. The other day she heard one I had missed; I closed early that evening, out of joy.']],
    ],
    [['Changming’in ışığı', 'Changming’s light'], ['Taşı incelt ki ışık içinden geçsin; insan da böyledir.', 'Thin the stone until light comes through. People are no different.']],
  ),
  'Kılavuz Yulan': talk(
    ['Merhaba {rol}, atkını sıkı bağla. Ben Yulan. Kırk yıldır bu kayaların arasında yol gösteririm, yine de her sabah yol değişmiş olur.', 'Hello, {rol}, tie your scarf tight. I’m Yulan. For forty years I have guided people between these rocks, and still the way is different every morning.'],
    [
      [['Kayalara bu biçimi kim verdi?', 'Who gave the rocks these shapes?'], ['Rüzgâr. Yumuşağını alıp götürdü, sertini bıraktı. Şurada bir gemi filosu, orada bir tavus kuşu görürsün; öğlen bakarsan hepsi yine kaya.', 'The wind. It carried off the soft parts and left the hard ones. You’ll see a fleet of ships there and a peacock over here; look at noon and they are all rocks again.']],
      [['Şeytanla hiç karşılaştın mı?', 'Have you ever met the devil?'], ['Bir gece sandım ki geldi. Meğer kendi çaydanlığım ötüyormuş. O günden beri ikimiz de daha az ses çıkarırız.', 'One night I thought he had come. It was my own kettle whistling. We have both been quieter ever since.']],
      [['Çölde yolunu nasıl buluyorsun?', 'How do you find your way in the desert?'], ['Dururum. Yürürken insan yalnız ayağını görür. Annem kaybolunca otur derdi; ilk öğrendiğim ve en geç anladığım şey budur.', 'I stop. While you walk you only see your feet. My mother used to say, sit down when you are lost; it was the first thing I learned and the last I understood.']],
    ],
    [['Yulan’ın pusulası', 'Yulan’s compass'], ['Kum izini siler, ama nereye baktığını silemez.', 'Sand can erase your tracks, but not what you have seen.']],
  ),
}
