import { talk, type Talk } from './types'

/** Siem Reap: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SIEMREAP: Record<string, Talk> = {
  'Palmiye Şekercisi Sokha': talk(
    ['Suosdey, yolcu! Ben Sokha. Güneş doğmadan palmiyeye çıkarım, sen uyanınca kazan çoktan kaynıyordur.', 'Suosdey, traveller! I’m Sokha. I climb the palm before sunrise; by the time you wake up my pot is already boiling.'],
    [
      [['Bir ağaçtan kaç kutu şeker çıkar?', 'How many boxes of sugar come from one tree?'], ['Bir kazan su, bir avuç şeker olur. Acele kaynatırsan yanar, ağır kaynatırsan altın gibi parlar.', 'A whole pot of juice makes a handful of sugar. Boil it in a hurry and it burns; boil it slowly and it shines like gold.']],
      [['Yukarıdayken hiç korktuğun oldu mu?', 'Have you ever been scared up there?'], ['Bir kere maymun kovamı kaptı! Ben korkmadım, kova korktu; ta aşağıya kadar bağırdı.', 'Once a monkey grabbed my bucket! I was not scared, the bucket was; it clanged all the way down.']],
      [['Palmiyeye tırmanmayı sana kim gösterdi?', 'Who showed you how to climb the palms?'], ['Babamdan. Bambu merdivenin her basamağını sayarak çıkardı. Hâlâ sayarım; sayarken onun sesi de yanımda çıkar.', 'My father. He counted every rung of the bamboo ladder as he climbed. I still count, and his voice climbs with me.']],
    ],
    [['Sokha’nın basamakları', 'Sokha’s rungs'], ['Yükseğe çıkan, her basamağı sayandır.', 'Whoever climbs high is the one who counts each rung.']],
  ),
  'Taş Ustası Vannak': talk(
    ['Hoş geldin. Ben Vannak, yıkılan taşları yerine koyarım. Bazen bir parçanın yerini bulmak bir ay sürer.', 'Welcome. I’m Vannak, I put fallen stones back in their place. Sometimes it takes a month to find where one piece belongs.'],
    [
      [['Bir taşın yerini nasıl buluyorsunuz?', 'How do you find a stone’s place?'], ['Kenarına bakarım, komşusunu ararım. Büyük bir bulmaca bu; ama kutusunun üstünde resmi yok.', 'I look at its edge and search for its neighbour. It is a big puzzle, only there is no picture on the box.']],
      [['Taş yüzler geceleri konuşuyor mu?', 'Do the stone faces talk at night?'], ['Konuşsalar duyardım, öğle uykusuna hep onların gölgesinde yatarım. Yalnız gülüyorlar; galiba horladığım için.', 'I would have heard them, I always nap in their shade. They only smile; I think it is because I snore.']],
      [['Bu yüzlere baktıkça ne hissediyorsunuz?', 'What do you feel when you look at these faces?'], ['Sabır. Onları yontan ustanın adını kimse bilmiyor, ama gülümsemesi burada. İyi iş böyle kalır.', 'Patience. Nobody knows the name of the one who carved them, but the smile is still here. That is how good work lasts.']],
    ],
    [['Vannak’ın öğüdü', 'Vannak’s advice'], ['Her taşın bir komşusu vardır; aramaktan vazgeçme.', 'Every stone has a neighbour; do not give up looking.']],
  ),
}
