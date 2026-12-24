import { talk, type Talk } from './types'

/** Yogyakarta: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_YOGYAKARTA: Record<string, Talk> = {
  'Gudegçi Sulastri': talk(
    ['Sugeng rawuh {rol}, otur şöyle hasıra! Ben Sulastri. Çömleği akşam ocağa koyarım, sabah şehir kokusuna uyanır.', 'Sugeng rawuh, {rol}, sit here on the mat! I’m Sulastri. I put the pot on in the evening, and in the morning the city wakes to the smell.'],
    [
      [['Gudeg neden bu kadar kahverengi?', 'Why is gudeg so brown?'], ['Tencerenin dibine tik ağacı yaprağı sererim, rengi ondan gelir. Tadı da palmiye şekerinden. Aceleye gelmez; kaynayan değil, uyuyan yemektir bu.', 'I line the pot with teak leaves, and that’s where the colour comes from. The sweetness is palm sugar. You can’t rush it; this dish doesn’t boil, it dozes.']],
      [['Çömlekler kendi mi yürüdü?', 'Did the pots walk off on their own?'], ['Gongun ritmine uymuş olmalılar! Sen de sokakta dikkat et, burada ayak kulaktan emir alır. Bulursan kapağını açma, kokusuna bütün Malioboro toplanır.', 'They must have fallen in step with the gong! Mind yourself on the street, here your feet take orders from your ears. If you find them, keep the lids on, or all of Malioboro will come running.']],
      [['Bu tarif kimden kaldı?', 'Whose recipe is this?'], ['Annemden. Ölçü sormuştum, “Sabah ezanına kadar” dedi, başka da bir şey demedi. Şimdi kızım soruyor, ben de aynısını söylüyorum.', 'My mother’s. I asked her for the measures and she said, “Until the dawn call,” and nothing else. Now my daughter asks me, and I tell her the same.']],
    ],
    [['Sulastri’nin çömleği', 'Sulastri’s pot'], ['Bazı tatların tarifi gram değil, gecedir.', 'Some flavours aren’t measured in grams but in nights.']],
  ),
  'Saray Görevlisi Wiryo': talk(
    ['Hoş geldin {rol}. Ben Wiryo, sarayın abdi dalemlerindenim. Yalın ayak yürürüz ki avlunun kumu bizi tanısın.', 'Welcome, {rol}. I’m Wiryo, one of the abdi dalem who serve the palace. We walk barefoot so that the sand of the courtyard knows us.'],
    [
      [['Abdi dalem ne iş yapar?', 'What does an abdi dalem do?'], ['Kimi çay taşır, kimi gamelan çalar, kimi bir kapıyı bekler. Aylığımız azdır ama işimizin adı büyüktür. Ben kırk yıldır aynı avluyu süpürürüm, avlu her sabah başkadır.', 'Some carry tea, some play the gamelan, some keep a door. The pay is small but the name of the work is large. I have swept the same courtyard for forty years, and every morning it is a different courtyard.']],
      [['Siz de sek sek oynar mısınız?', 'Do you play hopscotch too?'], ['Şşt! Görev bitince, kimse yokken. Taşım hâlâ cebimde. Dizlerim ikinci turda itiraz eder, ben de onlara saygı gösterip otururum.', 'Shh! After my shift, when nobody is around. I still keep my stone in my pocket. My knees object on the second round, so I show them respect and sit down.']],
      [['Bu avluda en çok neyi seversiniz?', 'What do you love most in this courtyard?'], ['Gamelan sustuktan sonraki sessizliği. Son gong uzun uzun söner; o bitene kadar kimse konuşmaz. Saygı bazen yalnız bir sesin bitmesini beklemektir.', 'The silence after the gamelan stops. The last gong takes a long time to fade, and nobody speaks until it has. Sometimes respect is only waiting for a sound to finish.']],
    ],
    [['Wiryo’nun taşı', 'Wiryo’s stone'], ['Taşı attığın kareye basmazsın; ona yer açarsın.', 'You don’t step on the square where your stone lands; you make room for it.']],
  ),
}
