import { talk, type Talk } from './types'

/** Varanasi: first two townspeople's Story Trip talk (names match levels.ts). */
export const STORY_VARANASI: Record<string, Talk> = {
  'Uçurtmacı Raju': talk(
    ['Ben Raju. Assi’nin arka sokağında bambu ve ince kâğıttan uçurtma yaparım; ipini kendim sararım, kuşlara yazık diye cam sürmem; rüzgârı elimle tartarım.', 'I’m Raju. In the back lane of Assi I make kites from bamboo and thin paper; I wind the string myself, with no glass on it for the birds’ sake, and weigh the wind with my hand.'],
    [
      [['Uçurtma uçurmak neden bu kadar sevilir?', 'Why is flying kites so loved here?'], ['Ocak ortasında bütün şehir çatıya çıkar; komşunun uçurtmasını kesmek de, kesilmek de oyunun parçasıdır. Gün boyu gökyüzü bir pazar yeri gibi renk renk olur.', 'In mid-January the whole city climbs to the roofs; cutting the neighbour’s kite, or being cut, is part of the game. All day the sky looks like a market, full of colour.']],
      [['Makaklar uçurtmanı kapar mı?', 'Do the macaques snatch your kites?'], ['Kapar ama ciddiye almazlar, oyun sanırlar. Ben uçurtmayı çatının iç yanında tutarım; uçurtma da kandil yağı da gözden ırak kalmasın.', 'They do, but they hardly take it seriously, they think it is a game. I keep my kite on the inner side of the roof; neither kite nor lamp oil should be left out of sight.']],
      [['Kandili neden aynayla yönlendiriyorsunuz?', 'Why do you steer the lamp with a mirror?'], ['Işık düz gider, nehir kıvrılır; ışığı döndüren aynadır. Aynaya inince bir çeyrek döner, kapı da ışığı görünce açılır. Önce nereye gideceğini düşün, sonra in.', 'Light goes straight, the river bends; it is the mirror that turns the light. Land on it and it turns a quarter, and the gate opens when it sees the light. First think where the ray should go, then land.']],
    ],
    [['Raju’nun sözü', 'Raju’s saying'], ['İpi sıkı tut ama salmasını da bil: uçurtma yükselmek için ipin biraz boşluğunu da ister.', 'Hold the string firm, but know when to let it run: a kite needs some slack to climb.']],
  ),
  'Kayıkçı Dilip': talk(
    ['Ben Dilip. Gün doğmadan kayığı Assi’den çıkarırım; Ganj’ın en sakin saati şafaktır, kürek bile fısıldar.', 'I’m Dilip. I take my boat out from Assi before sunrise; dawn is the Ganga’s calmest hour, even the oar whispers.'],
    [
      [['Gatlara kayıktan bakmak neden bambaşka?', 'Why is it different to see the ghats from a boat?'], ['Basamaklar tek tek görünmez, bir sıra olur: yıkananlar, kandil satanlar, çanlar. Şehri nehirden okursun; sözcükler değil, ışık anlatır.', 'The steps do not show one by one, they become a line: bathers, lamp sellers, bells. You read the city from the river; light tells it, not words.']],
      [['Kayığın sırasını neden bekliyoruz?', 'Why do we wait for the boat’s turn?'], ['Nehir acele edilen yer değil. Tekne kıyıya yaklaşınca bineceksin; ortada atlarsan akıntı karar verir. Sabırlı olan karşıya kuru ayakla geçer.', 'The river is no place to hurry. You board when the boat comes near the bank; jump in the middle and the current decides. The patient cross with dry feet.']],
      [['Geceleri nehre neden küçük kandiller bırakılır?', 'Why are little lamps set on the river at night?'], ['Yaprak kayıklara konmuş minik kandiller dilekle bırakılır; akıntı onları yavaşça taşır. Hiçbirini yakalamaya çalışma: ışık yoluna gitsin.', 'Tiny lamps on leaf boats are set afloat with a wish; the current carries them slowly. Do not try to catch any: let the light go its way.']],
    ],
    [['Dilip’in öğüdü', 'Dilip’s advice'], ['Kürek acele edince su sıçrar; ritimle çeken, karşıya bir damla kaybetmeden varır.', 'When the oar hurries, the water splashes; whoever pulls in rhythm arrives without losing a drop.']],
  ),
}
