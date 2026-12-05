import { talk, type Talk } from './types'

/** Niğde: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_NIGDE: Record<string, Talk> = {
  'Gazozcu Burhan Usta': talk(
    ['Hoş geldin {rol}! Al bakalım, buz gibi bir Niğde gazozu. Şişeyi kapağından tut, köpüğü burnuna kaçmasın.', 'Welcome, {rol}! Here you go, an ice-cold Niğde gazoz. Hold the bottle by the cap so the fizz doesn’t go up your nose.'],
    [
      [['Gazozu nasıl yapıyorsun?', 'How do you make the gazoz?'], ['Su, şeker, biraz meyve özü ve gaz. Gerisi sabır: şişeyi doldurursun, kapağı basarsın, serin depoda dinlendirirsin. Tüf kaya serinliği bedavaya verir.', 'Water, sugar, a little fruit essence and the fizz. The rest is patience: you fill the bottle, press on the cap and let it rest in a cool store. The tuff rock gives you the cool for free.']],
      [['Şişeler nasıl yollara saçıldı?', 'How did the bottles end up along the road?'], ['Demirkazık’ın yaban keçisi yüzünden! Dağdan inmiş, kasama bir tos vurdu, şişeler kale, manastır, zirve, üçe dağıldı. Yorulup dilini çıkarınca sırtına bas.', 'Because of the wild goat of Demirkazık! It came down the mountain, butted my crate and the bottles scattered three ways: castle, monastery, summit. Stomp its back when it tires and sticks its tongue out.']],
      [['Bu işi kimden öğrendin?', 'Who taught you this trade?'], ['Babamdan. Dükkânın kapısında el arabasıyla gazoz satardı, yazın çocuklar kuyruk olurdu. Kapakları biriktirirdik; o kavanoz hâlâ tezgâhın altında durur.', 'From my father. He sold gazoz from a handcart at the shop door, and in summer the children queued up. We collected the caps; that jar still sits under the counter.']],
    ],
    [['Gazozcunun Defteri', 'The Gazoz Maker’s Page'], ['Köpük çabuk söner, tadı kalır. Defterine yaz: Niğde’de serinlik taştan, tatlılık elmadan gelir.', 'The fizz fades fast, the taste stays. Write it down: in Niğde the cool comes from the stone and the sweetness from the apples.']],
  ),
  'Manastır Rehberi Ayla': talk(
    ['Gümüşler’e hoş geldin! Başını kaldır, tavana bak: bu freskler bin yıldır burada, renkleri hâlâ canlı.', 'Welcome to Gümüşler! Lift your head and look at the ceiling: these frescoes have been here for a thousand years and their colours are still alive.'],
    [
      [['Manastırı kim oydu?', 'Who carved the monastery?'], ['Bizans çağında keşişler. Yumuşak tüfü keskiyle oyup avlu, kilise, yemekhane, hücre yaptılar. Avlunun duvarları hâlâ keski izleriyle dolu.', 'Monks in the Byzantine age. They chiselled the soft tuff into a courtyard, a church, a refectory and cells. The courtyard walls are still covered in chisel marks.']],
      [['Burada hiç kaybolan oldu mu?', 'Has anyone ever got lost in here?'], ['Bir kere bir turist yemekhanede uyuyakaldı; akşam kapıyı kapatırken horultusundan bulduk. Tüf sesi taşır, burada kimse uzun süre kaybolmaz.', 'Once a tourist fell asleep in the refectory; we found him by his snoring as we locked up. Tuff carries sound, nobody stays lost in here for long.']],
      [['Bu işi neden seçtin?', 'Why did you choose this work?'], ['Çocukken köyde bu kayaların arasında oynardım, freskleri büyüklere ben gösterirdim. Şimdi aynı yolu misafirlere yürütüyorum; taş aynı, gözler hep yeni.', 'As a child I played among these rocks in the village and showed the frescoes to the grown-ups. Now I walk guests down the same path; the stone is the same, the eyes are always new.']],
    ],
    [['Rehberin Defteri', 'The Guide’s Page'], ['Taş unutmaz, yeter ki bakan olsun. Defterine yaz: Gümüşler’de duvar konuşur, sessiz olan duyar.', 'Stone never forgets, as long as someone looks. Write it down: at Gümüşler the walls speak, and whoever is quiet hears them.']],
  ),
}
