import { talk, type Talk } from './types'

/** Prag: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_PRAG: Record<string, Talk> = {
  'Trdelníkçi Vojtěch Usta': talk(
    ['Dobrý den! Ben Vojtěch. Kömür ateşim hiç sönmez, şişim hep döner.', 'Dobrý den! I’m Vojtěch. My charcoal never goes out, my spit never stops turning.'],
    [
      [['Trdelník neden boru gibi?', 'Why is a trdelník shaped like a tube?'], ['Hamuru tahta şişe sarıp ateşte çeviririz; çıkarınca içi boş kalır. İçine krem de koyarım!', 'We wrap the dough round a wooden spit and turn it over the fire; when it comes off, it’s hollow. I fill it with cream too!']],
      [['Golem’e de satıyor musun?', 'Do you sell any to the Golem?'], ['Kil dev tatlı sevmez, şeker gövdesini yumuşatır. Bütün trdelník senin!', 'The clay giant doesn’t like sweets; sugar would soften his body. Every trdelník is yours!']],
      [['Prague’ı en güzel nereden görürüm?', 'Where can I see Prague at its best?'], ['Kalenin surlarından, akşamüstü. Bütün kuleler aynı anda kızarır.', 'From the castle walls at dusk. All the spires blush at once.']],
    ],
    [['Ustanın sözü', 'The master’s saying'], ['Şiş hep dönerse hamur güzel kızarır; yolcu da yürüdükçe pişer.', 'Keep the spit turning and the dough browns nicely; keep walking and so does a traveller.']],
  ),
  'Vatman Jarmila': talk(
    ['Ben Jarmila. Tramvayım kırmızı, çanım parlak, yolum hep aynı ama yolcularım hep başka.', 'I’m Jarmila. My tram is red, my bell is shiny, my route is always the same but my passengers never are.'],
    [
      [['Hangi hat en güzeli?', 'Which line is the prettiest?'], ['Nehrin kıyısından kaleye çıkan hat. Pencereden bütün şehir akar.', 'The one that climbs from the river to the castle. The whole city flows past the window.']],
      [['Bana direksiyonu verir misin?', 'Will you let me drive?'], ['Tramvayda direksiyon yok, raylar bizi taşır! Sen çanı çalabilirsin.', 'A tram has no steering wheel; the rails carry us! You can ring the bell.']],
      [['Hiç geç kaldığın oldu mu?', 'Have you ever been late?'], ['Bir kez, karda. Yolcular bekledi, ben de onlara sıcak çay verdim.', 'Once, in the snow. The passengers waited, and I gave them hot tea.']],
    ],
    [['Vatmanın öğüdü', 'The driver’s advice'], ['Raylar nereye giderse git, durağını bil.', 'Wherever the rails go, know your stop.']],
  ),
}
