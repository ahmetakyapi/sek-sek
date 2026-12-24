import { talk, type Talk } from './types'

/** Kırşehir: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_KIRSEHIR: Record<string, Talk> = {
  'Sazcı Zeynel Usta': talk(
    ['Gel {rol}, gel! Zeynel Usta derler; Ahi Evran’ın çarşısında dut ağacından bağlama oyarım. Tezgâhımdan çıkan saz bozkırın öbür ucunda çalınır.', 'Come in, {rol}, come in! They call me Master Zeynel; I carve bağlamas from mulberry wood in the bazaar of Ahi Evran. A saz from my bench is played at the far end of the steppe.'],
    [
      [['Bir bağlama nasıl yapılır?', 'How is a bağlama made?'], ['Teknesi tek parça dut kütüğünden oyulur, göğsüne ladin kapak gelir, sapına perdeler bağlanır. Ağaç kurumadan oyarsan saz ağlar ama yanlış yerden ağlar.', 'Its bowl is carved from a single block of mulberry, a spruce lid covers its chest, and frets are tied around its neck. Carve the wood before it dries and the saz will weep, but from the wrong place.']],
      [['Saz çalmayı da bilir misin, yoksa yalnız yapar mısın?', 'Can you play the saz too, or do you only make them?'], ['Bilirim bilmesine ama ben çalınca müşteriler kaçıyor! O yüzden akordu yapıp sazı Gülcan’a veririm; o çalar, sazı da ben satarım.', 'I can, I can, but when I play the customers run away! So I tune it and hand the saz to Gülcan; she plays, and I sell the saz.']],
      [['Ahilik sana ne öğretti?', 'What did the Ahi way teach you?'], ['Ustam ilk gün keski vermedi, süpürge verdi. “Tezgâhını temiz tutmayan, sözünü de temiz tutamaz” dedi. Otuz yıldır o süpürge kapının arkasında asılı.', 'On the first day my master gave me a broom, not a chisel. “Whoever can’t keep his bench clean can’t keep his word clean either,” he said. For thirty years that broom has hung behind the door.']],
    ],
    [['Ahinin Kuşağı', 'The Ahi’s Sash'], ['Zeynel Usta deftere yazdırdı: “Elin açık, sofran açık, kapın açık olsun; gözün, dilin, belin bağlı.”', 'Master Zeynel had you write in the notebook: “Keep your hand, your table and your door open; keep your eyes, your tongue and yourself in check.”']],
  ),
  'Türkücü Gülcan': talk(
    ['Hoş geldin {rol}! Ben Gülcan, düğünlerde, sohbetlerde bozlak söylerim. Sesim bozkırın bir ucundan öbürüne yetişir, derler.', 'Welcome, {rol}! I’m Gülcan; I sing bozlak at weddings and gatherings. They say my voice reaches from one end of the steppe to the other.'],
    [
      [['Bozlağı öbür türkülerden ayıran ne?', 'What sets the bozlak apart from other folk songs?'], ['Bozlak tiz başlar, yüksekten bağırır gibi açılır, sonra yavaş yavaş iner. Bozkır geniştir; sesin uzağa gitmezse dağ duymaz, sevdiğin hiç duymaz.', 'A bozlak starts high, opening like a cry from far above, then slowly comes down. The steppe is wide; if your voice doesn’t travel, the mountain won’t hear it, and neither will the one you love.']],
      [['Sen söyleyince kuşlar da susuyor mu?', 'Do the birds go quiet when you sing?'], ['Susmazlar, eşlik ederler! Geçen bahar bir turna nakaratı benden iyi tuttu, düğün sahibi onu sahneye çağıracaktı.', 'They don’t go quiet, they join in! Last spring a crane held the refrain better than me; the wedding host was about to call it on stage.']],
      [['Neşet Ertaş’ı hiç dinledin mi?', 'Did you ever hear Neşet Ertaş sing?'], ['Bir kere, küçükken, bir köy düğününde. Bağlamasını öyle bir okşadı ki kimse kımıldamadı. “Garip” derdi kendine; o gece hepimiz onun yanında garip kaldık.', 'Once, as a child, at a village wedding. He stroked his bağlama so gently that no one moved. He called himself “garip”, the lonely one; that night we were all lonely beside him.']],
    ],
    [['Uzun Hava', 'The Long Song'], ['Gülcan deftere yazdırdı: “Türkünün sözü unutulur, yanığı unutulmaz; ezgiyi yüreğinle tut.”', 'Gülcan had you write in the notebook: “A song’s words are forgotten, its ache never is; hold the tune with your heart.”']],
  ),
}
