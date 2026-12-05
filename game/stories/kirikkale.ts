import { talk, type Talk } from './types'

/** Kırıkkale: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_KIRIKKALE: Record<string, Talk> = {
  'Tornacı Filiz Usta': talk(
    ['Hoş geldin {rol}! Filiz Usta derler; fabrika avlusunun köşesindeki tezgâhta torna çeviririm. Babam da bu fabrikada çalıştı, dedem de.', 'Welcome, {rol}! They call me Master Filiz; I turn the lathe at the bench in the corner of the factory yard. My father worked in this factory, and so did my grandfather.'],
    [
      [['Bir dişli çark tornada nasıl doğar?', 'How is a gear born on a lathe?'], ['Önce çelik çubuğu tornada yuvarlarsın, sonra freze dişlerini tek tek açar. Bir diş bile eğri olursa çark tıkırdar; tıkırdayan çark da söz dinlemez.', 'First you round the steel bar on the lathe, then the milling cutter opens its teeth one by one. If even one tooth is crooked the gear clatters, and a clattering gear never does as it is told.']],
      [['Tornanın sesi sana ninni gibi mi gelir?', 'Does the hum of the lathe sound like a lullaby to you?'], ['Gelir gelmesine, o yüzden öğle arasında tezgâhın başında uyuyakalıyorum! Çıraklar da beni uyandırmak için düdüğü erken çalıyor, yaramazlar.', 'It does, which is why I doze off at my bench during the lunch break! And the apprentices blow the whistle early to wake me up, the rascals.']],
      [['Bu fabrikada üç kuşağın emeği var; ne hissediyorsun?', 'Three generations have worked in this factory; how does that feel?'], ['Dedemin eğesi hâlâ çekmecemde durur. Her sabah tezgâhı açarken ona dokunurum. Çelik soğur ama el emeği soğumaz, derdi.', 'My grandfather’s file still lies in my drawer. Every morning I touch it as I open up the bench. Steel cools, he used to say, but the work of a hand never does.']],
    ],
    [['Talaşın Dersi', 'The Lesson of the Shaving'], ['Filiz Usta deftere yazdırdı: “Çeliği acele kesen talaşı yüzüne yer; sabırlı el pürüzsüz iş çıkarır.”', 'Master Filiz had you write in the notebook: “Cut steel in a hurry and the shavings fly in your face; a patient hand turns out smooth work.”']],
  ),
  'Balıkçı Turgut': talk(
    ['Gel {rol}, otur şu taşa. Ben Turgut, kırk yıldır Kızılırmak’ta olta sallarım. Çeşnigir’in ayakları benim en eski komşularım.', 'Come, {rol}, sit on this stone. I’m Turgut; I’ve cast my line in the Kızılırmak for forty years. The piers of Çeşnigir are my oldest neighbours.'],
    [
      [['Irmağın suyu neden kızıl akar?', 'Why does the river run red?'], ['Yukarıda kızıl toprakların arasından geçer, yağmur o toprağı yıkar getirir. Bahar selinde su bakır gibi parlar; o zaman balık da kendini saklar.', 'Upstream it flows through red earth, and the rain washes that earth down. In the spring flood the water shines like copper, and then the fish hide too.']],
      [['Bugüne dek tuttuğun en büyük balık hangisiydi?', 'What is the biggest fish you have ever caught?'], ['Bir sazan vardı, kolumdan uzundu! Kimse inanmadı, fotoğrafını da çekemedim; çünkü beni suya çekip kaçtı. Şapkam hâlâ onda.', 'There was a carp longer than my arm! Nobody believed me, and I couldn’t take its picture either, because it pulled me into the water and got away. It still has my hat.']],
      [['Köprü yıkılmış ama ayakları duruyor; bu sana ne düşündürür?', 'The bridge has collapsed but its piers still stand; what does that make you think?'], ['Yedi yüz yıl sel gördü, buz gördü, yine de ayakta. Ben de yaşlandım, kemerim çöktü ama ayaklarım sağlam. Irmak bize sabrı öğretir.', 'Seven hundred years of floods and ice, and still standing. I’ve grown old too; my arch has sagged but my feet are sound. The river teaches us patience.']],
    ],
    [['Irmağın Sözü', 'The River’s Word'], ['Turgut deftere yazdırdı: “Akıntıya kafa tutan yorulur, akıntıyı okuyan karşıya geçer.”', 'Turgut had you write in the notebook: “Whoever fights the current tires out; whoever reads it reaches the far bank.”']],
  ),
}
