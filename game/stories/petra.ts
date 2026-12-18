import { talk, type Talk } from './types'

/** Petra: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_PETRA: Record<string, Talk> = {
  'Bedevi Çaycı Atallah Usta': talk(
    ['Merhaba, yolcu! Ben Atallah. Siq’ın girişinde cezvemi kömüre koyarım; adaçayı kokusu kanyonun içine kadar gider.', 'Welcome, traveller! I’m Atallah. I put my pot on the coals at the mouth of the Siq; the smell of sage reaches deep into the canyon.'],
    [
      [['Bedevi çayı nasıl demlenir?', 'How is Bedouin tea brewed?'], ['Cezvede adaçayı ve bolca şekerle kömür ateşinde üç kez köpürtülür. Acele edene çay vermem: çay da misafirlik de sabırla olur.', 'Sage and plenty of sugar go into the pot and it is foamed three times on the coals. I don’t serve tea to the hasty: tea and hospitality both take patience.']],
      [['Deve çayı sever mi?', 'Do camels like tea?'], ['Çayı sevmez ama şekeri tanır. Cebimde bir tane taşısam hemen sezer; ben de bu yüzden cebimi kapalı tutarım.', 'It doesn’t care for tea but it knows sugar. If I carry a lump in my pocket it senses it at once, so I keep my pocket closed.']],
      [['Siq’ı yürümek nasıl bir şey?', 'What is it like to walk the Siq?'], ['İki yanda kızıl duvar, tepede ince bir gök şeridi. Ses duvardan duvara gider; adımının bile yankısı olur, insan kendi nefesini duyar.', 'Red walls on both sides, a thin strip of sky above. Sound travels wall to wall; even your footstep has an echo, and you hear your own breath.']],
    ],
    [['Atallah Usta’nın sözü', 'Master Atallah’s saying'], ['Bacada da çayda da sırayla: önce duvara, sonra göğe, sonra dostuna.', 'In the shaft and with tea alike, in order: first the wall, then the sky, then your friend.']],
  ),
  'Baharatçı Hanan Teyze': talk(
    ['Ben Hanan. Hazine’ye giden yolda baharat satarım; kimyonu sabah ışığında tanırım, kokusu pembe taşa karışır.', 'I’m Hanan. I sell spices on the road to the Treasury; I know cumin in the morning light, its smell mixes with the pink stone.'],
    [
      [['Hazine’nin cephesi gün içinde neden renk değiştirir?', 'Why does the Treasury’s facade change colour during the day?'], ['Kumtaşı ışığı yutar ve geri verir: sabah pembe, öğle kızıl, akşam bakır görünür. Ben baharatı bu renge göre kavururum.', 'The sandstone swallows the light and gives it back: pink in the morning, red at noon, copper in the evening. I roast my spices by that colour.']],
      [['Hazine’nin içinde gerçekten altın var mı?', 'Is there really gold inside the Treasury?'], ['Var: sabrın altını. İçi boş odalardır ama dışında yirmi yüzyıllık bir hikâye durur; ben ondan fazlasını isteyene baharat satmam.', 'There is: the gold of patience. The rooms inside are bare but twenty centuries of story stand outside; I don’t sell spice to anyone who wants more.']],
      [['Neden iki dünya, gündüz ve gece?', 'Why two worlds, day and night?'], ['Işık gelince bir şey görünür, gidince bir başkası. Kapıyı bulan, hangi taşın hangi ışıkta durduğunu bilendir.', 'When the light comes one thing appears, when it goes another. The one who finds the door is the one who knows which stone stands in which light.']],
    ],
    [['Hanan Teyze’nin öğüdü', 'Auntie Hanan’s advice'], ['Baharat da ışık da zamanında: erken serpersen uçar, geç kalırsan kokmaz.', 'Spice and light both in their time: sprinkle early and it blows away, late and it has no scent.']],
  ),
}
