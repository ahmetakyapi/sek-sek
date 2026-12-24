import { talk, type Talk } from './types'

/** Honolulu: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_HONOLULU: Record<string, Talk> = {
  'Ukulele Ustası Keoni': talk(
    ['Aloha! Ben Keoni. Waikiki’nin arka sokağında ukulele yaparım; dört tel, bir kutu ve bütün bir ada sığar içine.', 'Aloha! I’m Keoni. I build ukuleles in a Waikiki back street; four strings, one body and a whole island fit inside.'],
    [
      [['Ukulele ne demek?', 'What does ukulele mean?'], ['Hawaii dilinde “sıçrayan pire” gibi bir anlamı olduğu söylenir; parmaklar teller üstünde öyle sekiyor. 1800’lerin sonunda Portekizli göçmenlerin getirdiği küçük gitardan doğdu, ada kendi sesini verdi.', 'In Hawaiian it is said to mean something like “jumping flea”, the way fingers hop over the strings. It grew from a small guitar the Portuguese settlers brought in the late 1800s, and the island gave it its own voice.']],
      [['Hiç yanlış nota çaldın mı?', 'Ever played a wrong note?'], ['Her gün! Ama ukulelede yanlış nota yoktur, yalnızca erken çalınmış nota vardır. Dalga gibi: kaçırırsan bir sonraki gelir, acele edersen üstüne kapanır.', 'Every day! But on a ukulele there are no wrong notes, only early ones. Like waves: miss one and the next arrives; rush and it closes over you.']],
      [['Lei neden verilir?', 'Why do people give leis?'], ['Lei bir selamdır: gelene sevgiyle, gidene dönmesi için verilir. Boynuna takılınca hemen çıkarmak ayıp sayılır; saygıyla taşınır.', 'A lei is a greeting: given with love to those who arrive and so they return when they leave. Once it is on your neck you do not take it off hastily; you wear it with respect.']],
    ],
    [['Keoni Usta’nın sözü', 'Master Keoni’s saying'], ['Ritim de dalga da sayılır: bir, iki, üç, sonra büyük olan. Acele eden notayı da suyu da kaçırır.', 'Rhythm and waves both get counted: one, two, three, then the big one. Hurry and you miss the note and the water alike.']],
  ),
  'Çiçekçi Leilani Teyze': talk(
    ['Ben Leilani. Chinatown’un girişinde annemden öğrendiğim gibi lei dizerim; plumeria kokusu sabahtan akşama bir yere gitmez.', 'I’m Leilani. I string leis at the edge of Chinatown the way my mother taught me; the scent of plumeria never leaves from morning to night.'],
    [
      [['Lei hangi çiçeklerden yapılır?', 'What flowers go into a lei?'], ['Plumeria, orkide, yasemin, bazen yalnız yaprak ve tohum. Çiçek taze toplanır, iğneyle ipe dizilir; iyi lei bir gün bile dayanmaz ama anısı yıllarca durur.', 'Plumeria, orchids, jasmine, sometimes just leaves and seeds. The flowers are picked fresh and threaded on a needle; a good lei lasts barely a day but the memory stays for years.']],
      [['Kapının önünde neden bu kadar rüzgâr var?', 'Why is there so much wind at the door?'], ['Alize rüzgârları ada boyunca eser, Pali’de ise dağdan aşağı dökülür. Çiçekler uçmasın diye masaya taş koyarım; sen de uçmak istemiyorsan ipe tutun.', 'The trade winds blow all along the island and pour off the mountain at the Pali. I weigh the flowers down with stones; if you do not want to fly away, hold on to the rope.']],
      [['Honu’ya dokunabilir miyim?', 'May I touch a honu?'], ['Hayır, canım. Yeşil deniz kaplumbağası kutsal sayılır, korunur; ona saygı uzaktan gösterilir. Yalnız uzaktan bakar, yolunu açık bırakırsın.', 'No, dear. The green sea turtle is held sacred and protected; respect is shown from a distance. You only watch from afar and leave its way clear.']],
    ],
    [['Leilani Teyze’nin öğüdü', 'Auntie Leilani’s advice'], ['Çiçek de yol da sırayla dizilir: önce sabır, sonra iğne, en sonda koku.', 'Flowers and roads are strung in order: first patience, then the needle, and last the scent.']],
  ),
}
