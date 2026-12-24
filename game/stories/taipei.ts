import { talk, type Talk } from './types'

/** Taipei: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_TAIPEI: Record<string, Talk> = {
  'Tofucu Ah-Lan': talk(
    ['Ben Ah-Lan. Shilin’de kırk yıldır tofu kızartırım; kokusunu sokağın başından alırsın, ama bir kere tadınca bırakamazsın.', 'I’m Ah-Lan. I have fried tofu in Shilin for forty years; you smell it from the end of the street, but once you taste it you can’t stop.'],
    [
      [['Kokulu tofu neden bu kadar kokar?', 'Why does stinky tofu smell so strong?'], ['Tofu fermente edilmiş salamurada bekler; koku ondan gelir. Kızarınca iç yumuşak, dış çıtır olur, üstüne acı sos ve turşu konur. Koku seni korkutuyorsa gözlerini kapat, bir ısırık al.', 'The tofu rests in a fermented brine and that is where the smell comes from. Fried, it is soft inside and crisp outside, served with spicy sauce and pickles. If the smell scares you, close your eyes and take one bite.']],
      [['Çatıdaki tahterevalli kimin işi?', 'Whose idea was the seesaw on the roof?'], ['Pazarın çatısına çocuklar için kurmuşlardı, sonra büyükler de binmeye başladı. Yüksek tarafa yukarıdan inersen karşıya fırlarsın, yavaş oturursan sadece gıcırdar.', 'It was built on the market roof for the children, then the grown-ups started riding it too. Land on the high side from above and you fly across; sit down gently and it only creaks.']],
      [['Gece pazarı sabaha kadar mı açık?', 'Is the night market open until morning?'], ['Gece yarısına kadar, bazen biraz daha geç; ama sabaha kalmaz. Son tezgâh kapanır, az sonra kahvaltıcılar ocağı yakar: sıcak soya sütü, yanında çıtır hamur.', 'Until midnight, sometimes a little later, but never until morning. The last stall closes, and soon the breakfast shops light their stoves: hot soy milk with crisp fried dough.']],
    ],
    [['Ah-Lan’ın sözü', 'Ah-Lan’s saying'], ['Koku seni durdurmasın; tadan, kokuyu da sever.', 'Don’t let the smell stop you; whoever tastes it ends up loving the smell too.']],
  ),
  'Fener Ustası Bay Tsai': talk(
    ['Ben Tsai. Kâğıt fener yaparım; her tezgâhın üstünde asılı olan kırmızıların yarısı benim elimden çıkar.', 'I’m Tsai. I make paper lanterns; half of the red ones hanging over the stalls came from my hands.'],
    [
      [['Fenerleri nasıl yapıyorsun?', 'How do you make the lanterns?'], ['Bambudan bir iskelet örerim, üstüne ince kâğıt gererim, sonra elde boyarım. Mum içine girer; rüzgâr çıkarsa fener sallanır ama sönmez.', 'I weave a bamboo frame, stretch thin paper over it, then paint it by hand. A candle goes inside; when the wind rises the lantern swings but does not go out.']],
      [['Kuru çukurda ne var?', 'What is in the dry pit?'], ['Yağmurlu bir gece oraya bir pul düşürmüştüm. Basamakları sonradan ben dizdim; acelen yoksa inip alırsın, çıkış sağdan.', 'One rainy night I dropped a stamp down there. I laid the steps there later; if you are not in a hurry, go down and get it. The way out is on the right.']],
      [['Tayfunda fenerler ne olur?', 'What happens to the lanterns in a typhoon?'], ['Hepsini indiririz, kâğıt ıslanmasın diye. Ama bir tane hep asılı kalır, şehre “hâlâ buradayız” demek için.', 'We take them all down so the paper stays dry. But one always stays up, to tell the city we are still here.']],
    ],
    [['Tsai’nin öğüdü', 'Tsai’s advice'], ['Işık küçük olsun ama sönmesin: iş de böyle.', 'Let the light be small but never go out: so it is with work.']],
  ),
}
