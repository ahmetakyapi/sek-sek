import { talk, type Talk } from './types'

/** Bergen: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BERGEN: Record<string, Talk> = {
  'Balıkçı Sigurd': talk(
    ['Hei! Ben Sigurd. Balık pazarında sabah beşte tezgâhı kurarım; martılar benden önce uyanır.', 'Hei! I’m Sigurd. I set up my stall at the fish market at five in the morning; the gulls wake before I do.'],
    [
      [['Kurutulmuş balık neden bu kadar değerli?', 'Why is dried fish so valuable?'], ['Kuzeyde rüzgârda kurutulan morina aylarca bozulmaz. Bergen yüzyıllarca onu tartıp Avrupa’ya sattı; şehrin parası buradan geldi.', 'Cod dried in the northern wind keeps for months. For centuries Bergen weighed it and sold it across Europe; the city’s money came from here.']],
      [['Tahta neden eğiliyor?', 'Why does the plank tilt?'], ['Yağmur her şeyi eğer, tahtayı da. Yüksek ucuna sert inersen diğer ucu kaldırır ve seni karşıya fırlatır; yumuşak inersen yalnızca gıcırdar.', 'Rain bends everything, planks too. Land hard on the high end and the other end rises and throws you across; land soft and it only creaks.']],
      [['Burada hep yağmur mu yağar?', 'Does it always rain here?'], ['Hemen hemen. Biz de “yağmur yok” demeyiz, “henüz yok” deriz. Şemsiyeni evde unutma.', 'Nearly. We never say “no rain”, we say “not yet”. Do not leave your umbrella at home.']],
    ],
    [['Sigurd’un sözü', 'Sigurd’s saying'], ['Yağmur geçer, balık kalır: sabırla kurut.', 'The rain passes, the fish stays: dry it with patience.']],
  ),
  'Marit Teyze': talk(
    ['Hei, canım! Ben Marit. Bryggen’in eğri evlerinden birinde doğdum; her sabah tahtaların nasıl gıcırdadığını bilirim.', 'Hei, dear! I’m Marit. I was born in one of the leaning houses of Bryggen; I know how the boards creak every morning.'],
    [
      [['Bryggen neden hep yeniden yapıldı?', 'Why was Bryggen rebuilt again and again?'], ['Evler ahşap, yangınlar sık. Her yangından sonra aynı düzende, aynı usullerle yeniden kurdular; bu yüzden hâlâ eski görünür.', 'The houses are wooden and fires were common. After each fire they rebuilt it in the same layout with the same methods; that is why it still looks old.']],
      [['Gelgit havuzunda yüzmek güvenli mi?', 'Is it safe to swim in the tidal basin?'], ['Su yüksekken evet. Çekilmişken dibinde diken var, o yüzden köpüğü bekle; kıyıdaki kuşlar da bilir.', 'At high water, yes. When it drains there are spikes at the bottom, so wait for the foam; the birds on the shore know it too.']],
      [['Islak tahtada neden koşulmaz?', 'Why can’t you run on wet planks?'], ['Ayağın kayar, durmak istesen de bir süre gidersin. Yavaş yürü, karşı kenara az kala zıpla.', 'Your feet slide, and even if you want to stop you keep going a while. Walk slowly and jump a little before the far edge.']],
    ],
    [['Marit’in sözü', 'Marit’s saying'], ['Ahşap eğilir ama kırılmaz: sen de eğil.', 'Wood bends but does not break: bend too.']],
  ),
}
