import { talk, type Talk } from './types'

/** Şanghay: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SANGHAY: Record<string, Talk> = {
  'Mantıcı Usta Wei': talk(
    ['Ben Wei. Bund’un arka sokağında kırk yıldır buharlı sepetlerde mantı yaparım; ilk sepet açılmadan kuyruk başlar.', 'I’m Wei. For forty years I have made dumplings in steamer baskets in a back street of the Bund; the queue starts before the first basket opens.'],
    [
      [['Mantının içindeki çorba nereden geliyor?', 'Where does the soup inside the dumpling come from?'], ['Etin içine soğuk hâlde jöleli bir et suyu katarım; buharda eriyip çorba olur. Hamur ince, çorba sıcak: ilk ısırık hep küçük olur.', 'I fold a jellied broth into the meat while it is cold; in the steam it melts into soup. The dough is thin and the soup hot, so the first bite is always a small one.']],
      [['Işık kapıları neden aynayla açılıyor?', 'Why do the light gates open with mirrors?'], ['Bund’un ışıkları geceleri nehre vurur, biz de o ışığı aynalarla yakalarız. Işık doğru yere varınca kapı kendiliğinden açılır; yeter ki ayna doğru dursun.', 'The lights of the Bund fall on the river at night and we catch that light with mirrors. When it reaches the right spot the gate opens by itself, as long as the mirror stands right.']],
      [['Dumanı neden hiç eksik etmiyorsun?', 'Why do you never let the steam run out?'], ['Buhar yoksa mantı yoktur, mantı yoksa mahalle yoktur. Sepeti üst üste dizerim, en sıcağı en alttakidir: her şeyin bir sırası var.', 'No steam, no dumplings; no dumplings, no neighbourhood. I stack the baskets and the lowest is the hottest: everything has its order.']],
    ],
    [['Wei Usta’nın sözü', 'Master Wei’s saying'], ['Sepeti açarken kapağı yavaşça arala: acele eden çorbayı döker.', 'Lift the lid slowly, just a crack at first: whoever hurries spills the soup.']],
  ),
  'Teyze Meiling': talk(
    ['Ben Meiling. Pudong’da şantiyenin kapısında işçilere sıcak çay dağıtırım; kazıklar çakılırken bile çay soğumaz.', 'I’m Meiling. At the gate of the Pudong building site I hand out hot tea to the workers; the tea does not go cold even while the piles are going in.'],
    [
      [['Kazık çakıcı neden bu kadar yüksekten iniyor?', 'Why does the pile driver fall from so high?'], ['Ağırlık ne kadar yüksekten inerse kazık o kadar derine gider. Yüksek kuleler derin temel ister; Pudong’un altında hep bir kazık ormanı vardır.', 'The higher the weight falls, the deeper the pile goes. Tall towers need deep foundations; under Pudong there is always a forest of piles.']],
      [['Vinç platformu neden hiç durmuyor?', 'Why does the crane platform never stop?'], ['Yükü karşıya bırakır, yenisi için hemen döner. Kıyıya yanaşınca bin: acele eden çayı da döker kendini de.', 'It sets its load down across the pit and goes back for the next. Board when it reaches the edge: rush, and you spill both the tea and yourself.']],
      [['Lilong sokakları neden dar?', 'Why are the Lilong alleys so narrow?'], ['Evler sıra sıra, birbirine yaslanmış; sokak ortak avlu gibidir. Çamaşırı da sohbeti de komşuyla paylaşırsın, dar olmasa tanışmazdık.', 'The houses lean on each other in rows and the alley is like a shared courtyard. You share the washing and the chat with the neighbours; if it were wide we would never meet.']],
    ],
    [['Meiling Teyze’nin öğüdü', 'Auntie Meiling’s advice'], ['Tokmak titrerken değil, kalkarken geç: sabır en sıcak çaydır.', 'Pass when the driver lifts, not when it shudders: patience is the hottest tea.']],
  ),
}
