import { talk, type Talk } from './types'

/** Edinburgh: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_EDINBURGH: Record<string, Talk> = {
  'Fırıncı Angus Usta': talk(
    ['Ben Angus. Fırınım Royal Mile’ın bir close’unda: dar kapı, uzun kuyruk, sabahın beşinde kokusu sokağa çıkar.', 'I’m Angus. My bakery is down a close off the Royal Mile: a narrow door, a long queue, and by five in the morning the smell is out in the street.'],
    [
      [['Shortbread neden bu kadar sade?', 'Why is shortbread so plain?'], ['Çünkü iyi tereyağı kendi başına yeter: un, şeker, tereyağı, bir de sabır. Hamur dinlenir, fırında bekler; acele edersen sertleşir, beklersen dağılır ve ağızda erir.', 'Because good butter is enough on its own: flour, sugar, butter and some patience. The dough rests, then waits in the oven; hurry it and it turns hard, wait and it falls apart and melts in the mouth.']],
      [['Tartan her aileye ayrı mı?', 'Is there a tartan for every family?'], ['Çoğunun öyle: klanın deseni, renkleri, bir de hikâyesi var. Benimki beyaza çalıyor: desen değil, un.', 'For most, yes: a clan has its pattern, its colours and its story. Mine looks a bit white; that is not the pattern, it is flour.']],
      [['Top saatinden önce uyanır mısınız?', 'Do you wake before the gun?'], ['Ben topun sesinden çok önce kalkarım; top birde patlarken son tepsi fırından çıkar.', 'I’m up long before the gun; by the time it fires at one, the last tray is coming out of the oven.']],
    ],
    [['Angus Usta’nın sözü', 'Master Angus’s saying'], ['Hamur da yol da dinlenir: dalgayı bekle, arkasından yürü, ağzında erisin.', 'Dough and road both rest: wait for the wave, walk behind it, and let it melt on the tongue.']],
  ),
  'Close Sakini Morag Teyze': talk(
    ['Ben Morag. Royal Mile’daki close’ların birinde doğdum; evim bir merdiven, komşum bir ok kadar hızlı.', 'I’m Morag. I was born in one of the closes of the Royal Mile; my home is a staircase and my neighbour is as quick as an arrow.'],
    [
      [['Close nedir?', 'What is a close?'], ['Ana caddeden yanlara açılan dar, merdivenli aralık: iki yanı yüksek evler, ortası gün ışığına hasret. Bazısı bir avluya çıkar, bazısı bir bahçeye; Anchor Close ve Advocate’s Close gibi.', 'A narrow stepped passage off the main street: tall houses on both sides and daylight barely reaching the middle. Some lead to a courtyard, some to a garden; Anchor Close and Advocate’s Close are two.']],
      [['Mary King’s Close gerçekten yer altında mı?', 'Is Mary King’s Close really underground?'], ['Üstü sonradan binalarla kapandı; sokak aşağıda kaldı, bugün gezilebiliyor. Hayaletlerden çok fısıltı vardır orada; rehber anlatır, taş dinler.', 'It was later built over, so the street was left below; today you can visit it. There are more whispers than ghosts; the guide tells and the stones listen.']],
      [['Greyfriars Bobby kimdi?', 'Who was Greyfriars Bobby?'], ['Küçük bir Skye teriyeri: sahibinin mezarının başında on dört yıl nöbet tuttuğu anlatılır. Heykelinin burnunu okşayan çok ama metal aşınıyor; ben bakarım, dokunmam.', 'A little Skye terrier who is said to have kept watch at his master’s grave for fourteen years. Many people rub the nose of his statue, but the metal is wearing away; I look, but I don’t touch.']],
    ],
    [['Morag Teyze’nin öğüdü', 'Auntie Morag’s advice'], ['Dar yer geniş yürek ister: duvardan duvara, ok geçince, sabırla.', 'A narrow place needs a wide heart: wall to wall, once the arrow has passed, with patience.']],
  ),
}
