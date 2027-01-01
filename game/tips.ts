/**
 * İlk karşılaşma kartları (21 Aralık 2026, kullanıcı: "ilk gördüğümüz yerlerde anlatmalı, mesela ışın çıkınca; bossdaki
 * butonları da anlatmak lazım, nasıl geçeceğine dair daha bilgilendirici olmalı").
 *
 * Bir mekaniğe ilk kez yaklaşılınca ya da bir boss hamlesi ilk kez başlayınca oyun kısa bir kart gösterir: ne olduğu ve
 * ne yapılacağı (tek cümle, TR + EN). Her kart oyuncu başına bir kez çıkar; görülenler kayıtta `tips` (bulutla birleşir).
 * Tam o an basılacak tuşu `coach.ts` gösterir.
 * DOM'suz: Game.tsx her 0,1 sn `nextTip` sorar, testler doğrudan çağırır.
 */
import type { BossMove } from './boss'
import { COACH_IDS } from './coach'
import type { World } from './sim'
import type { CityKey } from './types'
import { TIER_SHORT, TIP_SHORT } from './tipShort'

export interface Tip {
  id: string
  title: string
  text: string
  titleEn: string
  textEn: string
}

interface MechTip extends Tip {
  /** haritada bu karakterlerden biri görünürse kart çıkar */
  chars: string
}

/** mekanik kartları: sıra öncelik değildir; aynı karede birden çok görünürse soldaki (önce görülen) seçilir */
export const MECH_TIPS: readonly MechTip[] = [
  { id: 'ice', chars: 'Ii', title: 'Kaygan Zemin', text: 'Buzda ve ıslak taşta kayarsın: tuşu erken bırak, çabuk durmak için ters yöne bas.', titleEn: 'Slippery Ground', textEn: 'You slide on ice and wet stone: let go early, and press the other way to stop quickly.' },
  { id: 'hammer', chars: 'Y', title: 'Tokmak', text: 'Titreyince inmek üzeredir: dur, vurup kalkınca altından geç.', titleEn: 'Hammer', textEn: 'When it trembles it is about to drop: stop, then pass under once it has struck and risen.' },
  { id: 'platform', chars: 'MN', title: 'Hareketli Platform', text: 'Hep aynı yolu gider gelir: kenarda bekle, yaklaşınca bin, öbür uca gelince in.', titleEn: 'Moving Platform', textEn: 'It always runs the same route: wait at the edge, board as it comes close and get off at the far end.' },
  { id: 'sema', chars: 'O', title: 'Sema Halkası', text: 'Bir merkezin etrafında döner: sana yaklaşırken bin, en tepede atla.', titleEn: 'Whirling Ring', textEn: 'It circles a centre: board as it comes toward you and jump off at the top.' },
  { id: 'balloon', chars: 'B', title: 'Balon', text: 'Sepete binince yükselir, inersen yavaşça çöker: tepede atla.', titleEn: 'Balloon', textEn: 'The basket rises while you ride and sinks when you leave: jump off at the top.' },
  { id: 'horon', chars: 'HJ', title: 'Horon Halkası', text: 'Oyuncular hep birlikte zıplar: ellerinin üstüne bin, en tepedeyken sen de zıpla.', titleEn: 'Horon Circle', textEn: 'The dancers all leap together: ride on their hands and jump when they reach the top.' },
  { id: 'crate', chars: 'p', title: 'Sandık', text: 'Üstüne doğru yürü, itilir. Duvarın dibine it, üstüne çık, oradan zıpla. Çukura da düşürebilirsin.', titleEn: 'Crate', textEn: 'Walk into it to push it. Slide it to the wall, climb on top and jump from there. You can drop it into a pit too.' },
  { id: 'foe', chars: 'e', title: 'Yolda Dolaşan Hayvan', text: 'Yandan değersen canını yakar: üstüne bas ya da dash atarak geç.', titleEn: 'Roaming Animal', textEn: 'Touching it from the side hurts: stomp it or dash through it.' },
  { id: 'spiky', chars: 'x', title: 'Dikenli Düşman', text: 'Üstüne basılmaz, dash de işlemez: yaklaşınca üstünden atla.', titleEn: 'Spiky Enemy', textEn: 'You cannot stomp it or dash through it: jump over it as it comes close.' },
  { id: 'crumble', chars: 'X', title: 'Çatlak Taş', text: 'Üstüne basınca az sonra çöker.', titleEn: 'Cracked Stone', textEn: 'It crumbles soon after you step on it.' },
  { id: 'spring', chars: 'S', title: 'Yay', text: 'Zıplama basılıyken üstüne in: basılı tutmazsan yarım fırlatır.', titleEn: 'Spring', textEn: 'Land on it already holding jump: let go and it throws half as high.' },
  { id: 'arrow', chars: '><', title: 'Ok Tuzağı', text: 'Oklar sırayla gelir: ritmi izle, iki okun arasında geç.', titleEn: 'Arrow Trap', textEn: 'Arrows come in a rhythm: watch it and slip through between two.' },
  { id: 'dashRing', chars: '*', title: 'Dash Halkası', text: 'Dash at, halkanın içinden geç: hakkın havada yenilenir, bir daha dash at.', titleEn: 'Dash Ring', textEn: 'Dash through the ring: it refills your dash in mid-air, so you can dash again.' },
  { id: 'switch', chars: '_[]', title: 'Plaka', text: 'Plakaya basınca renkli taşlar yer değiştirir: önce hangisinin açık olması gerektiğine bak.', titleEn: 'Plate', textEn: 'Step on the plate and the coloured blocks swap: first check which ones you need open.' },
  { id: 'key', chars: 'KD', title: 'Anahtar ve Kapı', text: 'Kilitli kapı anahtarsız açılmaz: önce anahtarı bul, sonra kapıya dön.', titleEn: 'Key and Door', textEn: 'The locked door needs its key: find the key first, then come back to the door.' },
  { id: 'swim', chars: 'W', title: 'Derin Su', text: 'Turkuaz suda yüzülür: zıplama kulaçtır, nefesin bitmeden yüzeye çık. Dişli köpüklü lacivert suya değme.', titleEn: 'Deep Water', textEn: 'You can swim in turquoise water: jump is a stroke, surface before your breath runs out. Never touch dark water with jagged foam.' },
  { id: 'rope', chars: 'L', title: 'Halat', text: 'Havadayken halata değ, tutunursun; dash atarken tutunamazsın. Yukarı ve aşağıyla tırman, zıplayınca bırak.', titleEn: 'Rope', textEn: 'Touch the rope in the air to grab it; you cannot grab during a dash. Climb with up and down, jump to let go.' },
  { id: 'cable', chars: 'R', title: 'Teleferik', text: 'Halatın altından zıplayıp asıl, sağa sola ilerle; zıplayınca bırakırsın.', titleEn: 'Cable', textEn: 'Jump up under the cable to hang on, move left or right, and jump to let go.' },
  { id: 'rhythm', chars: '{}', title: 'Ritim Taşları', text: 'Taşlar sırayla belirir. Yanıp sönen taş kaybolmak üzere: öbürü belirirken ona zıpla.', titleEn: 'Rhythm Blocks', textEn: 'The blocks take turns. A blinking block is about to vanish: jump to the other as it appears.' },
  { id: 'nitro', chars: 'T', title: 'Nitro', text: 'Alınca kısa bir süre çok hızlı koşarsın, atlayışın da uzar.', titleEn: 'Nitro', textEn: 'Grab it to run very fast for a moment; your jumps stretch too.' },
  { id: 'tide', chars: 'A', title: 'Gelgit', text: 'Su saatle dolar ve çekilir: doluyken yüz, çekilince dipten yürü. Köpük yanıp sönünce değişmek üzeredir.', titleEn: 'Tide', textEn: 'The water fills and drains on a clock: swim when it is high, walk the bottom when it is low. Blinking foam means it is about to turn.' },
  { id: 'frost', chars: 'Z', title: 'Donan Su', text: 'Buzken üstünden yürü, suyken yüz. Buz çatlayınca çözülmek üzeredir: kıyıya yakın dur.', titleEn: 'Freezing Water', textEn: 'Walk across while it is ice, swim while it is water. Cracks mean it is about to thaw: stay near the bank.' },
  { id: 'falls', chars: ';', title: 'Şelale', text: 'Şelalede zıplama kısalır, düşüş hızlanır: koşarak ya da dash ile geç.', titleEn: 'Waterfall', textEn: 'In the falls your jump shortens and you drop faster: run or dash through.' },
  { id: 'lift', chars: 'V', title: 'Yükselen Hava', text: 'Sıcak havanın içine gir, seni yukarı taşır; tepede yana süzül.', titleEn: 'Rising Air', textEn: 'Step into the warm air and it carries you up; drift off to the side at the top.' },
  { id: 'island', chars: '+', title: 'Yüzen Ada', text: 'Üstünde durursan batar: kısa basıp geç.', titleEn: 'Floating Island', textEn: 'It sinks if you stand on it: step lightly and move on.' },
  { id: 'aunt', chars: '"', title: 'Havuz Teyzesi', text: 'Baktığı yönde seni görürse havlu fırlatır: sırtı dönükken geç ya da dal.', titleEn: 'Pool Auntie', textEn: 'If she sees you she throws a towel: pass while her back is turned, or dive.' },
  { id: 'portal', chars: '123', title: 'Işınlanma Kapısı', text: 'Aynı renkteki öbür kapıya çıkarsın; hızın korunur.', titleEn: 'Portal', textEn: 'You come out of the other door of the same colour, keeping your speed.' },
  { id: 'flight', chars: '4', title: 'Uçuş Tüyü', text: 'Tüyü al: zıplamayı basılı tutunca yükselirsin, bırakınca süzülürsün.', titleEn: 'Flight Feather', textEn: 'Grab it: hold jump to rise, let go to glide.' },
  { id: 'chest', chars: '56', title: 'Hazine Sandığı', text: 'Anahtarla sandığı aç: gizli köprü taşları belirir.', titleEn: 'Treasure Chest', textEn: 'Open the chest with the key and the hidden bridge stones appear.' },
  { id: 'belt', chars: '78', title: 'Yürüyen Bant', text: 'Bant seni okun yönüne taşır: o yöne zıplarsan uzağa, ters yöne zıplarsan kısa gidersin.', titleEn: 'Conveyor Belt', textEn: 'The belt carries you the way its arrows point: jump with it to go far, against it and you fall short.' },
  { id: 'wing', chars: '9', title: 'Kanat Halkası', text: 'İçinden geç: havada bir kez daha zıplayabilirsin.', titleEn: 'Wing Ring', textEn: 'Pass through it to get one extra jump in the air.' },
  { id: 'realm', chars: '0()', title: 'Evren Kapısı', text: 'Kapıdan geçince evren değişir: güneş taşı yalnız Gün’de, gölge taşı yalnız Gölge’de katıdır. Zıplamadan önce taşa bak.', titleEn: 'Realm Gate', textEn: 'Passing the gate swaps the realm: sun stones are solid only by day, shadow stones only in the shadow. Check the stone before you jump.' },
  { id: 'vehicle', chars: '-/', title: 'Binilen Araç', text: 'Üstüne çık: araç kalkar ve seni hattın sonuna götürür.', titleEn: 'Ride', textEn: 'Step on board: it sets off and takes you to the end of the line.' },
  { id: 'drawbridge', chars: ',', title: 'Açılır Köprü', text: 'Zil çalınca köprü kalkar: kıyıda bekle, inince geç.', titleEn: 'Drawbridge', textEn: 'When the bell rings the bridge lifts: wait on the bank and cross once it is down.' },
  { id: 'gear', chars: 'ç', title: 'Saat Dişlisi', text: 'Çark durup durup döner: tepsi dururken bin, dururken in.', titleEn: 'Clock Gear', textEn: 'The wheel turns and pauses: board and step off while the trays rest.' },
  { id: 'waltz', chars: 'ş', title: 'Dans Pisti', text: 'Pist seni taşır ve ölçüye göre yön değiştirir. Lambalar yanıp sönünce dönmek üzeredir: yönü sana uyunca zıpla.', titleEn: 'Dance Floor', textEn: 'The floor carries you and turns with the beat. Flashing lamps mean it is about to turn: jump when it moves your way.' },
  { id: 'ladder', chars: '`', title: 'İnen Merdiven', text: 'Altına gel, merdiven iner; zıplayıp tutun ve tırman.', titleEn: 'Drop Ladder', textEn: 'Stand under it and the ladder drops; jump, grab it and climb.' },
  { id: 'bamboo', chars: 'ığ', title: 'Esnek Dal', text: 'Üstünde dur, dal eğilir. İyice eğilince zıpla: seni uzağa fırlatır.', titleEn: 'Springy Branch', textEn: 'Stand on it and the branch bends. Once it is bent low, jump: it throws you far.' },
  { id: 'kite', chars: 'ü', title: 'Uçurtma İpi', text: 'Zıplayıp tutamağa tutun, rüzgâr seni taşır; zıplayınca bırakırsın.', titleEn: 'Kite Line', textEn: 'Jump up and grab the handle; the wind carries you, jump to let go.' },
  { id: 'funi', chars: 'Çİ', title: 'Fünikiler', text: 'Kabine bin, kısa bir an sonra rayda yola çıkar; vardığı yerde in.', titleEn: 'Funicular', textEn: 'Step into the cabin; after a moment it climbs the rail, step off where it stops.' },
  { id: 'swing', chars: 'öÖ', title: 'Sarkaç Halat', text: 'Havadayken halatın ucuna değ, tutunursun; dash atarken tutunamazsın. Sallanırken zıplayınca o yöne fırlarsın.', titleEn: 'Swinging Rope', textEn: 'Touch the end of the rope in the air to grab it, but not during a dash; jump mid-swing to fly that way.' },
  { id: 'beam', chars: 'ŞĞñÑÜÄ', title: 'Işık Huzmesi', text: 'Aynanın üstüne zıplayıp in, ayna döner. Işını alıcıya ulaştır: kapı açılır.', titleEn: 'Light Beam', textEn: 'Jump and land on a mirror to turn it. Guide the beam to the receiver and the door opens.' },
  { id: 'guard', chars: 'éÉ', title: 'Nöbet Taşı', text: 'Her zıplayışında kalkanlı ve baklavalı taşlar yer değiştirir: dolu olan taşır, çerçeve taşımaz. Atlamadan önce kaç kez zıplayacağını say.', titleEn: 'Guard Stones', textEn: 'Every jump you make swaps the shield and diamond stones: a filled one holds you, a frame does not. Count your jumps before you leap.' },
  { id: 'chime', chars: 'ßŠø', title: 'Çan Sırası', text: 'Panodaki biçimleri soldan sağa oku, çanlara o sırayla dokun: kapı açılır. Yanlış çan sırayı baştan başlatır.', titleEn: 'Bell Order', textEn: 'Read the shapes on the board from left to right and touch the bells in that order to open the gate. A wrong bell starts the order again.' },
  { id: 'seesaw', chars: 'ïÏë', title: 'Tahterevalli', text: 'Yüksek ucuna yukarıdan sert in: karşıya fırlarsın. Usulca basarsan yavaşça yatar.', titleEn: 'Seesaw', textEn: 'Drop hard onto the high end to fly across. Step on gently and it tilts slowly.' },
  { id: 'scale', chars: 'â', title: 'Terazi', text: 'Üstünde durduğun kefe iner, eşi yükselir: önce birini batır, sonra denge gelmeden öbürüne zıpla.', titleEn: 'Scales', textEn: 'The pan you stand on sinks and its twin rises: weigh one down first, then jump to the other before they level out.' },
  { id: 'breath', chars: 'ûÛ', title: 'Nefes Bacası', text: 'Duvarlar titreyip kapanır, sonra açılır. Bacada kapanmalarını bekle, zıplama tuşuna üst üste basıp tırman. Yolu kesen perdede açılmasını bekle, geç.', titleEn: 'Breathing Shaft', textEn: 'The walls tremble, close, then open again. In a shaft wait until they close and keep pressing jump to climb. At a curtain across the path, wait for it to open and walk through.' },
  { id: 'flip', chars: 'à', title: 'Ters Yerçekimi', text: 'Kapıdaki ok düşeceğin yönü gösterir. Geçerken yön tuşunu bırakma: kapıya geri dönersen seni yine çevirir. Tavanda da koşarsın, üstü açık yerden uzak dur.', titleEn: 'Upside Down', textEn: 'The arrow on the gate shows which way you will fall. Keep holding a direction: touch the gate again and it turns you back. You run on the ceiling too, but mind the open sky.' },
  { id: 'size', chars: 'òóÓ', title: 'Küçülme Kapısı', text: 'İçe bakan oklar küçültür, dışa bakanlar büyütür. Küçükken fare deliğinden geçer, yaprakta yürürsün; ama alçak zıplar, plakaya basamazsın.', titleEn: 'Shrinking Gate', textEn: 'Arrows pointing in shrink you, arrows pointing out grow you. While tiny you fit through mouse holes and walk on leaves, but you jump lower and are too light for plates.' },
  { id: 'magnet', chars: 'íÍìÌ', title: 'Mıknatıs', text: 'Kapı sana + ya da − kutup verir. Aynı işaretli taş seni iter, zıt işaretli çeker: üstünde süzül, altına yapışıp koş. Aşağı basınca tavanı bırakırsın.', titleEn: 'Magnets', textEn: 'A gate gives you a + or − pole. Stones with the same sign push you, the opposite sign pulls: float above one, stick under the other. Press down to let go.' },
  { id: 'echo', chars: 'áÁ', title: 'Yankı Plakası', text: 'Yankın iki buçuk saniye geriden aynısını yapar. Plakada ne kadar durursan kapı sonra o kadar açık kalır: önce bekle, sonra koş.', titleEn: 'Echo Plate', textEn: 'Your echo repeats you two and a half seconds later. The door opens for as long as you stood on the plate: wait first, then run.' },
  { id: 'hourglass', chars: 'ô', title: 'Küçük Kum Saati', text: 'Alınca dünya üç saniye durur: platformlar, oklar, düşmanlar bekler, sen yürürsün. Doğru anı seç, çevrendeki halka kalan süredir.', titleEn: 'Little Hourglass', textEn: 'Take it and the world stops for three seconds: platforms, arrows and enemies wait while you move. Pick your moment; the ring around you is the time left.' },
  { id: 'memory', chars: 'êÊ', title: 'Hafıza Taşları', text: 'Altı saniyede bir yalnız gerçek taşların gözü parlar. Bekle, sırayı aklında tut, sonra yürü: sahte taş seni taşımaz.', titleEn: 'Memory Stones', textEn: 'Every six seconds only the real stones open a glowing eye. Wait, remember the path, then go: a false stone will not hold you.' },
  { id: 'ropeBridge', chars: 'õ', title: 'Çözülen Köprü', text: 'Bastığın an köprü arkandan çözülmeye başlar. Koş, durma: kopan kalaslar seni yakalarsa düşersin, köprü sonra yeniden örülür.', titleEn: 'Unravelling Bridge', textEn: 'The moment you step on, the bridge unravels behind you. Keep running: if the snapping planks catch you, you fall. It weaves itself again later.' },
  { id: 'bar', chars: '°', title: 'Jimnastik Çubuğu', text: 'Havada çubuğa değince tutunup dönersin; dash atarken tutunamazsın. Noktalı yol nereye uçacağını gösterir: istediğin yeri gösterdiği an zıpla.', titleEn: 'High Bar', textEn: 'Touch the bar in the air, not during a dash, to grab it and spin. The dotted path shows where you would fly: jump when it points where you want to go.' },
  { id: 'pool', chars: 'ùÙýÝÿ', title: 'Vana ve Havuz', text: 'Vanaya değince havuzun suyu yükselir ya da iner, bir daha değince geri döner. Şamandıra suyla birlikte seni taşır.', titleEn: 'Valve and Pool', textEn: 'Touch the valve and the water rises or falls; touch it again to reverse it. The buoy rides the water and carries you.' },
  { id: 'pillar', chars: 'þ', title: 'Devrilen Sütun', text: 'Sütuna dash ile çarp: vurduğun yöne devrilir. Ucu karşı kıyıya oturursa kalıcı köprü olur, oturmazsa iki saniyede doğrulur.', titleEn: 'Toppling Pillar', textEn: 'Hit the pillar with a dash and it topples the way you struck it. If its tip lands on the far edge it stays as a bridge, otherwise it stands up again in two seconds.' },
  { id: 'basket', chars: 'åãÃÅ', title: 'Basket', text: 'Topa değince eline alırsın. Dash tuşu topu atar, zıplamanın tepesinden daha uzağa gider. Bütün potalara sayı atınca kapı açılır.', titleEn: 'Basketball', textEn: 'Touch the ball to pick it up. The dash button throws it, farther from the top of a jump. Score in every hoop and the gate opens.' },
  { id: 'bowling', chars: 'æłÆ', title: 'Bowling', text: 'Topu al, altın çizgiye gel, takoz kalkınca dash ile yuvarla. Devrilen lobut devrik kalır.', titleEn: 'Bowling', textEn: 'Grab the ball, walk to the gold line and dash to roll it when the block lifts. Fallen pins stay down.' },
  { id: 'hockey', chars: 'ħŁĦ', title: 'Hokey', text: 'Paka dash ile vur. Kaleci yerdeyse yukarı çapraz dash pakı üstünden aşırır.', titleEn: 'Hockey', textEn: 'Dash into the puck to shoot. If the keeper is down low, dash diagonally up to lift it over.' },
  { id: 'tableTennis', chars: 'ŧŦ', title: 'Masa Tenisi', text: 'Altın halkada dur, topun çevresi parlayınca dash ile karşıla. Kaçan top sayını düşürmez.', titleEn: 'Table Tennis', textEn: 'Stand on the gold ring and dash when the ball glows. A missed ball never costs you a point.' },
  { id: 'hopscotch', chars: 'œŒ', title: 'Sek Sek', text: 'Karelere sırayla bas, taşlı kareyi atla. Tek ayakta uzun durma; bozulursa yalnız o tur baştan başlar.', titleEn: 'Hopscotch', textEn: 'Hop the squares in order and skip the one with the stone. Don’t linger on one foot; a slip only restarts that round.' },
  { id: 'rail', chars: 'ž', title: 'Kayak Rayı', text: 'Üstten inince kayarsın: inişte hızlanır, çıkışta yavaşlarsın. Zıpladığın an o hızla uçarsın, bu yüzden nerede bıraktığın önemli.', titleEn: 'Ski Rail', textEn: 'Land on it to slide: faster downhill, slower uphill. Jump and you fly off at that speed, so where you let go matters.' },
  { id: 'cannon', chars: 'čČ', title: 'Top Namlusu', text: 'İçine gir ve namluyu izle. Noktalı çizgi istediğin yeri gösterince zıpla: top seni dosdoğru oraya atar. Fitil bitince kendi ateşler.', titleEn: 'Cannon', textEn: 'Drop in and watch the barrel. When the dotted line points where you want to go, jump: it fires you straight there. When the fuse runs out it fires on its own.' },
  { id: 'relativity', chars: 'ī', title: 'İzafiyet Bölgesi', text: 'İki saat sütununun arasında zaman yalnız sen kıpırdayınca akar. Beklersen kapı açılmaz: yerinde zıpla, saat işlesin, açılınca geç.', titleEn: 'Relativity Zone', textEn: 'Between the two clock posts time only moves while you do. Waiting opens nothing: hop on the spot to run the clock, then go when it opens.' },
  { id: 'bubble', chars: 'ē', title: 'Baloncuk', text: 'İçine girince yavaşça yükselir, sen yön verirsin. Zıplayınca patlar ve seni sıçratır; dikene değerse senin yerine o patlar.', titleEn: 'Bubble', textEn: 'It lifts you slowly while you steer. Jump to pop it and spring up; if it touches a spike, it pops instead of you.' },
  { id: 'paint', chars: 'ąęįųĄĘĮŏĝů', title: 'Boya Kapları', text: 'Değdiğin boya üstüne siner, iki boya karışır. Boyalı taş yalnız kendi rengini geçirir; çeşme boyayı yıkar.', titleEn: 'Paint Pots', textEn: 'Touch a pot to wear its colour; two colours mix. A painted stone lets only its own colour through, and the fountain washes you clean.' },
  { id: 'vane', chars: 'ŵŴ', title: 'Rüzgâr Gülü', text: 'Her değişinde yön değişir: durgun, bir yana, öbür yana. Rüzgâr zıplayışını iter, yelkenli taşları yürütür.', titleEn: 'Wind Vane', textEn: 'Each touch turns it: calm, one way, then the other. The wind pushes your jumps and moves the sail stones.' },
  { id: 'hook', chars: 'ŝ', title: 'Kanca Halkası', text: 'Halka parlayınca ona doğru dash at: ip seni çeker ve öteye savurur. Dash hakkın harcanmaz, halkadan halkaya geçebilirsin.', titleEn: 'Hook Ring', textEn: 'When a ring glows, dash toward it: the rope pulls you in and flings you past. It costs no dash, so you can go ring to ring.' },
  { id: 'twin', chars: 'ĭĩĬ', title: 'İkiz Yansı', text: 'Mermer çizginin öbür yanında yansın yürür: sen yaklaşınca o da yaklaşır. Nilüferlere sen değil, yansın değmeli.', titleEn: 'Twin Reflection', textEn: 'Your reflection walks on the far side of the marble line: step closer and it does too. It must touch the lotuses, not you.' },
  { id: 'iceBlock', chars: 'Ōō', title: 'Buz Bloğu', text: 'Dash ile çarpınca bir engele dek kayar; çukuru doldurur, suda yüzer, dikeni örter. Yanlış giderse oklu taş onu geri kurar.', titleEn: 'Ice Block', textEn: 'Dash into it and it slides until something stops it. It fills gaps, floats and covers spikes. If it goes wrong, the arrow stone resets it.' },
  { id: 'lantern', chars: 'ŋŊ', title: 'Dilek Feneri', text: 'Ateşi al ve sönmeden fenere taşı: yanan fener seni yukarı kaldırır. Dash ve su ateşi söndürür.', titleEn: 'Wish Lantern', textEn: 'Take the flame and carry it to the lantern before it dies: a lit lantern lifts you up. Dashing or water puts it out.' },
  { id: 'umbrella', chars: 'ū', title: 'Şemsiyelik', text: 'Şemsiyeyi al, düşerken zıplamayı basılı tut: yavaşça süzülürsün. Yanındaki halka, şemsiye kapalıyken de azalır.', titleEn: 'Umbrella Stand', textEn: 'Take an umbrella and hold jump while falling: you drift down slowly. The ring beside you runs down even while it is closed.' },
  { id: 'gold', chars: 'ġĠņŅ', title: 'Altın Yük', text: 'Altını alınca ağırlaşırsın: alçak zıplar, yavaş koşarsın ama rüzgâr seni oynatamaz. Ağır plakayı yalnız altınla çökertirsin; kâsede yükünü bırakırsın.', titleEn: 'Golden Load', textEn: 'Gold makes you heavy: lower jumps, slower steps, but no wind can move you. Only gold sinks the heavy plate; drop your load at the bowl.' },
  { id: 'hotair', chars: 'őŐ', title: 'Sıcak Hava Balonu', text: 'Zıplamayı basılı tut, alev yanar ve yükselirsin; bırak, alçalırsın. Yukarıda ve aşağıda rüzgâr ters yöne eser: yönünü yükseklikle seç, dash ile in.', titleEn: 'Hot Air Balloon', textEn: 'Hold jump to burn and rise, let go to sink. The wind blows one way up high and the other way down low: steer with your height, dash to hop off.' },
  { id: 'mochi', chars: 'ń', title: 'Mochi Taşı', text: 'Yanına ya da altına değince yapışırsın. Yanındayken hamura doğru bas ya da aşağı kay: altına dönersin. Halka bitmeden zıpla.', titleEn: 'Mochi Stone', textEn: 'Touch its side or underside and you stick. On its side, press towards it or slide down and you swing underneath. Jump before the ring runs out.' },
  { id: 'keystone', chars: 'ť', title: 'Kilit Taşı', text: 'Üstünde zıplamak yetmez: yüksekten düşerek kır. Düşüşün ne kadar uzunsa o kadar sağlam vurursun, kırınca hızın kesilmez.', titleEn: 'Keystone', textEn: 'Hopping on it is not enough: break it by falling from high up. You keep your speed as you smash through.' },
  { id: 'lace', chars: 'ļ', title: 'Dantel Makarası', text: 'İki makaraya art arda değ: aralarına ip gerilir. Yan yanaysa üstünde yürür, üst üsteyse tırmanırsın. Aynı anda tek ip durur.', titleEn: 'Lace Bobbin', textEn: 'Touch two bobbins in a row and a thread stretches between them: walk on it if they are level, climb it if one is above the other. Only one thread holds at a time.' },
  { id: 'serpent', chars: 'Źź', title: 'Taş Yılan', text: 'Başına basınca yola çıkar ve gövdesi köprü olur. Kuyruğu seni beklemez: onunla birlikte yürü, yolun sonunda in.', titleEn: 'Stone Serpent', textEn: 'Step on its head and it sets off, its body a moving bridge. The tail won’t wait: walk along with it and get off at the end.' },
  { id: 'bow', chars: 'ĵĴ', title: 'Okçu Yayı', text: 'Ok uçarken de saplı dururken de üstünde durabilirsin. Titremeye başlayınca sıradakine geç.', titleEn: 'Archer’s Bow', textEn: 'You can stand on the arrow in flight and while it is stuck in the wall. When it starts to shake, move to the next one.' },
  { id: 'stained', chars: 'řŘ', title: 'Vitray Işığı', text: 'Renkli camlar yalnız ışık üstlerindeyken taşır. Işık gidip gelir: onunla birlikte yürü.', titleEn: 'Stained Glass Light', textEn: 'The coloured glass holds you only while the light is on it. The light sweeps back and forth: walk with it.' },
  { id: 'stunt', chars: 'ďĎśŚ', title: 'Dublör', text: 'Yıldıza değince dublörünle yer değiştirirsin; o senin yerinde kalır. Sahne işaretinin üstünde biri durdukça dekor kapısı açıktır.', titleEn: 'Stunt Double', textEn: 'Touch the star to swap places with your double, who stays where you were. The set gate is open while someone stands on the stage mark.' },
]

/** boss hamlesi kartları: hamle ilk kez başlayınca (işaret anında) çıkar; hepsi kuralın kendisiyle biter */
export const BOSS_TIPS: Readonly<Record<BossMove, Tip>> = {
  charge: { id: 'boss:charge', title: 'Toslama', text: 'Boss başını eğip üstüne koşar: kenara çekil ya da üstünden atla. Yorulunca üstüne bas!', titleEn: 'Charge', textEn: 'The boss lowers its head and charges: step aside or jump over. Stomp it once it tires!' },
  dive: { id: 'boss:dive', title: 'Dalış', text: 'Önce gölgesi yere düşer, sonra dalar: gölgeden çekil, inince çıkan dalgayı atla. Yorulunca üstüne bas!', titleEn: 'Dive', textEn: 'Its shadow lands first, then it dives: leave the shadow and jump the wave as it lands. Stomp it once it tires!' },
  hop: { id: 'boss:hop', title: 'Sıçrayış', text: 'Üst üste sıçrar, inişte yer sarsılır: inişlerinden uzak dur. Yerden dalga çıkarsa üstünden atla.', titleEn: 'Hops', textEn: 'It hops again and again and the ground shakes where it lands: keep clear. If a wave runs along the ground, jump it.' },
  burrow: { id: 'boss:burrow', title: 'Toprağa Dalış', text: 'Yere gömülür, toprağın kabardığı yerden çıkar: oradan uzak dur, iki yana savurduğunun üstünden atla.', titleEn: 'Burrow', textEn: 'It sinks into the ground and bursts out where the earth swells: stay away from it and jump what it flings to both sides.' },
  throw: { id: 'boss:throw', title: 'Atış', text: 'Kavisli atış yerde büyüyen gölgeye düşer: gölgeden çekil. Yerden düz gelen topun üstünden atla.', titleEn: 'Throw', textEn: 'Arcing shots fall onto the growing shadow: step off it. Jump over a ball that comes in low and flat.' },
  sweep: { id: 'boss:sweep', title: 'Yer Dalgası', text: 'Yere art arda vurur, her vuruşta iki yana dalga gider: hepsinin üstünden atla.', titleEn: 'Ground Wave', textEn: 'It slams the ground more than once, and each time a wave runs out both ways: jump them all.' },
  rain: { id: 'boss:rain', title: 'Yağmur', text: 'Yerde parlayan sütunlara gökten düşer: işaretlerin arasına çekil.', titleEn: 'Rain', textEn: 'Things fall from the sky onto the glowing columns: stand between the marks.' },
  volley: { id: 'boss:volley', title: 'Üçlü Atış', text: 'Üç mermi yerdeki halkalara iner: halkaların arasında dur.', titleEn: 'Volley', textEn: 'Three shots land on the rings on the ground: stand between the rings.' },
  shield: { id: 'boss:shield', title: 'Kalkan', text: 'Kalkan açıkken boss’a basılmaz. Uzak uçta yanan plakaya bas: kalkan kırılır, boss yanına düşer, üstüne bas!', titleEn: 'Shield', textEn: 'You cannot stomp it while the shield is up. Step on the plate glowing at the far end: the shield breaks and the boss drops beside you, stomp it!' },
  summon: { id: 'boss:summon', title: 'Yürüyen Yardımcılar', text: 'Yürüyen yardımcının üstüne bas ya da dash at: boss’a fırlar ve onu sersemletir. Biri yeter; sonra boss’un üstüne bas!', titleEn: 'Marching Minions', textEn: 'Stomp or dash into a marching minion: it flies at the boss and stuns it. One is enough; then stomp the boss!' },
  quake: { id: 'boss:quake', title: 'Çöken Zemin', text: 'Çatlayan zemin parçaları dikenlenir: aradaki boşlukta dur ya da sahanlığa çık.', titleEn: 'Quake', textEn: 'The cracked floor tiles turn to spikes: stand in the gaps or climb the ledge.' },
  teleport: { id: 'boss:teleport', title: 'Işınlanma', text: 'Boss işaretli halkaya çıkar ve iner: halkadan çekil, yana giden dalgayı atla.', titleEn: 'Teleport', textEn: 'The boss reappears on the marked ring and lands: leave the ring, then jump the wave.' },
  lunge: { id: 'boss:lunge', title: 'Sıçrama Saldırısı', text: 'Kesik halka seni izler, dolunca kilitlenir ve boss oraya sıçrar: dolduğu an çekil ya da altından geç.', titleEn: 'Pounce', textEn: 'The dashed ring follows you; when it fills it is locked and the boss pounces there. Leave as it fills, or run under.' },
  pull: { id: 'boss:pull', title: 'Çekim', text: 'Boss seni kendine çeker: ters yöne koş. Çekiş bitince iki yanı kızarır ve ısırır: oradan çekil ya da üstünden atla.', titleEn: 'Pull', textEn: 'The boss drags you in: run the other way. When the pull ends both its sides turn red and it bites: get out or jump over.' },
  swipe: { id: 'boss:swipe', title: 'Savurma', text: 'Boss sana döner, vuracağı yer kırmızı yanar: çekil ya da üstünden atla. Zor boss’un son vuruşu dalga yollar, onu da atla.', titleEn: 'Swipe', textEn: 'The boss turns to you and the spot it will hit glows red: back off or jump over it. A hard boss ends with a wave, jump that too.' },
  decoy: { id: 'boss:decoy', title: 'İkizler', text: 'Boss üçe ayrılır. Yalnız gerçeğinin yerde gölgesi vardır: inince gölgelinin üstüne bas; sahteye basarsan dağılır, canın yanmaz.', titleEn: 'Twins', textEn: 'The boss splits in three. Only the real one casts a shadow: once they land, stomp the one with the shadow; a fake just pops, no harm done.' },
  squeeze: { id: 'boss:squeeze', title: 'Kıskaç', text: 'İki uçtan ışık perdesi yürür. Yerdeki kısa perdenin üstünden atla. Havada asılı uzun perde gelirken zıplama, yerde kal: başının üstünden geçer. Yorulunca üstüne bas!', titleEn: 'Pincer', textEn: 'Curtains of light march in from both ends. Jump the low one on the ground. When the tall hanging one comes, do not jump: stay on the ground and it passes over your head. Stomp it once it tires!' },
  skip: { id: 'boss:skip', title: 'Halat', text: 'Boss halatı çevirir, halat bütün meydanı süpürür: kaçacak yer yok, yere inerken üstünden zıpla. Her tur biraz hızlanır. Yorulunca üstüne bas!', titleEn: 'Skipping Rope', textEn: 'The boss swings a rope that sweeps the whole square: there is nowhere to run, so jump as it comes down. Each turn is a little faster. Stomp it once it tires!' },
  shadow: { id: 'boss:shadow', title: 'Gölgen', text: 'Gölgen bir saniye geriden senin izini yürür, değerse yakar: hiç durma, geri dönünce gölgenin üstünden atla. Boss inince üstüne bas!', titleEn: 'Your Shadow', textEn: 'Your shadow walks your own trail one second behind and burns you if it touches: never stop, and jump over it when you turn back. Stomp the boss when it comes down!' },
  snare: { id: 'boss:snare', title: 'Kapan', text: 'Boss iki kapan kurup sana sıçrar: kapanın iki adım ötesinde dur, halka sabitlenince kaç. Kapan boss’u yakalarsa uzun süre yorulur, üstüne bas!', titleEn: 'Snare', textEn: 'The boss sets two traps and leaps at you: stand two steps from a trap, then run once the ring stops moving. If the trap catches the boss it stays tired for long, stomp it!' },
  rally: { id: 'boss:rally', title: 'Ralli', text: 'Boss yerden top yollar: üstünden atla ya da tam gelirken dash atıp geri sektir. Topu yiyen boss yorulur; güçlüsü ilkini tutup hızlı yollar, onu da sektir!', titleEn: 'Rally', textEn: 'The boss sends a ball along the ground: jump over it, or dash into it to knock it back. Hit by its own ball, the boss tires; a strong one catches the first and fires it back fast, so return that too!' },
  crush: { id: 'boss:crush', title: 'Çöküş', text: 'Yere çöker, iki yanında çatlak şeritler açılır: şeritlerin arasındaki boşlukta dur.', titleEn: 'Crush', textEn: 'It slams down and cracked strips open on both sides: stand in the gaps between them.' },
}

const MECH_BY_CHAR = new Map<string, MechTip>()
for (const t of MECH_TIPS) for (const c of t.chars) MECH_BY_CHAR.set(c, t)

const ALL_IDS = new Set([...COACH_IDS.map((id) => `do:${id}`), ...MECH_TIPS.map((t) => t.id), ...Object.values(BOSS_TIPS).map((t) => t.id)])
export const isTipId = (id: unknown): id is string => typeof id === 'string' && ALL_IDS.has(id)

export interface View {
  x: number
  y: number
  w: number
  h: number
}

/** mekanik kartı yolcu bu kadar yaklaşınca çıkar (karo): kadraja uzaktan girince değil, oyuncu mekaniğe bakarken */
const TIP_NEAR = { x: 11, y: 11 }
const SPORT_TIPS = new Set(['basket', 'bowling', 'hockey', 'tableTennis', 'hopscotch'])

/**
 * Şu an gösterilecek ilk karşılaşma kartı (yoksa null). Önce başlayan boss hamlesi (en çok gereken an), sonra kadrajda olup
 * yolcuya `TIP_NEAR` kadar yaklaşan en yakın mekanik (eskiden kadraja girer girmez çıkıyordu: Stokholm'de nefes bacasının kartı
 * doğuşta açılıp oyuncu varmadan kapanıyordu). Karo cinsinden taranır: ucuz.
 */
export function nextTip(w: World, view: View, seen: ReadonlySet<string>): Tip | null {
  for (const b of [w.boss, w.boss2]) {
    if (!b || b.hidden || (b.state !== 'warn' && b.state !== 'attack')) continue
    const t = BOSS_TIPS[b.move]
    if (t && !seen.has(t.id)) return t
  }
  const map = w.level.map
  const px = Math.floor((w.player.x + w.player.w / 2) / 16)
  const py = Math.floor((w.player.y + w.player.h / 2) / 16)
  const x0 = Math.max(0, px - TIP_NEAR.x, Math.floor(view.x / 16))
  const x1 = Math.min(w.cols - 1, px + TIP_NEAR.x, Math.floor((view.x + view.w) / 16))
  const y0 = Math.max(0, py - TIP_NEAR.y, Math.floor(view.y / 16))
  const y1 = Math.min(map.length - 1, py + TIP_NEAR.y, Math.floor((view.y + view.h) / 16))
  let best: Tip | null = null
  let score = Infinity
  for (let x = x0; x <= x1; x++)
    for (let y = y0; y <= y1; y++) {
      const t = MECH_BY_CHAR.get(map[y][x] ?? ' ')
      if (!t || seen.has(t.id)) continue
      // spor kapıyı açan sınavdır: yanındaki ok ya da çatlak taştan önce anlatılır
      const d = Math.abs(x - px) + Math.abs(y - py) * 0.25 - (SPORT_TIPS.has(t.id) ? 100 : 0)
      if (d < score) [best, score] = [t, d]
    }
  return best
}

/** oyun sırasında gösterilen kart: kısa söz (`tipShort.ts`); uzun anlatım takılana kalır */
export function briefTip(t: Tip, city?: CityKey, tier = 1): Tip {
  const grown = TIER_SHORT[t.id]
  const short = grown && tier >= grown.from ? grown.text : TIP_SHORT[t.id]
  const local = city && LOCAL_TITLE[city]?.[t.id]
  return { ...t, ...(short && { text: short[0], textEn: short[1] }), ...(local && { title: local[0], titleEn: local[1] }) }
}

/** Mekaniğin o şehirde büründüğü şeyin adı: Havana'da bant araba, Cusco'da ray cilalı kayadır; kart ekranda görüneni söyler. */
const LOCAL_TITLE: Partial<Record<CityKey, Record<string, readonly [string, string]>>> = {
  havana: { belt: ['Eski Arabalar', 'Classic Cars'] },
  cusco: { rail: ['Taş Kaydırak', 'Stone Slide'] },
  kito: { funi: ['Teleferik Kabini', 'Cable Car'], cable: ['Teleferik Halatı', 'Cable Line'] },
  lapaz: { funi: ['Teleferik', 'Cable Car'], cable: ['Çelik Halat', 'Steel Cable'] },
  brugge: { gear: ['Yel Değirmeni', 'Windmill'] },
  albuquerque: { funi: ['Teleferik', 'Aerial Tram'] },
}

/** kartın ekranda kalma süresi (ms): okunacak kadar, uzun metin daha uzun */
export const tipMs = (t: Tip, en: boolean) => Math.min(7500, Math.max(2600, 1300 + (en ? t.textEn : t.text).length * 42))
