import { talk, type Talk } from './types'

/** Manisa: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_MANISA: Record<string, Talk> = {
  'Mesirci Hayati Usta': talk(
    ['Hoş geldin {rol}! Kazanda mesir kaynıyor, kokusunu duydun mu? Kırk bir çeşit baharat girer içine; al, bir parça dilinin altına koy, yolda yorulmazsın.', 'Welcome, {rol}! The mesir is simmering in the cauldron, can you smell it? Forty-one spices go into it; here, put a piece under your tongue and you will not tire on the road.'],
    [
      [['Mesir macunu nereden çıktı?', 'Where did mesir paste come from?'], ['Anlatılır ki yüzyıllar önce Hafsa Sultan hastalanmış. Merkez Efendi kırk bir baharatla bir macun yapmış, sultan şifa bulmuş. Sevinçten macunu halka saçtırmışlar; o günden beri her bahar Sultan Camii’nin kubbesinden mesir saçılır.', 'The story goes that centuries ago Hafsa Sultan fell ill. Merkez Efendi made a paste from forty-one spices and the sultan was cured. In her joy, the paste was scattered to the people; since then, every spring, mesir is thrown from the dome of the Sultan Mosque.']],
      [['Kırk bir baharatı ezberden mi sayıyorsun?', 'Do you know all forty-one spices by heart?'], ['Ezberden mi? Uykumda sayarım! Tarçın, karanfil, zencefil… Bir gece otuz dokuzda uyuyakaldım, rüyamda Lidya sikkesi peşimden yuvarlandı. Meydanda hâlâ yuvarlanıyormuş, yan yatınca aslanlı yüzüne basarsın.', 'By heart? I count them in my sleep! Cinnamon, clove, ginger… One night I dozed off at thirty-nine and dreamed a Lydian coin was rolling after me. They say it still rolls about the square; when it tips over, stomp its lion face.']],
      [['Bu zanaat sana kimden kaldı?', 'Who passed this craft down to you?'], ['Babamdan, ona da dedesinden. Kazanın başında sabır öğrenilir: acele edersen macun yanar, ağır karıştırırsan bal olur. Ben de çırağıma önce kepçeyi değil, beklemeyi öğretiyorum.', 'From my father, and to him from his grandfather. Patience is learned beside the cauldron: rush it and the paste burns, stir it slowly and it turns to honey. So I teach my apprentice to wait before I teach him the ladle.']],
    ],
    [['Mesircinin Defteri', 'The Mesir Maker’s Page'], ['Şifa paylaşınca çoğalır. Defterine yaz: Manisa’da bir avuç macun kubbeden saçılır, binlerce el havaya kalkar. Kapanan avuç da açılan avuç da aynı kokuyu taşır.', 'Healing grows when it is shared. Write it down: in Manisa a handful of paste is thrown from a dome and thousands of hands reach up. The hand that catches and the hand that throws carry the same scent.']],
  ),
  'Bağcı Aysel Teyze': talk(
    ['Gel kızım, gel oğlum! Şu sergiye bak, üzümleri güneşe serdik. Bir avuç al, çekirdeksiz; cebinde dursun, yolda tatlı tatlı yersin.', 'Come, dear, come! Look at this drying rack, we laid the grapes out in the sun. Take a handful, they are seedless; keep them in your pocket and nibble them on the road.'],
    [
      [['Üzümler neden bu kadar tatlı?', 'Why are the grapes so sweet?'], ['Ege güneşinden, yavrum. Sultaniye üzümü dalda olgunlaşır, sonra günlerce sergide kurur; şekeri içinde toplanır. Manisa’nın kuru üzümü dünyanın dört bir yanına gider.', 'The Aegean sun, dear. Sultana grapes ripen on the vine, then dry on the racks for days; their sugar gathers inside. Manisa’s raisins travel to every corner of the world.']],
      [['Hiç üzüm sergiden kaçtı mı?', 'Have the grapes ever run off the racks?'], ['Kaçmak ne demek, sergiler kendi kendine yürüyor! Basınca seni de götürür. Akışına uy, karşı yöne koşacaksan iyi bir hız al.', 'Run off? The racks walk all by themselves! Step on one and it carries you along. Go with the flow; if you want to run against it, take a good run-up.']],
      [['Bağ bozumu nasıl geçer?', 'What is the grape harvest like?'], ['Bütün köy bağa iner. Çocuklar sepet taşır, büyükler makas sallar, akşam da bir türkü tutturulur. Bağ yorgunluğu tatlı yorgunluktur; ertesi sabah yine gideriz.', 'The whole village goes down to the vineyards. Children carry baskets, grown-ups wield shears, and in the evening someone strikes up a folk song. Vineyard tiredness is a sweet tiredness; the next morning we go again.']],
    ],
    [['Bağcının Defteri', 'The Vine Grower’s Page'], ['Güneş sabırla tatlandırır. Defterine yaz: daldan koparılan üzüm bir gün dayanır, sergide kuruyan üzüm bir kış. Manisa’da her tane bir yazın hatırasıdır.', 'The sun sweetens with patience. Write it down: a grape picked from the vine lasts a day, a grape dried on the rack lasts a winter. In Manisa every grape is the memory of a summer.']],
  ),
}
