import { talk, type Talk } from './types'

/** Şiraz: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SIRAZ: Record<string, Talk> = {
  'Orsi Ustası Siyavuş': talk(
    ['Hoş geldin {rol}! Ben Siyavuş. Pencere yaparım; camı ben keserim, rengi güneş dağıtır.', 'Welcome, {rol}! I’m Siavash. I make windows; I cut the glass, and the sun hands out the colours.'],
    [
      [['Bir pencerede kaç cam var?', 'How many panes go into one window?'], ['Saymayı küçükken bıraktım. Biri eksikse zaten ışık söyler, yerde bir delik kalır.', 'I gave up counting as a boy. If one is missing the light tells you: there is a hole on the floor.']],
      [['En çok hangi rengi seversiniz?', 'Which colour is your favourite?'], ['Müşterinin beğenmediğini. O camlar bana kalır, evimin penceresi bayram yeri gibi!', 'The one the customer turns down. I get to keep those, and my own window at home looks like a fairground!']],
      [['Elleriniz hiç titremez mi?', 'Do your hands never shake?'], ['Artık titrer. Son parçayı kızım yerleştirir, ben de ilk ışığı beklerim. Güzel iş bölümü.', 'They do now. My daughter fits the last piece, and I wait for the first light. It is a good way to share the work.']],
    ],
    [['Siyavuş’un penceresi', 'Siavash’s window'], ['Cam hep oradadır; rengi görmek için ışığı beklemek gerekir.', 'The glass is always there; to see the colour you have to wait for the light.']],
  ),
  'Gülsuyucu Golnar': talk(
    ['Gel {rol}, bileğini uzat da bir damla süreyim. Ben Golnar; bu çarşıda beni kokumdan bulurlar.', 'Come, {rol}, hold out your wrist for a drop. I’m Golnar; in this bazaar people find me by the scent.'],
    [
      [['Gül suyu nasıl yapılır?', 'How do you make rose water?'], ['Yaprağı suyla kaynatır, buharını soğuturum. Sabır ister; kazanın başında şiir okurum, iki gazel bir şişe eder.', 'I boil the petals in water and cool the steam. It takes patience; I read poems by the pot, and two of them make a bottle.']],
      [['Arılar sizi rahatsız etmiyor mu?', 'Don’t the bees bother you?'], ['Biri her gün gelir, bir tur atar, gider. Müşteri mi, rakip mi, hâlâ anlayamadım!', 'One comes every day, does a lap and leaves. Customer or competitor, I still cannot tell!']],
      [['Bu tezgâh sizden önce kimindi?', 'Whose stall was this before you?'], ['Kayınvalidemindi. İlk yıl hiç konuşmadık, yalnız çalıştık. Sonra bana kazanını bıraktı; meğer çoktan sevmiş.', 'It was my mother-in-law’s. The first year we hardly spoke, we only worked. Then she left me her copper pot; it turned out she had loved me all along.']],
    ],
    [['Golnar’ın kazanı', 'Golnar’s copper pot'], ['Güzel koku acele etmez; önce ısınır, sonra damla damla gelir.', 'A good scent is never in a hurry; it warms up first, then comes drop by drop.']],
  ),
}
