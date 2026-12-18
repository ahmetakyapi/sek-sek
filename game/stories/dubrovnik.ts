import { talk, type Talk } from './types'

/** Dubrovnik: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_DUBROVNIK: Record<string, Talk> = {
  'Rozatacı Nikša': talk(
    ['Dobar dan! Ben Nikša. Pile’nin yanında küçük bir tezgâhta rozata kesiyorum; karamel bitmeden kuyruk bitmez.', 'Dobar dan! I’m Nikša. I slice rozata at a little stall by the Pile Gate; the queue never ends before the caramel does.'],
    [
      [['Rozatanın içinde ne var?', 'What goes into rozata?'], ['Yumurta, süt, şeker ve biraz gül likörü. Fırında bir su banyosunda yavaş pişer, üstüne karamel dökülür. Soğuyunca bıçakla kesilmez, kaşıkla alınır.', 'Eggs, milk, sugar and a little rose liqueur. It bakes slowly in a water bath and the caramel goes on top. Once cool it isn’t cut with a knife, it’s taken with a spoon.']],
      [['Taş neden bu kadar kaygan?', 'Why is the stone so slippery?'], ['Stradun’un kireçtaşı yüzyıllardır yürünüyor, her adım biraz daha cilalıyor. Yağmurdan sonra buz pateni pisti olur; çocuklar bile kenardan yürür.', 'The limestone of the Stradun has been walked on for centuries and every step polishes it a bit more. After rain it is an ice rink; even the children walk along the edge.']],
      [['Tezgâhında hiç martı hırsızlığı oldu mu?', 'Has a gull ever robbed your stall?'], ['Her sabah! Surların martıları rozataya benden iyi bakar. Bir tanesi kaşığı bile götürdü; karşılığında bir pul bıraktığını söylemiyorum.', 'Every morning! The gulls of the walls look after the rozata better than I do. One even carried off a spoon; I won’t say it left a stamp in return.']],
    ],
    [['Nikša’nın sözü', 'Nikša’s saying'], ['Taşta acele eden kayar, tatlıda acele eden dilini yakar.', 'Whoever hurries on the stone slips, whoever hurries with dessert burns the tongue.']],
  ),
  'Saatçi Jelena Teyze': talk(
    ['Ben Jelena. Luža’daki saat kulesinin dişlilerini kırk yıldır yağlarım; çan şaşırmadı, ben de şaşırmadım.', 'I’m Jelena. I’ve oiled the gears of the clock tower on Luža for forty years; the bell never lost count, and neither did I.'],
    [
      [['Saat kulesi ne zamandan beri burada?', 'How long has the clock tower stood here?'], ['Kule 15. yüzyıldan beri Luža’nın başında; yıkılan, onarılan çok oldu. Çan hâlâ meydana saati söyler, ben de çarkı ona göre ayarlarım.', 'The tower has stood at the head of Luža since the 15th century; it has been damaged and repaired many times. The bell still tells the square the hour and I set the wheel by it.']],
      [['Dişliye binmek güvenli mi?', 'Is it safe to ride the gear?'], ['Çan iki kez çalmadan tepsiye çıkma, çark seni bekletmez. Düşersen dipteki tepsi seni tutar; kulenin bekçisi merhametlidir.', 'Don’t step on the tray before the bell has rung twice; the wheel won’t wait for you. If you fall, the tray at the bottom catches you; the keeper of the tower is merciful.']],
      [['Onofrio Çeşmesi’ne neden bu kadar bakıyorsun?', 'Why do you keep looking at the Onofrio Fountain?'], ['Orada on altı taş yüz var, hepsi su akıtır. Çocukken hangisinin bana baktığını sayardım; hâlâ bir tanesi göz kırpıyor gibi geliyor.', 'There are sixteen stone faces there and every one pours water. As a child I counted which of them was looking at me; one of them still seems to wink.']],
    ],
    [['Jelena Teyze’nin öğüdü', 'Auntie Jelena’s advice'], ['Çan iki kez çalar, çark döner: önce dinle, sonra bin.', 'The bell rings twice, the wheel turns: listen first, then board.']],
  ),
}
