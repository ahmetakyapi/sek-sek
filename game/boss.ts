/**
 * Şehir boss’ları: her bölümün meydanında, şehrin bir ayrıntısından doğan bekçi.
 *
 * Kural bütün şehirlerde aynıdır, her yaştan oyuncu bir kez öğrenir:
 *   1. Boss saldırmadan önce hep işaret verir (titrer, gölgesi düşer, toprak kabarır).
 *   2. Saldırırken dokunmak can yakar; saldırı bitince yorulur, başında yıldızlar döner.
 *   3. Yorgunken üstüne bas (ya da dash at): bir canı gider. Canı bitince meydan kapısı açılır.
 * Şehirden şehre değişen şey saldırının biçimidir (toslar, dalar, sıçrar, yerden çıkar, atar):
 * her biri başka bir akıl ister. Hareketler saate ve oyuncunun durumuna bağlıdır, rastgelelik yoktur.
 * Zor ve Çok Zor şehirlerde aynı hareketler kademeyle sertleşir (BossDef.tier); kural ve alt sınırlar değişmez:
 * her saldırıdan önce işaret (ilk hamlede en az 0,6 sn, zincirin sonraki hamlesinde en az 0,45 sn), sonunda yorgunluk.
 */
import type { Box, Projectile } from './sim'
import { T, type CityKey, type GameEvent } from './types'

/**
 * Saldırı biçimleri. İlk beşi eski; 5 Aralık 2026'da üç yenisi geldi (kural aynı: işaret → saldırı → yorgunluk):
 *   sweep  boss yere vurur, yerden iki yana yayılan dalga gider: üstünden atlanır (kademeye göre 2-3 dalga)
 *   rain   işaretli sütunlara gökten nesne düşer: sütunlar işaret sürerken yerde parlar, düşen nesnenin gölgesi büyür
 *   volley yay çizen üçlü atış: üç mermi aynı anda, aralarında geniş boşluk; düşecekleri yer işaretle birlikte belli
 */
/**
 * 18 Aralık 2026: dört hamle daha (kural aynı: işaret → saldırı → yorgunluk → üstüne bas). Yalnız kaydında yazan boss alır:
 *   shield   kalkan açar (üstüne basılamaz); oyuncuya uzak uçta yanan tek plakaya basınca kırılır, boss plakanın yanına düşer ve yorulur (mantık)
 *   summon   yaratıklar uzak uçtan tek sıra çıkıp yürür; üstüne basılan boss'a fırlar ve onu sersemletir (kimse basmazsa sıra geçince yorulur)
 *   quake    işaretli zemin parçaları çöker ve dikenlenir: sahanlığa çık ya da aradaki boşlukta dur
 *   teleport kaybolur, işaretli noktaya çıkar ve iner (iki yana şok dalgası); iniş yeri işaret boyunca yerde belli
 */
/**
 * 18 Aralık 2026 (boss motoru): dört mermisiz hamle (kural aynı: işaret → saldırı → yorgunluk → üstüne bas; yalnız kademe 2-3):
 *   lunge  çömelir, yere işaret düşer; işaret kilitlenince alçak bir yayla oraya atılır (gövdesi yakar; altından geçilir)
 *   pull   içine çeker: 130 px içindeki oyuncu boss'a doğru sürüklenir (koşu hızından yavaş); uzaklaş ya da menzil dışına çık
 *   swipe  oyuncuya döner, bir adım atıp kolunu ya da kuyruğunu o yana savurur: bölgeden çekil ya da üstünden atla; kademe 3'ün son vuruşu dalga yollar
 *   crush  yere çöker; iki yana şeritler halinde çatlaklar açılır: aralardaki boşlukta dur ya da atla
 */
/**
 * 21 Aralık 2026: iki akıl hamlesi daha (kural aynı; yalnız kademe 2-3):
 *   decoy   İkizler: ışıldayıp havada üç eşe ayrılır, işaretli üç yere süzülür ve iner. Gölgesi olan gerçektir; sahteler zararsızdır,
 *           ters yöne bakar, basılınca dağılır. Üçü birden yorulur: gerçeğine bas
 *   squeeze Kıskaç: arenanın iki ucundan sırayla alçak ve yüksek ışık perdesi yürür: alçağın üstünden atla, yükseğin altından geç
 */
export type BossMove = 'charge' | 'dive' | 'hop' | 'burrow' | 'throw' | 'sweep' | 'rain' | 'volley' | 'shield' | 'summon' | 'quake' | 'teleport' | 'lunge' | 'pull' | 'swipe' | 'crush' | 'decoy' | 'squeeze' | 'skip' | 'shadow' | 'snare' | 'rally'

export interface BossDef {
  name: string
  nameEn: string
  hp: number
  /** her can için saldırı biçimi: ilk can ilk hareket, sırayla döner */
  moves: BossMove[]
  /** hız çarpanı: kolay şehirde yavaş, zor şehirde çevik */
  speed: number
  /**
   * Kademe: 1 Kolay ve Orta şehirler (hareketler yalın), 2 Zor (öngörülü nişan, daha kısa bekleme, iki yana savurma),
   * 3 Çok Zor (zincir: ikinci hamle, çift mermi, şok dalgası, sahte kabarma). Kural her kademede aynıdır.
   */
  tier: 1 | 2 | 3
  /** Boss Tasarımcısı'nın fazladan canı (hp'ye dahil): yalnız uzatır; hız, öfke ve yorgunluk asıl cana göre */
  bonus?: number
  /**
   * İkinci evre (durum): can yarıya inince boss öfke evresine girer (`bossFury` olayı): hızlanır, hamleler arası kısalır,
   * ışığı kızarır ve hamle listesine bu hamle eklenir. Yalnız burada yazan boss'ta; eskiler değişmez.
   */
  fury?: BossMove
  w: number
  h: number
  /** meydana girince çıkan söz ve nasıl yenileceğinin ipucu */
  taunt: string
  tauntEn: string
}

export const BOSSES: Record<CityKey, BossDef> = {
  istanbul: { name: 'Galata Martısı', nameEn: 'The Galata Gull', hp: 3, moves: ['dive'], speed: 0.85, tier: 1, w: 22, h: 18, taunt: 'Gölgesi düşünce kenara çekil; gagası yere saplanınca üstüne bas!', tauntEn: 'Step aside when its shadow falls; stomp it when its beak gets stuck!' },
  kocaeli: { name: 'Pişmaniye Yumağı', nameEn: 'The Pişmaniye Puff', hp: 3, moves: ['charge'], speed: 0.85, tier: 1, w: 24, h: 22, taunt: 'Yuvarlanırken üstünden atla; duvara çarpıp sersemleyince bas!', tauntEn: 'Jump over it as it rolls; stomp it once it hits the wall and gets dizzy!' },
  canakkale: { name: 'Truva Atı', nameEn: 'The Trojan Horse', hp: 3, moves: ['charge', 'throw'], speed: 0.9, tier: 1, w: 26, h: 26, taunt: 'Tekerlekleriyle üstüne gelir, sonra karnından üç kalkan fırlatır. Duvara toslayınca sırtına bas!', tauntEn: 'It rolls at you on its wheels, then flings three shields from its belly. Stomp its back when it hits the wall!' },
  diyarbakir: { name: 'Dicle Karpuzu', nameEn: 'The Tigris Watermelon', hp: 4, moves: ['charge', 'hop', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Yuvarlanınca üstünden atla, dört kez sıçrarken altından kaç. Çekirdek savurunca yerdeki gölgelerden çekil. Yorulup çatlayınca üstüne bas!', tauntEn: 'Jump over it when it rolls and slip out from under it as it hops four times. Step off the shadows on the ground when it spits seeds. Stomp it when it tires and cracks!' },
  sinop: { name: 'Fenerli Fıçı', nameEn: 'The Lantern Barrel', hp: 4, moves: ['charge', 'hop', 'burrow'], speed: 1.1, tier: 3, w: 24, h: 24, taunt: 'Yuvarlanınca ve duvardan dönünce üstünden atla, sıçrayınca dalgayı atla. Kuma dalınca ilk kabartı sahtedir, ikincisinden uzak dur. Sersemleyince üstüne bas!', tauntEn: 'Jump over it as it rolls in and comes back, and jump its landing wave. When it digs in, the first mound is a fake; keep clear of the second. Stomp it when it is dizzy!' },
  edirne: { name: 'Kırkpınar Davulu', nameEn: 'The Kırkpınar Drum', hp: 3, moves: ['charge', 'sweep', 'hop'], speed: 0.85, tier: 1, w: 24, h: 24, taunt: 'Gümbür gümbür yuvarlanır, sonra davulunu döver: yerden iki dalga gelir, üstünden atla. Üç kez de zıplar. Tokmağı düşünce üstüne bas!', tauntEn: 'It rolls in with a boom, then beats itself: two waves run along the ground, jump over them. It bounces three times too. Stomp it when it drops its mallet!' },
  bursa: { name: 'Kaçak Gölge', nameEn: 'The Runaway Shadow', hp: 3, moves: ['burrow', 'hop'], speed: 0.9, tier: 1, w: 22, h: 26, taunt: 'Perdenin dibinden belirir, sonra hoplaya zıplaya gelir. Şaşkın şaşkın bakınınca üstüne bas!', tauntEn: 'It rises from the foot of the screen, then comes hopping. Stomp it when it looks around bewildered!' },
  antalya: { name: 'Aspendos Maskesi', nameEn: 'The Aspendos Mask', hp: 3, moves: ['dive', 'throw'], speed: 1, tier: 2, w: 24, h: 24, taunt: 'Sahnenin üstünde süzülür: gölgesinden çekil, inince yayılan dalgayı atla. Sonra dört defne yaprağı savurur: atınca yön değiştir. Yere düşünce üstüne bas!', tauntEn: 'It floats above the stage: leave its shadow, then jump the wave when it lands. Then it flings four laurel leaves: change direction as it throws. Stomp it when it falls!' },
  sanliurfa: { name: 'Göbeklitepe Dikilitaşı', nameEn: 'The Göbeklitepe Pillar', hp: 4, moves: ['hop', 'burrow', 'throw'], speed: 1.05, tier: 2, w: 22, h: 28, taunt: 'On iki bin yıllık taş: dört kez sıçrarken altından kaç. Yerden çıkınca savurduğu taşların üstünden atla, çakıl atınca yön değiştir. Yorulunca tepesine bas!', tauntEn: 'The twelve-thousand-year-old stone: slip out from under it as it hops four times. Jump the stones it flings when it bursts out; change direction when it throws pebbles. Stomp its top when it tires!' },
  van: { name: 'Van Gölü Canavarı', nameEn: 'The Lake Van Monster', hp: 4, moves: ['dive', 'burrow', 'throw'], speed: 1.15, tier: 3, w: 26, h: 24, taunt: 'İki dalışında da seni izler, inişindeki dalgayı atla. İlk kabartı sahtedir, başka yerden çıkar; köpük atınca yön değiştir. Karaya vurunca üstüne bas!', tauntEn: 'It tracks you on both dives, so jump the wave where it lands. The first mound is a fake, as it bursts out elsewhere; change direction when it spits foam. Stomp it when it beaches itself!' },
  kayseri: { name: 'Kayseri Mantısı', nameEn: 'The Kayseri Mantı', hp: 4, moves: ['hop', 'volley', 'charge', 'throw'], speed: 1.05, tier: 2, w: 24, h: 22, taunt: 'Dört kez zıplarken altından kaç, üç mantı savurunca halkaların arasında dur. Yuvarlanınca üstünden atla, yoğurt atınca yön değiştir. Soluklanınca üstüne bas!', tauntEn: 'Slip out from under its four hops; stand between the rings when it flings three mantı. Jump over it when it rolls, change direction when it throws yoghurt. Stomp it when it stops for breath!' },
  hatay: { name: 'Künefe Tepsisi', nameEn: 'The Künefe Tray', hp: 4, moves: ['charge', 'throw', 'swipe'], speed: 1.05, tier: 2, w: 26, h: 16, taunt: 'Kızgın tepsi dönerek gelince üstünden atla, şerbet sıçratınca yön değiştir. Kenarını savurunca kırmızı bölgeden çekil ya da atla. Soğuyunca üstüne bas!', tauntEn: 'Jump over the hot tray when it spins at you, change direction when it splashes syrup. When it swings its rim, leave the red zone or jump. Stomp it once it cools!' },
  eskisehir: { name: 'Kızgın Çibörek', nameEn: 'The Sizzling Çibörek', hp: 3, moves: ['charge', 'hop'], speed: 0.9, tier: 1, w: 24, h: 16, taunt: 'Kızgın yağdan fırlar, sonra zıplar. Sönünce üstüne bas!', tauntEn: 'It shoots out of the hot oil, then hops. Stomp it when it goes limp!' },
  erzurum: { name: 'Palandöken Kartopu', nameEn: 'The Palandöken Snowball', hp: 4, moves: ['charge', 'hop', 'sweep', 'dive'], speed: 1.2, tier: 3, w: 26, h: 26, taunt: 'Yuvarlanınca ve duvardan dönünce üstünden atla. Sıçrayınca ya da tepeden çökünce altından kaç, dalgayı atla; yere vurunca üç dalgayı da atla. Dağılınca üstüne bas!', tauntEn: 'Jump over it as it rolls in and comes back. When it leaps or crashes down, get clear and jump the wave; when it slams, jump all three. Stomp it when it falls apart!' },
  izmir: { name: 'Körfez Ahtapotu', nameEn: 'The Gulf Octopus', hp: 3, moves: ['burrow'], speed: 0.9, tier: 1, w: 22, h: 22, taunt: 'Su hangi delikte kabarıyorsa oradan çıkar; mürekkebinden atla, sersemleyince bas!', tauntEn: 'It pops out where the water bubbles up; hop over its ink, stomp it when it is dizzy!' },
  ankara: { name: 'Bakanlık Dosyası', nameEn: 'The Ministry File', hp: 3, moves: ['throw', 'rain', 'volley'], speed: 0.95, tier: 2, w: 22, h: 24, taunt: 'Dört mühür fırlatır: her atışta yön değiştir. Tepeden evrak yağdırır ya da üç mührü birden savurur: yerdeki işaretlerin arasında dur. Soluklanınca üstüne bas!', tauntEn: 'It hurls four stamps: change direction at each throw. It rains paperwork or flings three stamps at once: stand between the marks on the ground. Stomp it when it rests!' },
  konya: { name: 'Çini Topaç', nameEn: 'The Tiled Top', hp: 3, moves: ['charge', 'hop', 'pull'], speed: 1, tier: 2, w: 22, h: 24, taunt: 'Dönerek gelince üstünden atla, dört kez sekerken altından kaç. Seni çekince ters yöne koş, çekiş bitince dibinden uzak dur. Yalpalayınca üstüne bas!', tauntEn: 'Jump over it when it spins at you and slip out from under its four bounces. When it pulls you in, run the other way, then keep off its sides. Stomp it when it wobbles!' },
  nevsehir: { name: 'Kapadokya Balonu', nameEn: 'The Cappadocia Balloon', hp: 3, moves: ['dive', 'rain', 'throw'], speed: 1, tier: 2, w: 24, h: 26, taunt: 'Tepeden inerken gölgesinden çekil, dalgayı atla. Kum torbası yağdırınca parlayan sütunların arasında dur, fırlatınca yön değiştir. Yere oturunca sepetine bas!', tauntEn: 'Leave its shadow as it drops and jump the wave. Stand between the glowing columns when it rains sandbags, and change direction when it lobs one. Stomp its basket when it lands!' },
  adana: { name: 'Adana Biberi', nameEn: 'The Adana Pepper', hp: 3, moves: ['hop', 'volley'], speed: 1.05, tier: 2, w: 20, h: 24, taunt: 'Dört kez gideceğin yere sıçrar: inerken altından kaç. Sonra üç kor tohum birden püskürtür: yerdeki halkaların arasında dur. Dili yanıp soluklanınca üstüne bas!', tauntEn: 'It leaps four times to where you are heading: slip out from under it. Then it spits three burning seeds at once: stand between the rings on the ground. Stomp it when it stops to cool its tongue!' },
  gaziantep: { name: 'Fıstık Faresi', nameEn: 'The Pistachio Mouse', hp: 3, moves: ['burrow', 'charge'], speed: 1.05, tier: 2, w: 22, h: 20, taunt: 'Çuvalların arasında yer kabarır: oradan uzaklaş, iki yana savurduğunun üstünden atla. Sonra üstüne koşar: üstünden atla. Duvara çarpıp sersemleyince üstüne bas!', tauntEn: 'The ground swells among the sacks: move away, then jump what it flings both ways. Next it charges: jump over it. Stomp it when it hits the wall and gets dizzy!' },
  mardin: { name: 'Yılanlar Kraliçesi', nameEn: 'The Serpent Queen', hp: 4, moves: ['burrow', 'swipe', 'throw'], speed: 1.05, tier: 2, w: 22, h: 26, taunt: 'Kabaran taştan uzaklaş, savurduğunun üstünden atla. Kuyruğunu savurunca kırmızı bölgeden çekil ya da atla; mücevher fırlatınca yön değiştir. Başını eğince üstüne bas!', tauntEn: 'Leave the swelling stone and jump what it flings. When its tail lashes, leave the red zone or jump; change direction when it tosses jewels. Stomp it when it bows its head!' },
  malatya: { name: 'Malatya Kayısısı', nameEn: 'The Malatya Apricot', hp: 4, moves: ['hop', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Dört kez gideceğin yere seker: inerken altından kaç. Sonra üstüne yuvarlanır: atla. Yorulunca sapına bas!', tauntEn: 'It bounces four times to where you are heading: slip out from under it. Then it rolls at you: jump. Stomp its stem when it tires!' },
  corum: { name: 'Leblebi Tavası', nameEn: 'The Leblebi Pan', hp: 3, moves: ['throw', 'hop'], speed: 1.0, tier: 3, w: 26, h: 20, taunt: 'Kızgın leblebiyi ikişer savurur: yüksek gelenin altından koş, alçağın üstünden atla. Sonra dört kez hoplar: altından kaç, inişindeki dalgayı atla. Soğuyunca üstüne bas!', tauntEn: 'It flings hot chickpeas in pairs: run under the high ones, jump the low ones. Then it hops four times: get out from under it and jump the wave where it lands. Stomp it once it cools down!' },
  ordu: { name: 'Fındık Kurdu', nameEn: 'The Hazelnut Weevil', hp: 4, moves: ['burrow', 'hop'], speed: 1.15, tier: 3, w: 22, h: 22, taunt: 'Toprakta ilk kabartı sahtedir: ikincisinden uzak dur, iki yana savurduğunun üstünden atla. Sonra dört kez sıçrar: altından kaç, inişindeki dalgayı atla. Sersemleyince üstüne bas!', tauntEn: 'The first mound is a fake: keep clear of the second and jump what it flings. When it leaps, get out from under it and jump the wave. Stomp it when it is dizzy!' },
  trabzon: { name: 'Hamsi Kralı', nameEn: 'The Anchovy King', hp: 4, moves: ['hop', 'dive'], speed: 1.15, tier: 3, w: 26, h: 18, taunt: 'Dört kez gideceğin yere sıçrar: altından kaç, inişindeki dalgayı atla. Sonra iki kez dalar: gölgesinden çekil, dalgayı yine atla. Karaya vurunca üstüne bas!', tauntEn: 'When it leaps, get out from under it and jump the wave. When it dives, leave its shadow and jump the wave again. Stomp it when it flops ashore!' },
  sivas: { name: 'Kışın Kralı', nameEn: 'The Winter King', hp: 4, moves: ['throw', 'charge', 'rain'], speed: 1.15, tier: 3, w: 22, h: 26, taunt: 'Kartopu atınca yön değiştir, alçak olanın üstünden atla. Sarkıt yağdırınca parlayan yerden çekil; kayıp toslayınca üstünden atla, duvardan döner. Duvara toslayınca üstüne bas!', tauntEn: 'Change direction when it throws snowballs and jump the low one. Step away from glowing marks when icicles rain; jump over its sliding charge, as it bounces back. Stomp it when it hits the wall!' },
  ardahan: { name: 'Çıldır Kuğusu', nameEn: 'The Çıldır Swan', hp: 4, moves: ['charge', 'dive'], speed: 1.2, tier: 3, w: 24, h: 24, taunt: 'Tıslayınca toslar, duvardan sekip yine gelir: ikisinde de üstünden atla. İki kez dalarken seni izler, inişindeki dalgayı atla. Sersemleyince üstüne bas!', tauntEn: 'It hisses, charges and bounces back off the wall: jump over it both times. It tracks you as it dives twice, so jump the wave where it lands. Stomp it when it is dizzy!' },
  amasya: { name: 'Dağ Delen Kazma', nameEn: 'The Mountain Splitter', hp: 4, moves: ['burrow', 'throw', 'hop'], speed: 1.15, tier: 3, w: 22, h: 26, taunt: 'Önce sahte kabarır, başka yerden çıkar; taşları ikişer savurur; dört sıçrayışı yeri sarsar, dalgasından atla. Soluklanınca üstüne bas!', tauntEn: 'It fakes one mound and bursts from another; flings stones in pairs; its four leaps shake the ground, so jump the wave. Stomp it when it stops for breath!' },
  mugla: { name: 'Poyraz Değirmeni', nameEn: 'The Northwind Mill', hp: 4, moves: ['dive', 'throw', 'charge'], speed: 1.2, tier: 3, w: 24, h: 28, taunt: 'İki kez dalar, indiği yer sarsılır; çuvalları ikişer savurur; duvardan sekip bir daha gelir. Kanatları durunca üstüne bas!', tauntEn: 'It dives twice and shakes the ground; flings sacks in pairs; bounces off the wall and charges again. Stomp it when its sails stop turning!' },
  rize: { name: 'Çay Semaveri', nameEn: 'The Tea Samovar', hp: 4, moves: ['hop', 'throw', 'charge'], speed: 1.1, tier: 2, w: 22, h: 26, taunt: 'Fokurdayınca dört kez sıçrar, inerken altından kaç. Sıcak çay savurunca yön değiştir, üstüne yürüyünce üstünden atla. Buharı kesilince üstüne bas!', tauntEn: 'When it bubbles it hops four times, so slip out from under it. Change direction when it flings hot tea and jump over it when it charges. Stomp it when its steam runs out!' },
  artvin: { name: 'Yayla Boğası', nameEn: 'The Kafkasör Bull', hp: 4, moves: ['charge', 'hop', 'charge'], speed: 1.2, tier: 3, w: 26, h: 24, taunt: 'Toynağını yere vurunca toslayacak: üstünden atla, duvardan dönünce bir daha atla. Sıçrarsa altından kaç, inişindeki dalgayı atla. Boynuzu taşa saplanınca üstüne bas!', tauntEn: 'When it paws the ground, jump over its charge, then again as it comes back off the wall. If it leaps, get out from under it. Stomp it when its horns stick in the rock!' },
  kars: { name: 'Kars Kazı', nameEn: 'The Kars Goose', hp: 3, moves: ['charge', 'dive', 'hop'], speed: 1.15, tier: 3, w: 22, h: 24, taunt: 'Kanat çırpınca toslar, duvardan sekip yine gelir: ikisinde de üstünden atla. Sonra iki kez dalar ve sıçrar, inişinden kaç. Tüyleri kabarınca üstüne bas!', tauntEn: 'It flaps, charges and bounces back off the wall: jump over it both times. Then it dives twice and hops, so avoid its landings. Stomp it when its feathers puff up!' },
  bitlis: { name: 'Nemrut Lav Taşı', nameEn: 'The Nemrut Lava Rock', hp: 4, moves: ['burrow', 'throw', 'hop'], speed: 1.2, tier: 3, w: 22, h: 22, taunt: 'İlk kabartı sahtedir, başka yerden çıkıp taş savurur, sonra sıçrar. İkişer savurunca alçak olanın üstünden atla. Soğuyup kararınca üstüne bas!', tauntEn: 'The first mound is a fake: it bursts out elsewhere, flings stones, then hops. When it throws in pairs, jump over the low one. Stomp it when it cools and turns dark!' },
  giresun: { name: 'Ada Karabatağı', nameEn: 'The Island Cormorant', hp: 4, moves: ['dive', 'hop', 'dive'], speed: 1.1, tier: 2, w: 24, h: 22, taunt: 'Kayalıktan havalanıp dalar: gölgesinden çekil, yayılan dalgayı atla. Sahilde dört kez sıçrar: inerken altından kaç. Kanatları ıslanıp soluklanınca üstüne bas!', tauntEn: 'It takes off from the rocks and dives: leave its shadow and jump the wave. It hops four times along the shore: slip out from under it. Stomp it when its wings get soaked and it stops for breath!' },
  tokat: { name: 'Yazma Kalıbı', nameEn: 'The Print Block', hp: 3, moves: ['hop', 'charge', 'throw'], speed: 1.15, tier: 3, w: 24, h: 24, taunt: 'Sıçrayınca altından kaç, inişindeki dalgayı atla. Toslayınca ve duvardan dönünce üstünden atla; yüksek boyanın altından koş, alçağı atla. Boyası kuruyunca üstüne bas!', tauntEn: 'Get out from under its hop and jump the landing wave. Jump over it as it charges and as it comes back; run under high dye, jump the low. Stomp it when its dye dries!' },
  denizli: { name: 'Denizli Horozu', nameEn: 'The Denizli Rooster', hp: 3, moves: ['charge', 'hop', 'dive'], speed: 1.15, tier: 3, w: 24, h: 28, taunt: 'Uzun uzun ötüp toslar, kanat çırpıp sıçrar, havadan dalar; duvardan sekip yine gelir. Sesi kısılıp soluklanınca üstüne bas!', tauntEn: 'It crows long and loud and charges, flaps and hops, then dives from the air; it bounces off the wall and comes again. Stomp it when its voice gives out and it stops for breath!' },
  zonguldak: { name: 'Kömür Devi', nameEn: 'The Coal Giant', hp: 5, moves: ['burrow', 'charge', 'throw', 'hop'], speed: 1.15, tier: 3, w: 26, h: 28, taunt: 'Kömür damarından çıkıp iki yana parça savurur, vagon gibi toslar, kömür atar, gittiğin yere sıçrar. Duvardan sekip yine gelir. Tozu çöküp soluklanınca tepesine bas!', tauntEn: 'It bursts from the coal seam, charges like a mine cart and bounces back off the wall: jump over it. When it hurls coal, change direction. Stomp its top when it stops for breath!' },
  balikesir: { name: 'Manyas Pelikanı', nameEn: 'The Manyas Pelican', hp: 5, moves: ['dive', 'throw', 'hop', 'dive'], speed: 1.15, tier: 3, w: 26, h: 26, taunt: 'Kuşcenneti’nin pelikanı: gölgesinden çekil, iki dalışında da dalgayı atla. Balık savurunca yön değiştir, sıçrayınca inişinden kaç. Kanatları ıslanınca sırtına bas!', tauntEn: 'The pelican of Kuşcenneti: leave its shadow and jump the wave after both dives. Change direction when it flings fish and avoid its landing when it hops. Stomp its back when its wings get soaked!' },
  adiyaman: { name: 'Nemrut’un Taş Kartalı', nameEn: 'The Stone Eagle of Nemrut', hp: 4, moves: ['dive', 'hop', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Tümülüsün taş kartalı önce havalanır, gideceğin yere dalar ve inince şok dalgası yollar: üstünden atla. Sonra sıçrar, en sonda kanatlarını açıp toslar. Taş yorulunca başına bas!', tauntEn: 'The stone eagle dives at where you are heading and lands with a shockwave: jump over it. Then it hops, so keep clear; last, it spreads its wings and charges. Stomp its head when the stone tires!' },
  kastamonu: { name: 'Taşköprü Sarımsağı', nameEn: 'The Taşköprü Garlic', hp: 5, moves: ['burrow', 'throw', 'charge'], speed: 1.1, tier: 3, w: 24, h: 26, taunt: 'Dev sarımsak: toprağa dalınca titreyen yerden kaç, diş atınca yön değiştir. Yuvarlanınca üstünden atla, duvardan sekip yine gelir. Kokusu bitince tepesine bas!', tauntEn: 'The giant garlic: run from the trembling ground when it digs in, change direction when it throws cloves. Jump over it as it rolls in and bounces back. Stomp its top when its smell runs out!' },
  bingol: { name: 'Bal Hırsızı Ayı', nameEn: 'The Honey-Thief Bear', hp: 3, moves: ['throw', 'hop', 'charge'], speed: 1.15, tier: 3, w: 24, h: 24, taunt: 'Kovan soyan boz ayı: petek fırlatınca yön değiştir, sıçrayınca inişindeki dalgayı atla. Toslayınca üstünden atla, duvardan sekip yine gelir. Bala doyunca sırtına bas!', tauntEn: 'The hive-robbing brown bear: change direction when it hurls honeycomb, jump the wave where it lands. Jump over its charge, as it bounces back off the wall. Stomp its back when it has eaten its fill!' },
  afyon: { name: 'Köpük Kraliçesi', nameEn: 'The Queen of Suds', hp: 4, moves: ['charge', 'throw', 'hop', 'charge'], speed: 1.2, tier: 3, w: 24, h: 30, taunt: 'Köpük Kraliçesi: kayıp toslayınca üstünden atla, duvardan sekip yine gelir. Köpük savurunca yön değiştir, sıçrayınca dalgayı atla. Nefesi kesilince tepesine bas!', tauntEn: 'The Queen of Suds: jump over her as she slides in and bounces back. Change direction when she flings suds and jump the wave when she hops. Stomp her top when she runs out of breath!' },
  elazig: { name: 'Buz Devi', nameEn: 'The Ice Giant', hp: 4, moves: ['burrow', 'charge', 'throw', 'hop'], speed: 1.2, tier: 3, w: 26, h: 30, taunt: 'Buzluk’un devi: ilk kabartı sahtedir, çıkınca savurduğu buzdan kaç. Toslayınca üstünden atla, sarkıt fırlatınca yön değiştir, inişinde dalgayı atla. Eriyince tepesine bas!', tauntEn: 'The giant of Buzluk: the first mound is a fake; dodge the ice when it bursts out. Jump over its charge and landing waves, change direction when it hurls icicles. Stomp its top when it melts!' },
  aydin: { name: 'Yılan Saçlı Maske', nameEn: 'The Serpent Mask', hp: 5, moves: ['dive', 'throw', 'hop'], speed: 1.2, tier: 3, w: 26, h: 30, taunt: 'Yılan saçları titreyince iki kez dalar, her inişindeki dalganın üstünden atla. Yılan başı fırlatınca yön değiştir. Taşlaşınca tepesine bas!', tauntEn: 'When her snake hair trembles she dives twice: jump the wave each time she lands. Change direction when she flings snake heads. Stomp her top when she turns to stone!' },
  mersin: { name: 'Kızkalesi Yılanı', nameEn: 'The Kızkalesi Snake', hp: 4, moves: ['burrow', 'throw', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Kızkalesi’nin yılanı üzüm sepetinden süzülür: kumdan çıkıp iki yana kum savurur, üzüm tanelerini gideceğin yere atar, sonra kayarak toslar; her seferinde daha çabuk gelir. Kıvrılıp soluklanınca başına bas!', tauntEn: 'The snake of Kızkalesi bursts from the sand, throws grapes where you are heading, then slithers into a charge, sooner each time. Stomp its head when it coils up for breath!' },
  karabuk: { name: 'Dev Çekiç', nameEn: 'The Giant Hammer', hp: 3, moves: ['hop', 'crush', 'throw'], speed: 1.15, tier: 3, w: 24, h: 24, taunt: 'Dört kez sıçrarken altından kaç, inişindeki dalgayı atla. Yere çökünce çatlakların arasında dur; yüksek kıvılcımın altından koş, alçağı atla. Soğuyunca üstüne bas!', tauntEn: 'Get out from under its four hops and jump the landing wave. When it slams down, stand between the cracks; run under high sparks, jump the low ones. Stomp it when it cools!' },
  agri: { name: 'Ağrı Kartopu', nameEn: 'The Ağrı Snowball', hp: 5, moves: ['dive', 'charge', 'hop'], speed: 1.25, tier: 3, w: 24, h: 24, taunt: 'Yamaçtan havalanıp dalar, yuvarlanarak toslar, sonra sıçrar. Erimeye başlayıp soluklanınca üstüne bas!', tauntEn: 'It leaps off the slope and dives, rolls into a charge, then hops. Stomp it when it starts to melt and stops for breath!' },
  bayburt: { name: 'Tek Gözlü Dev', nameEn: 'The One-Eyed Giant', hp: 5, moves: ['charge', 'hop', 'throw', 'dive', 'burrow'], speed: 1.2, tier: 3, w: 26, h: 28, taunt: 'Dede Korkut’un devi her canında başka oyun oynar ve hiçbirini bir kez yapmaz: seker, döner, yeniden dalar. Gözü dönünce üstüne bas!', tauntEn: 'Dede Korkut’s giant changes its game with every heart and never does a thing just once: it bounces back, turns, dives again. Stomp it when its eye spins!' },
  kutahya: { name: 'Lale Desenli Vazo', nameEn: 'The Tulip Vase', hp: 4, moves: ['throw', 'charge', 'hop'], speed: 1.1, tier: 2, w: 24, h: 28, taunt: 'Dev çini vazo: titreyip kırık atınca adımını değiştir, yan yatıp yuvarlanınca üstünden atla. Dört kez sıçrarken altından çekil. Sersemleyince ağzına bas!', tauntEn: 'The giant tiled vase: change your step when it shakes and throws shards, jump over it when it rolls. Slip out from under it as it hops four times. Stomp its rim when it gets dizzy!' },
  samsun: { name: 'Delta Mandası', nameEn: 'The Delta Buffalo', hp: 4, moves: ['burrow', 'charge', 'throw'], speed: 1.15, tier: 3, w: 28, h: 24, taunt: 'Deltanın mandası: ilk kabartı sahtedir, titreyen çamurdan kaç. Toslayınca üstünden atla, duvardan döner; yüksek çamurun altından koş, alçağı atla. Soluk soluğa kalınca sırtına bas!', tauntEn: 'The delta buffalo: the first bulge is a fake, so run from the trembling mud. Jump over its charge both ways; run under high mud balls, jump low ones. Stomp its back when it pants!' },
  isparta: { name: 'Gül Kazanı', nameEn: 'The Rose Still', hp: 4, moves: ['hop', 'throw', 'charge'], speed: 1.05, tier: 2, w: 24, h: 26, taunt: 'Gül yağı kazanı: dört kez sıçrarken altından kaç, yaprak savurunca yön değiştir. Yan yatıp yuvarlanınca üstünden atla. Buharı bitince kapağına bas!', tauntEn: 'The rose oil still: slip out from under its four hops, change direction when it flings petals. Jump over it when it tips over and rolls. Stomp its lid when its steam runs out!' },
  kahramanmaras: { name: 'Dövme Dondurma', nameEn: 'The Pounded Ice Cream', hp: 4, moves: ['charge', 'pull', 'hop'], speed: 1.05, tier: 2, w: 22, h: 28, taunt: 'Kaçak dondurma: kayınca üstünden atla, seni çekince ters yöne koş, çekiş bitince dibinden uzak dur. Dört kez zıplarken altından kaç. Eriyince tepesine bas!', tauntEn: 'The runaway ice cream: jump over its slide; when it pulls you in, run the other way, then keep clear. Slip out from under it as it hops four times. Stomp its top when it melts!' },
  manisa: { name: 'Lidya Sikkesi', nameEn: 'The Lydian Coin', hp: 4, moves: ['charge', 'throw', 'decoy'], speed: 1.05, tier: 2, w: 24, h: 24, taunt: 'Dünyanın ilk sikkelerinden biri: yuvarlanınca üstünden atla, küçük sikke fırlatınca yön değiştir. Üçe ayrılınca işaretli yerlerden çekil. İnince yalnız gölgesi olana bas!', tauntEn: 'One of the world’s first coins: jump over it when it rolls, change direction when it flings coins. When it splits into three, leave the marked spots. After landing, stomp only the one with a shadow!' },
  bolu: { name: 'Gümüş Yeleli At', nameEn: 'The Silver-Maned Steed', hp: 4, moves: ['charge', 'hop', 'dive'], speed: 1.2, tier: 3, w: 28, h: 26, taunt: 'Köroğlu’nun atı: kişneyip toslayınca üstünden atla, duvardan sekip yine gelir. Sıçrayınca dalgayı atla, iki dalışında da gölgesinden çekil. Başını eğince sırtına bas!', tauntEn: 'Köroğlu’s steed: when it neighs, jump over its charge, then again off the wall. Jump the wave when it leaps and leave its shadow on both dives. Stomp its back when it lowers its head!' },
  erzincan: { name: 'Tulum Peyniri', nameEn: 'The Tulum Cheese', hp: 3, moves: ['hop', 'throw', 'charge'], speed: 1.05, tier: 3, w: 26, h: 24, taunt: 'Şişen tulum: sıçrayınca dalgayı atla, yüksek peynirin altından koş, alçağı atla. Yuvarlanınca üstünden atla, duvardan sekip yine gelir. Söner gibi büzülünce tepesine bas!', tauntEn: 'The puffed-up tulum: jump the wave when it leaps, run under high cheese and jump the low. Jump over it when it rolls, as it bounces back off the wall. Stomp its top when it sags!' },
  tekirdag: { name: 'Tekirdağ Köftesi', nameEn: 'The Tekirdağ Köfte', hp: 4, moves: ['charge', 'throw', 'hop'], speed: 1.05, tier: 2, w: 24, h: 18, taunt: 'Dev köfte: cızırdayıp yuvarlanınca üstünden atla, biber savurunca yön değiştir. Dört kez sekerken inişinden kaç. Buharı kesilince üstüne bas!', tauntEn: 'The giant köfte: jump over it when it sizzles and rolls, change direction when it flings peppers. Avoid its landings as it bounces four times. Stomp it when its steam stops!' },
  gumushane: { name: 'Maden Vagonu', nameEn: 'The Mine Cart', hp: 3, moves: ['charge', 'throw', 'quake'], speed: 1.0, tier: 3, w: 28, h: 22, taunt: 'Maden vagonu: toslayınca ve duvardan dönünce üstünden atla. Yüksek cevherin altından koş, alçağı atla; zemin çökünce sahanlığa çık ya da çatlakların arasında dur. Tekerleği durunca üstüne bas!', tauntEn: 'The mine cart: jump over it as it charges and returns. Run under high ore, jump low ore; when the ground caves in, climb the ledge or stand between cracks. Stomp it when its wheels stop!' },
  tunceli: { name: 'Munzur Dağ Keçisi', nameEn: 'The Munzur Wild Goat', hp: 5, moves: ['hop', 'charge', 'dive'], speed: 1.2, tier: 3, w: 26, h: 26, taunt: 'Munzur’un yaban keçisi: sıçrayınca dalgayı atla, toslayınca üstünden atla, duvardan sekip yine gelir. Havalanınca iki dalışında da gölgesinden çekil. Başını eğince sırtına bas!', tauntEn: 'The wild goat of Munzur: jump the wave when it leaps, and jump over its charge both ways. Leave its shadow on both dives. Stomp its back when it lowers its head!' },
  burdur: { name: 'Sagalassos Taş Aslanı', nameEn: 'The Sagalassos Lion', hp: 3, moves: ['charge', 'hop'], speed: 0.9, tier: 1, w: 26, h: 24, taunt: 'Antik kentin taş aslanı yerinden kalkmış: kükreyip ağır ağır toslar. Sonra sıçrar, indiği yeri sarsar. Duvara çarpınca ya da yorulup yere çökünce yelesine bas!', tauntEn: 'The stone lion roars and charges slowly, then leaps and shakes the ground: jump the wave. Stomp its mane when it hits the wall or slumps to catch its breath!' },
  aksaray: { name: 'Kervan Devesi', nameEn: 'The Caravan Camel', hp: 4, moves: ['charge', 'throw', 'summon'], speed: 1.05, tier: 2, w: 28, h: 26, taunt: 'Kervandan kopan deve: toslayınca üstünden atla, tuz kesesi savurunca yön değiştir. Yürüyen yavrusuna bas, deveye fırlasın. Çöküp soluklanınca hörgücüne bas!', tauntEn: 'The runaway caravan camel: jump over its charge, change direction when it flings salt sacks. Stomp a marching calf to launch it at the camel. Stomp its hump when it kneels to catch its breath!' },
  hakkari: { name: 'Ters Lale', nameEn: 'The Upside-Down Tulip', hp: 3, moves: ['dive', 'throw', 'hop'], speed: 1.1, tier: 3, w: 24, h: 28, taunt: 'Dev ters lale: gölgesinden çekil, iki dalışında da dalgayı atla. Gözyaşı savurunca yön değiştir, sıçrayınca inişinden kaç. Boynunu bükünce taç yapraklarına bas!', tauntEn: 'The giant upside-down tulip: leave its shadow and jump the wave after both dives. Change direction when it flings teardrops and avoid its landings when it leaps. Stomp its petals when it bows its head!' },
  sakarya: { name: 'Çark Deresi Su Çarkı', nameEn: 'The Çark Water Wheel', hp: 4, moves: ['charge', 'throw', 'sweep'], speed: 1.05, tier: 2, w: 26, h: 26, taunt: 'Dev su çarkı: yuvarlanınca üstünden atla, su savurunca yön değiştir. Yere vurunca iki dalganın da üstünden atla. Dönmez olunca göbeğine bas!', tauntEn: 'The giant water wheel: jump over it when it rolls, change direction when it flings water. When it slams the ground, jump both waves. Stomp its hub when it stops turning!' },
  usak: { name: 'Kanatlı Denizatı', nameEn: 'The Winged Seahorse', hp: 4, moves: ['dive', 'throw', 'charge'], speed: 1.05, tier: 2, w: 22, h: 26, taunt: 'Karun’un altın broşu: dalarken seni izler, inişindeki dalgayı atla. İnci savurunca yön değiştir, kanatlarını açıp toslayınca üstünden atla. Kanatları düşünce başına bas!', tauntEn: 'The golden brooch of Karun: it tracks you as it dives, so jump the landing wave. Change direction when it flings pearls; jump over its open-winged charge. Stomp its head when its wings droop!' },
  nigde: { name: 'Demirkazık Yaban Keçisi', nameEn: 'The Demirkazık Wild Goat', hp: 5, moves: ['charge', 'hop', 'throw'], speed: 1.1, tier: 3, w: 26, h: 26, taunt: 'Dev yaban keçisi: toslayınca üstünden atla, duvardan dönünce bir daha atla. Sıçrayınca inişindeki dalgayı atla, taş yuvarlayınca yön değiştir. Dili dışarıda soluklanınca sırtına bas!', tauntEn: 'The giant wild goat: jump over its charge, and again when it turns back. Jump its landing wave; change direction when it rolls stones. Stomp its back when it pants with its tongue out!' },
  siirt: { name: 'Büryan Kuyusu', nameEn: 'The Büryan Pit', hp: 5, moves: ['burrow', 'throw', 'hop'], speed: 1.1, tier: 3, w: 22, h: 26, taunt: 'Büryan fırını: ilk tüten yer sahtedir, titreyen topraktan kaç. Yüksek közün altından koş, alçağın üstünden atla; sıçrayınca dalgayı atla. Közü sönünce kapağına bas!', tauntEn: 'The büryan oven: the first smoke is a fake, so run from the trembling ground. Run under high embers, jump low ones and the landing waves. Stomp its lid when its embers die down!' },
  kirklareli: { name: 'Dupnisa Sarkıtı', nameEn: 'The Dupnisa Stalactite', hp: 3, moves: ['dive', 'rain', 'hop'], speed: 0.9, tier: 1, w: 24, h: 28, taunt: 'Dupnisa’nın dev sarkıtı: tepeden inerken gölgesinden çekil, damla taş yağdırınca parlayan halkaların arasına geç. Sonra üç kez sıçrar. Yere saplanınca ya da yorulunca başına bas!', tauntEn: 'Dupnisa’s giant stalactite: step out of its shadow as it drops, and stand between the glowing rings when dripstones rain. Then it hops three times. Stomp its head when it sticks in the floor or tires!' },
  yozgat: { name: 'Kerkenes Grifonu', nameEn: 'The Kerkenes Griffin', hp: 4, moves: ['dive', 'charge', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Kerkenes’in grifonu: dalarken seni izler, inişindeki dalganın üstünden atla. Pençelerini indirip toslayınca üstünden atla, taş atınca yön değiştir. Kanatları düşünce sırtına bas!', tauntEn: 'The griffin of Kerkenes: it tracks you as it dives, so jump the landing wave. Jump over it when it charges claws down; change direction when it throws stones. Stomp its back when its wings droop!' },
  karaman: { name: 'Divle Obruğu', nameEn: 'The Divle Sinkhole', hp: 4, moves: ['burrow', 'hop', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Divle obruğu: yerin altına dalınca kabaran topraktan kaç, dört kez sıçrarken inişinden uzak dur. Kaya atınca adımını değiştir. Ağzı kapanınca tepesine bas!', tauntEn: 'The sinkhole of Divle: run from the bulging earth when it dives, and avoid its landings as it hops four times. Change your step when it throws rocks. Stomp its top when its mouth closes!' },
  batman: { name: 'Raman Tulumbası', nameEn: 'The Raman Pumpjack', hp: 5, moves: ['hop', 'sweep', 'throw'], speed: 1.1, tier: 3, w: 28, h: 24, taunt: 'Petrol tulumbası: sıçrayınca dalganın, kafasını vurunca üç dalganın üstünden atla. Yüksek petrol damlasının altından koş, alçağın üstünden atla. Kafası öne düşünce üstüne bas!', tauntEn: 'The oil pumpjack: jump the wave when it leaps, and three waves when it slams its head. Run under high oil drops and jump the low ones. Stomp it when its head droops!' },
  bilecik: { name: 'Söğüt Çınarı', nameEn: 'The Söğüt Plane Tree', hp: 3, moves: ['hop', 'rain', 'throw'], speed: 0.9, tier: 1, w: 26, h: 30, taunt: 'Yaşlı çınar: üç kez sıçrar, indiği yerden kaç. Ayva yağdırınca parlayan halkaların arasına geç, fırlatınca gölgeden çekil. Yaprakları sarkınca tepesine bas!', tauntEn: 'The old plane tree: it hops three times, so avoid its landings. Stand between the glowing rings when quinces rain, and leave the shadows when it throws them. Stomp its crown when its leaves droop!' },
  cankiri: { name: 'Tuz Golemi', nameEn: 'The Salt Golem', hp: 4, moves: ['charge', 'hop', 'throw', 'rain'], speed: 1.05, tier: 2, w: 26, h: 28, taunt: 'Tuz golemi: toslayınca üstünden atla, dört kez sıçrarken inişinden kaç. Kristal fırlatınca adımını değiştir, tuz yağdırınca parlayan halkaların arasına geç. Çatlayınca tepesine bas!', tauntEn: 'The salt golem: jump over its charge and avoid its landings as it hops four times. Change your step when it throws crystals; stand between the rings when salt rains. Stomp its top when it cracks!' },
  igdir: { name: 'Ağrı Fırtınası', nameEn: 'The Ağrı Storm', hp: 5, moves: ['dive', 'throw', 'rain'], speed: 1.0, tier: 3, w: 26, h: 24, taunt: 'Ağrı’nın kar bulutu: gölgesinden çekil, iki dalışında da dalgayı atla. Yüksek kristalin altından koş, alçağı atla; dolu yağınca parlayan yerden çekil. Bulutu seyrelince üstüne bas!', tauntEn: 'Ağrı’s snow cloud: leave its shadow and jump the wave after both dives. Run under high crystals, jump low ones; when it hails, step off the glowing marks. Stomp it when the cloud thins out!' },
  osmaniye: { name: 'Karatepe Aslanı', nameEn: 'The Karatepe Lion', hp: 4, moves: ['charge', 'hop', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Bazalt aslan: kükreyince toslar, üstünden atla; dört kez sıçrarken inişinden kaç. Taş atınca gideceğin yere nişan alır, yön değiştir. Yelesi düşünce sırtına bas!', tauntEn: 'The basalt lion: it roars, then charges, so jump over it; avoid its landings as it hops four times. Its stones aim where you’re heading, so change direction. Stomp its back when its mane droops!' },
  duzce: { name: 'Efteni Turnası', nameEn: 'The Efteni Crane', hp: 3, moves: ['dive', 'hop', 'dive'], speed: 0.9, tier: 1, w: 24, h: 28, taunt: 'Efteni’nin boz turnası: havalanınca gölgesinden çekil, sonra üç kez sıçrar ve yeniden dalar. Gagası çamura saplanınca ya da yorulunca sırtına bas!', tauntEn: 'The grey crane of Efteni: step out of its shadow when it takes off; then it hops three times and dives again. Stomp its back when its beak sticks in the mud or it tires!' },
  kirsehir: { name: 'Bozkır Hortumu', nameEn: 'The Steppe Whirlwind', hp: 4, moves: ['charge', 'dive', 'throw'], speed: 1.05, tier: 2, w: 24, h: 28, taunt: 'Toz hortumu: eğilip toslayınca üstünden atla; dalarken seni izler, inişindeki dalgayı atla. Toz topu atınca adımını değiştir. Tozu çökünce tepesine bas!', tauntEn: 'The dust devil: jump over it when it leans and charges; it tracks you as it dives, so jump the landing wave. Change your step when it throws dust. Stomp its top when its dust settles!' },
  mus: { name: 'Ova Kartalı', nameEn: 'The Plains Eagle', hp: 5, moves: ['dive', 'throw', 'charge'], speed: 1.1, tier: 3, w: 26, h: 24, taunt: 'Ova Kartalı: gölgesinden kaç, iki dalışında da dalganın üstünden atla. Yüksek tüyün altından koş, alçağın ve toslayan kartalın üstünden atla. Kanatlarını serince üstüne bas!', tauntEn: 'The Plains Eagle: run from its shadow and jump the wave after both dives. Run under high feathers, jump low ones and its charge. Stomp it when it spreads its wings on the ground!' },
  kilis: { name: 'Ravanda Mancınığı', nameEn: 'The Ravanda Catapult', hp: 4, moves: ['charge', 'hop', 'volley'], speed: 1.05, tier: 2, w: 28, h: 26, taunt: 'Dev mancınık: gıcırdayıp toslayınca üstünden atla, dört kez sıçrarken inişinden kaç. Gülle fırlatınca parlayan halkaların arasında dur. Kolu düşünce tepesine bas!', tauntEn: 'The giant catapult: jump over it when it creaks and charges, and avoid its landings as it hops four times. When it hurls stones, stand between the glowing rings. Stomp its top when its arm drops!' },
  yalova: { name: 'Termal Kurnası', nameEn: 'The Termal Basin', hp: 3, moves: ['hop', 'throw', 'sweep'], speed: 0.9, tier: 1, w: 26, h: 26, taunt: 'Dev mermer kurna: üç kez sıçrar, indiği yerden kaç; sıcak su fırlatınca gölgeden çekil. Yere çökünce dalganın üstünden atla. Buharı tükenince kenarına bas!', tauntEn: 'The giant marble basin: avoid its landings as it hops three times; leave the shadows when it throws hot water. When it slams down, jump the wave. Stomp its rim when its steam runs out!' },
  bartin: { name: 'Bartın Mavnası', nameEn: 'The Bartın Barge', hp: 3, moves: ['charge', 'sweep', 'throw'], speed: 0.85, tier: 1, w: 30, h: 22, taunt: 'Irmağın yaşlı mavnası: düdüğü ötünce toslar, küreğini vurunca iki yana giden dalgaların üstünden atla. Takoz fırlatınca gölgeden çekil. Bacası tütmeyi kesince güvertesine bas!', tauntEn: 'The river’s old barge: it whistles, then rams; when it slams its oar, jump the waves on both sides. Leave the shadows when it throws timber. Stomp its deck when its funnel stops smoking!' },
  kirikkale: { name: 'Dökümhane Potası', nameEn: 'The Foundry Crucible', hp: 4, moves: ['hop', 'throw', 'charge'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Eriyik potası: dört kez sıçrar, altından kaç; kıvılcım saçınca adımını değiştir. Toslaması her seferinde hızlanır, üstünden atla. Ateşi sönünce kapağına bas!', tauntEn: 'The foundry crucible: it hops four times, so get out from under it; change your step when it spits sparks. Its charge comes sooner each time: jump over it. Stomp its lid when its fire dies!' },
  sirnak: { name: 'Cudi Gemisi', nameEn: 'The Ark of Cudi', hp: 5, moves: ['hop', 'rain', 'sweep'], speed: 1.05, tier: 3, w: 30, h: 24, taunt: 'Dev ahşap gemi: sıçrayınca ya da teknesini yere vurunca dalganın üstünden atla. Kalas yağdırınca parlayan yerden çekil. Yan yatınca güvertesine bas!', tauntEn: 'The giant wooden ark: jump the wave when it hops or slams its hull down. When it rains planks, step away from the glowing marks. Stomp its deck when it tips over!' },
  atina: { name: 'Akropolis Baykuşu', nameEn: 'The Owl of the Acropolis', hp: 4, moves: ['hop', 'dive', 'rain'], speed: 1.0, tier: 2, w: 24, h: 22, taunt: 'Dev baykuş: sıçrayınca çekil; dalarken yön değiştir, inince dalganın üstünden atla. Zeytin yağdırınca parlayan yerden çekil. Tüyleri kabarınca üstüne bas!', tauntEn: 'The giant owl: keep clear when it hops; when it dives, change direction, then jump the wave as it lands. When it rains olives, step away from the glowing marks. Stomp it when its feathers puff up!' },
  roma: { name: 'Kolezyum Aslanı', nameEn: 'The Lion of the Colosseum', hp: 4, moves: ['charge', 'hop', 'sweep'], speed: 0.85, tier: 3, w: 30, h: 24, taunt: 'Kolezyum’un taş aslanı: toslayınca üstünden atla, duvardan geri döner. Sıçrayınca ya da kuma vurunca dalganın üstünden atla. Yelesi savrulunca sırtına bas!', tauntEn: 'The Colosseum’s stone lion: jump over its charge, as it turns back off the wall. When it hops or slams the sand, jump the wave. Stomp its back when its mane flops!' },
  paris: { name: 'Notre-Dame Gargoyle’ü', nameEn: 'The Notre-Dame Gargoyle', hp: 4, moves: ['dive', 'throw', 'rain'], speed: 1.0, tier: 2, w: 26, h: 24, taunt: 'Taş gargoyle: dalınca yön değiştir, yüksek taşın altından koş, alçağın üstünden atla. Su dökünce parlayan yerden çekil. Kanatları düşünce üstüne bas!', tauntEn: 'The stone gargoyle: change direction when it dives, run under high stones and jump the low ones. When it pours water, step away from the glowing marks. Stomp it when its wings droop!' },
  amsterdam: { name: 'Kanal Balıkçılı', nameEn: 'The Canal Heron', hp: 4, moves: ['charge', 'dive', 'volley'], speed: 1.0, tier: 2, w: 24, h: 26, taunt: 'Dev gri balıkçıl: koşunca üstünden atla. Dalınca yön değiştir, ringa fırlatınca halkaların arasında dur. Boynu bükülünce sırtına bas!', tauntEn: 'The giant grey heron: jump over it as it runs. Change direction when it dives and stand between the rings when it flings herrings. Stomp its back when its neck droops!' },
  prag: { name: 'Prague Golemi', nameEn: 'The Golem of Prague', hp: 4, moves: ['hop', 'burrow', 'sweep'], speed: 0.85, tier: 3, w: 30, h: 30, taunt: 'Kil dev: sıçrayınca ya da yere vurunca dalganın üstünden atla. Taşların altına dalınca ilk kabartı sahtedir, ikincisinden uzak dur. Alnındaki harf sönünce omzuna bas!', tauntEn: 'The clay giant: jump the wave when it hops or pounds the ground. When it dives, the first mound is a fake; keep clear of the second. Stomp its shoulder when its letter fades!' },
  viyana: { name: 'Çift Başlı Kartal', nameEn: 'The Double-Headed Eagle', hp: 5, moves: ['dive', 'rain', 'sweep'], speed: 0.9, tier: 3, w: 30, h: 26, taunt: 'İki başlı altın kartal: dalınca yön değiştir, nota yağdırınca parlayan yerden çekil. Kanadıyla yere vurunca dalganın üstünden atla. İki başı eğilince sırtına bas!', tauntEn: 'The two-headed golden eagle: change direction when it dives, and leave the glowing marks when it rains notes. When its wing beats the ground, jump the wave. Stomp its back when both heads bow!' },
  barselona: { name: 'Mozaik Ejder', nameEn: 'The Mosaic Dragon', hp: 4, moves: ['charge', 'volley', 'hop'], speed: 1.0, tier: 2, w: 28, h: 22, taunt: 'Çini pullu ejder: toslayınca üstünden atla, çini fırlatınca halkaların arasında dur. Sıçrayınca inişinden uzak dur. Pulları sönünce sırtına bas!', tauntEn: 'The tile-scaled dragon: jump over its charge, stand between the rings when it spits tiles. When it hops, keep clear of its landing. Stomp its back when its scales dim!' },
  lizbon: { name: 'Belém Gergedanı', nameEn: 'The Rhino of Belém', hp: 4, moves: ['charge', 'throw', 'sweep'], speed: 1.0, tier: 2, w: 30, h: 24, taunt: 'Taş gergedan: toslayınca üstünden atla, çininin yükseğinde altından koş, alçağında üstünden atla. Ayağını vurunca dalganın üstünden atla. Boynuzu yere değince sırtına bas!', tauntEn: 'The stone rhino: jump over its charge, run under high tiles and jump the low ones. When it stamps, jump the wave. Stomp its back when its horn touches the ground!' },
  londra: { name: 'Kule Kuzgunu', nameEn: 'The Raven of the Tower', hp: 5, moves: ['dive', 'volley', 'rain'], speed: 0.9, tier: 3, w: 26, h: 24, taunt: 'Kulenin yaşlı kuzgunu: üstüne dalınca yön değiştir, tüy atınca halkaların arasında dur. Yağmur yağdırınca parlayan yerden çekil. Tüyleri kabarınca sırtına bas!', tauntEn: 'The Tower’s old raven: change direction when it dives, stand between the rings when it flings feathers. When it brings down rain, step away from the glowing marks. Stomp its back when its feathers ruffle!' },
  berlin: { name: 'Renkli Ayı', nameEn: 'The Painted Bear', hp: 5, moves: ['charge', 'throw', 'sweep'], speed: 0.9, tier: 3, w: 30, h: 28, taunt: 'Berlin’in boyalı ayısı uyandı: önce toslar, sonra duvar parçası fırlatır, en son yere vurur ve iki yana dalga yollar, üstünden atla. Yorulup oturunca başına bas!', tauntEn: 'Berlin’s painted bear is awake: it charges, then hurls chunks of the Wall, then slams the ground and sends a wave both ways, so jump over it. Stomp it when it sits down tired!' },
  venedik: { name: 'Cam Ahtapot', nameEn: 'The Glass Octopus', hp: 4, moves: ['hop', 'volley', 'sweep'], speed: 1.0, tier: 2, w: 28, h: 24, taunt: 'Murano fırınından çıkan cam ahtapot sıçrar, üç renkli cam boncuk atar (işaretlerin arasında dur), sonra kollarıyla suya vurur, yerden dalga gelir. Camı sönünce tepesine bas!', tauntEn: 'The glass octopus from a Murano furnace hops, throws three coloured glass beads (stand between the marks), then slaps the water and a wave runs along the ground. Stomp its head when its glass goes dull!' },
  budapeste: { name: 'Dev Yayın Balığı', nameEn: 'The Giant Catfish', hp: 5, moves: ['burrow', 'volley', 'rain'], speed: 0.9, tier: 3, w: 32, h: 20, taunt: 'Termal havuzun dibindeki dev yayın balığı dalar ve ayağının dibinden çıkar, sıcak su fışkırtır, en son buharı yağmur gibi indirir: yerde parlayan yerden çekil. Bıyıkları düşünce sırtına bas!', tauntEn: 'The giant catfish at the bottom of the thermal pool dives and bursts up under your feet, sprays hot water, then brings the steam down like rain: step away from the glowing spots. Stomp its back when its whiskers droop!' },
  newyork: { name: 'Sarı Taksi', nameEn: 'The Yellow Cab', hp: 4, moves: ['charge', 'hop', 'throw'], speed: 1.05, tier: 2, w: 30, h: 22, taunt: 'Sarı taksi korna çalıp toslar, her seferinde daha çabuk gelir: yolundan çekil. Sekişleri ve bavulları gideceğin yere iner, yön değiştir. Motoru susup soluklanınca tavanına bas!', tauntEn: 'The yellow cab honks and charges, sooner each time: get out of its way. Its bounces and suitcases land where you are heading, so change direction. When its engine stalls, stomp its roof!' },
  meksiko: { name: 'Tüylü Yılan', nameEn: 'The Feathered Serpent', hp: 4, moves: ['charge', 'sweep', 'volley'], speed: 1.0, tier: 2, w: 30, h: 22, taunt: 'Taş yılan başı bir uçtan öbürüne toslar: üstünden atla. Kuyruğunu yere vurunca dalgayı atla, yeşim taşı fırlatınca halkaların arasında dur. Tüyleri sönüp soluklanınca başına bas!', tauntEn: 'The stone serpent charges from one end to the other: jump over it. When it slams its tail, jump the wave; when it spits jade, stand between the rings. When its feathers dim, stomp its head!' },
  havana: { name: 'Malecón Yengeci', nameEn: 'The Malecón Crab', hp: 3, moves: ['charge', 'hop'], speed: 0.9, tier: 1, w: 28, h: 20, taunt: 'Malecón’un dev yengeci kıskaçlarını şaklatıp yan yan toslar, yolundan çekil. Sıçrayınca ineceği yerden uzaklaş. Yorulup soluklanınca kabuğuna bas!', tauntEn: 'The giant crab of the Malecón snaps its claws and charges sideways, so get out of its way. When it leaps, move away from where it lands. When it tires, stomp its shell!' },
  rio: { name: 'Urca Saguisi', nameEn: 'The Urca Marmoset', hp: 4, moves: ['hop', 'throw', 'dive'], speed: 1.0, tier: 2, w: 22, h: 24, taunt: 'Minik sagui dört kez seker, gideceğin yere iner; muz kabuğunu da oraya atar: yön değiştir. Yukarı sıçrayınca gölgesinden çekil, dalganın üstünden atla. Soluklanıp kuyruğunu sarkıtınca üstüne bas!', tauntEn: 'The little marmoset bounces four times to where you are heading and throws banana peels there too: change direction. When it leaps high, leave its shadow and jump the wave. When its tail droops, stomp it!' },
  buenosaires: { name: 'Dev Hornero', nameEn: 'The Giant Ovenbird', hp: 5, moves: ['hop', 'dive', 'volley'], speed: 0.95, tier: 3, w: 26, h: 24, taunt: 'Dev hornero her inişinde şok dalgası yollar: üstünden atla. Üstüne dalınca yön değiştir, çamur fırlatınca halkaların arasında dur. Kanatları düşüp soluklanınca sırtına bas!', tauntEn: 'The giant hornero sends a shockwave with every landing: jump over it. When it dives at you, change direction; when it flings mud, stand between the rings. When its wings droop, stomp its back!' },
  cusco: { name: 'And Kondoru', nameEn: 'The Andean Condor', hp: 5, moves: ['dive', 'rain', 'sweep'], speed: 0.9, tier: 3, w: 30, h: 26, taunt: 'Dev kondor üstüne dalınca yön değiştir. Taş yağdırınca parlayan yerden çekil, kanadıyla yere vurunca rüzgâr dalgasının üstünden atla. Boynunu büküp soluklanınca sırtına bas!', tauntEn: 'When the giant condor dives at you, change direction. When it rains stones, leave the glowing marks; when it beats the ground with a wing, jump the gust. When it bows its neck, stomp its back!' },
  tokyo: { name: 'Dev Kızıl Fener', nameEn: 'The Giant Red Lantern', hp: 4, moves: ['hop', 'rain', 'sweep'], speed: 1.0, tier: 2, w: 26, h: 28, taunt: 'Dev kızıl fener gideceğin yere sıçrar, yolundan çekil. Havai fişek patlatınca parlayan yerden kaç, dibiyle yere vurunca dalganın üstünden atla. Alevi titreyip kâğıdı sönünce tepesine bas!', tauntEn: 'The giant red lantern hops to where you are heading, so move. When fireworks burst, leave the glowing spots; when it slams down, jump the wave. When its flame dims, stomp on its top!' },
  kyoto: { name: 'Tapınak Tilkisi', nameEn: 'The Shrine Fox', hp: 3, moves: ['charge', 'throw', 'hop'], speed: 0.9, tier: 1, w: 26, h: 24, taunt: 'Taş tilki kılığındaki yaramaz, kuyruğunu kabartıp koşunca yolundan çekil. Mavi ateşlerin düşeceği yerden uzak dur, gideceğin yere sıçrayınca yön değiştir. Kulakları düşüp soluklanınca sırtına bas!', tauntEn: 'When the fox in stone disguise fluffs its tail and charges, get out of its way. Avoid where its blue fires land, change direction when it leaps. When its ears droop, stomp its back!' },
  seul: { name: 'Taş Haechi', nameEn: 'The Stone Haechi', hp: 4, moves: ['charge', 'rain', 'hop'], speed: 1.0, tier: 2, w: 28, h: 24, taunt: 'Taş haechi boynuzunu indirip toslar, yolundan çekil. Kükreyince kiremit düşecek parlak yerlerden kaç, gideceğin yere sıçrayınca yön değiştir. Soluklanıp yelesi sarkınca üstüne bas!', tauntEn: 'The stone haechi lowers its horn and charges: get out of its way. When it roars, leave the glowing spots; when it leaps to where you are heading, change direction. When its mane droops, stomp it!' },
  pekin: { name: 'Ejder Uçurtma', nameEn: 'The Dragon Kite', hp: 5, moves: ['dive', 'rain', 'volley'], speed: 0.95, tier: 3, w: 30, h: 24, taunt: 'Dev ejder uçurtma üstüne dalınca yön değiştir. Kuyruğundan fişek yağdırınca parlayan yerden çekil, ağzından fener savurunca halkaların arasında dur. Bıyıkları sarkıp soluklanınca sırtına bas!', tauntEn: 'When the giant dragon kite dives at you, change direction. When its tail rains firecrackers, leave the glowing marks; when it flings lanterns, stand between the rings. When its whiskers droop, stomp its back!' },
  bangkok: { name: 'Yeşil Yakşa', nameEn: 'The Green Yaksha', hp: 4, moves: ['charge', 'volley', 'sweep'], speed: 1.0, tier: 2, w: 28, h: 30, taunt: 'Yeşil yüzlü dev yakşa toslar: üstünden atla. Porselen fırlatınca halkaların arasında dur, topuzunu yere vurunca dalgayı atla. Sivri tacı kayıp soluklanınca omzuna bas!', tauntEn: 'The green-faced yaksha charges: jump over it. Stand between the rings when porcelain flies, jump the wave when its club slams. When its crown slips, stomp its shoulder!' },
  semerkant: { name: 'Registan Kaplanı', nameEn: 'The Tiger of the Registan', hp: 5, moves: ['charge', 'rain', 'volley'], speed: 1.0, tier: 3, w: 30, h: 22, taunt: 'Çini kaplan toslayıp duvardan geri döner: üstünden atla. Kükreyince parlayan yerden çekil, sırtındaki güneşten kıvılcım savurunca halkaların arasında dur. Dilini çıkarıp soluklanınca sırtına bas!', tauntEn: 'The tiled tiger charges and turns back off the wall: jump over it. When it roars, leave the glowing marks; when sparks fly, stand between the rings. When its tongue lolls out, stomp its back!' },
  sanfrancisco: { name: 'Dev Tramvay Zili', nameEn: 'The Giant Cable Car Bell', hp: 5, moves: ['hop', 'sweep', 'volley'], speed: 1.0, tier: 3, w: 26, h: 28, taunt: 'Dev Tramvay Zili her inişinde ve sallanışında dalga yollar: üstünden atla, üç dalga art arda gelir. Jeton fırlatınca halkaların arasında dur. Tokmağı susup soluklanınca tepesine bas!', tauntEn: 'The Giant Cable Car Bell sends a wave with every landing and swing: jump them, three in a row. When it flings tokens, stand between the rings. When its clapper goes quiet, stomp on its top!' },
  jaipur: { name: 'Şahane Tavus', nameEn: 'The Royal Peacock', hp: 4, moves: ['hop', 'volley', 'throw'], speed: 1.0, tier: 2, w: 28, h: 26, taunt: 'Şahane Tavus gideceğin yere sıçrar, yolundan çekil; kuyruğunu açınca yerdeki halkaların arasında dur. Gagasıyla savurduğu tüyün düşeceği yerden uzak dur. Tüy savurup soluklanınca üstüne bas!', tauntEn: 'The Royal Peacock hops to where you are heading, so move; when its tail fans, stand between the rings. Avoid where its flicked feathers land. When it rests after a volley, stomp on it!' },
  hongkong: { name: 'Buhar Sepeti', nameEn: 'The Steam Basket', hp: 3, moves: ['hop', 'volley', 'sweep'], speed: 1.0, tier: 3, w: 28, h: 24, taunt: 'Dev Buhar Sepeti gideceğin yere sıçrar, yolundan çekil; kapağını kaldırınca çörekler düşerken işaretlerin arasında dur. Kabarıp yere çarpınca buhar dalgasının üstünden atla. Kapağı kapanıp soluklanınca üstüne bas!', tauntEn: 'The giant Steam Basket hops to where you are heading, so move; when its lid lifts, stand between the marks. When it slams down, jump the steam wave. When its lid shuts, stomp on it!' },
  chicago: { name: 'Ayna Fasulye', nameEn: 'The Mirror Bean', hp: 5, moves: ['hop', 'rain', 'sweep'], speed: 1.0, tier: 3, w: 30, h: 22, taunt: 'Ayna Fasulye gideceğin yere sıçrar, yolundan çekil. Parlayınca ışık sütunlarından uzaklaş, yuvarlanıp yere çarpınca dalganın üstünden atla. Parlaklığı sönüp soluklanınca tepesine bas!', tauntEn: 'The Mirror Bean hops to where you are heading, so move. When it flashes, leave the columns of light; when it slams down, jump the wave. When its shine fades, stomp on its top!' },
  reykjavik: { name: 'Strokkur Gayzeri', nameEn: 'The Strokkur Geyser', hp: 5, moves: ['burrow', 'rain', 'sweep'], speed: 1.2, tier: 3, w: 26, h: 26, taunt: 'Strokkur gayzeri: ilk kabartı sahtedir, çıktığı yerden ve parlayan sütunlardan uzak dur. Yere çökünce buhar dalgasının üstünden atla. Basıncı boşalınca tepesine bas!', tauntEn: 'The Strokkur geyser: the first mound is a fake; keep clear of its real exit and of glowing columns. When it sinks, jump the wave of steam. Stomp its top when its pressure is spent!' },
  neworleans: { name: 'Pirinç Suzafon', nameEn: 'The Brass Sousaphone', hp: 5, moves: ['hop', 'rain', 'sweep'], speed: 0.95, tier: 3, w: 30, h: 22, taunt: 'Dev suzafon gideceğin yere sıçrar, yolundan çekil. Borusunu doldurunca halkaların arasında dur, ayağını yere vurunca dalganın üstünden atla. Nefesi tükenince tepesine bas!', tauntEn: 'The giant sousaphone hops to where you are heading, so move. As it fills its bell, stand between the rings; when it stomps, jump over the wave. When it’s breathless, stomp on its top!' },
  singapur: { name: 'Merlion', nameEn: 'The Merlion', hp: 5, moves: ['burrow', 'rain', 'sweep'], speed: 0.9, tier: 3, w: 30, h: 28, taunt: 'Merlion dalınca ikinci işaretten uzak dur; çıkarken saldığı dalgayı da kuyruk dalgasını da atla. Su fışkırtınca parlayan yerden çekil. Ağzındaki su kesilince sırtına bas!', tauntEn: 'When the Merlion dives, avoid the second mark and jump the wave it sends out; jump the tail wave too. When it shoots water, leave the glowing marks. When its mouth stops spouting, stomp its back!' },
  edinburgh: { name: 'Saat Bir Topu', nameEn: 'The One O’Clock Gun', hp: 5, moves: ['throw', 'volley', 'sweep'], speed: 0.95, tier: 3, w: 28, h: 24, taunt: 'Saat Bir Topu: tek mermide işaretten çekil, üç güllede işaretlerin arasında dur. Lafetini yere vurunca dalganın üstünden atla. Dumanı tütünce sırtına bas!', tauntEn: 'The One O’Clock Gun: step off the mark of a single shell, stand between the marks of three. When it slams its carriage down, jump the shockwave. Stomp its back when it smokes!' },
  honolulu: { name: 'Dev Tiki', nameEn: 'The Giant Tiki', hp: 5, moves: ['hop', 'volley', 'sweep'], speed: 0.85, tier: 3, w: 30, h: 30, taunt: 'Dev tiki iki sıçrayışla üstüne gelir, yolundan çekil. Hindistan cevizleri düşerken işaretlerin arasında dur, ayağını vurunca dalganın üstünden atla. Yüzündeki boya solunca sırtına bas!', tauntEn: 'The giant tiki lunges at you in two hops, so move. Stand between the marks as coconuts fall, jump the wave when it stamps. When the paint on its face fades, stomp its back!' },
  kathmandu: { name: 'Yeti', nameEn: 'The Yeti', hp: 5, moves: ['charge', 'rain', 'sweep'], speed: 0.95, tier: 3, w: 28, h: 32, taunt: 'Yeti kafasını eğip koşunca kenara çekil; duvardan dönüp bir daha koşar. Elini kaldırınca kar işaretlerinden uzaklaş, yumruğunu indirince dalgayı atla. Nefes nefese çömelince sırtına bas!', tauntEn: 'Step aside when the Yeti lowers its head and charges; it turns at the wall and charges again. Leave the snow marks, jump the wave when its fists slam. When it crouches, out of breath, stomp its back!' },
  petra: { name: 'Kum Akrebi', nameEn: 'The Sand Scorpion', hp: 5, moves: ['burrow', 'volley', 'charge'], speed: 0.9, tier: 3, w: 30, h: 20, taunt: 'Kum Akrebi kuma dalınca ikinci işaretten uzak dur; oradan çıkınca savurduğu kumu atla. Kum topları düşerken işaretlerin arasında dur, koşunca kenara çekil. Kuyruğu yere düşünce sırtına bas!', tauntEn: 'When the Sand Scorpion dives, avoid the second mark and jump the sand it flings out. Stand between the marks as sand balls fall, step aside when it charges. When its tail drops, stomp its back!' },
  kopenhag: { name: 'Kurşun Asker', nameEn: 'The Tin Soldier', hp: 4, moves: ['hop', 'volley', 'summon'], fury: 'shield', speed: 0.9, tier: 3, w: 22, h: 34, taunt: 'Kurşun Asker: sıçrayınca inişinden kaç, gülle işaretlerinin arasında dur, oyuncak askeri basıp fırlat. Öfkelenip kalkan açınca uzak uçta yanan plakaya bas. Kalkanı kırılınca ya da soluklanınca üstüne bas!', tauntEn: 'The Tin Soldier: avoid his landings, stand between the cannonball marks, stomp a toy soldier to launch it at him. When he raises a shield, step on the lit far plate. Stomp him when it breaks or he rests!' },
  dubrovnik: { name: 'Çeşme Maskaronu', nameEn: 'The Fountain Mascaron', hp: 4, moves: ['throw', 'rain', 'quake'], fury: 'summon', speed: 0.9, tier: 3, w: 28, h: 30, taunt: 'Çeşmenin taş yüzü: yüksek su topunun altından koş, alçağın üstünden atla, parlayan yerden çekil. Yer dikenlenince sahanlığa çık, öfkelenince yuvarlanan yüze bas, ona fırlat. Suyu bitince tepesine bas!', tauntEn: 'The fountain’s stone face: run under high water balls, jump low ones, step off glowing marks. Climb the ledge when spikes rise, stomp a rolling face to launch it back. Stomp its top when its water runs out!' },
  sevilla: { name: 'Dev Mantar', nameEn: 'The Giant Mushroom', hp: 4, moves: ['burrow', 'volley', 'summon'], fury: 'quake', speed: 0.9, tier: 3, w: 30, h: 30, taunt: 'Dev Mantar: ikinci kabartıdan uzak dur, spor halkalarının arasında bekle, yavruya bas, ona fırlat. Öfkelenince yer dikenlenir: sahanlığa çık ya da boşlukta dur. Şapkası düşünce tepesine bas!', tauntEn: 'The Giant Mushroom: avoid the second mound, stand between spore rings, stomp a baby to launch it back. When the ground turns to spikes, climb the ledge or stand in the gaps. Stomp its top when its cap droops!' },
  krakov: { name: 'Wawel Ejderi', nameEn: 'The Wawel Dragon', hp: 5, moves: ['charge', 'sweep', 'shield'], fury: 'teleport', speed: 0.95, tier: 3, w: 30, h: 26, taunt: 'Smok Wawelski koşunca kenara çekil, kuyruğunu vurunca dalgayı atla; kalkanlıyken uzak uçta yanan plakaya bas. Yağmur sütunlarından ve daldığında halkadan kaç. Soluğu tükenince sırtına bas!', tauntEn: 'Step aside when Smok Wawelski charges, jump the wave when its tail slams; if shielded, step on the lit far plate. Avoid the rain columns and its ring. When it’s breathless, stomp its back!' },
  quebec: { name: 'Karnaval Kardan Adamı', nameEn: 'The Carnival Snowman', hp: 4, moves: ['hop', 'rain', 'charge'], fury: 'summon', speed: 1.0, tier: 3, w: 28, h: 32, taunt: 'Dev kardan adam gideceğin yere sıçrar, uzak dur; kolunu kaldırınca işaretlerden, yuvarlanınca yolundan çekil. Yarı canda mini kardan adama bas, ona fırlat. Karı dağılıp soluklanınca tepesine bas!', tauntEn: 'The giant snowman hops to where you are heading, so move; when he raises an arm, leave the marks; if he rolls, step aside. When enraged, stomp a mini snowman to launch it. When he crumbles, stomp his head!' },
  cartagena: { name: 'Kale İguanası', nameEn: 'The Fortress Iguana', hp: 5, moves: ['charge', 'throw', 'quake'], fury: 'shield', speed: 0.95, tier: 3, w: 30, h: 20, taunt: 'Dev iguana kafasını eğip koşunca kenara çekil, çekirdeğin düşeceği yerden kaç. Kuyruğunu vurunca sahanlığa çık ya da boşlukta dur. Kalkanını uzaktaki plakayla kır, yanına düşünce üstüne bas!', tauntEn: 'When the giant iguana charges, step aside; avoid the mango pit’s mark. When its tail slams, find a ledge or gap. Break its shield with the far plate, then stomp it!' },
  valparaiso: { name: 'Liman Pelikanı', nameEn: 'The Harbour Pelican', hp: 4, moves: ['dive', 'volley', 'teleport'], fury: 'quake', speed: 1.0, tier: 3, w: 30, h: 26, taunt: 'Liman Pelikanı’nın gölgesinden çekil, balıklar düşerken işaretlerin arasında dur. Kaybolunca halkadan kaç, dalgayı atla; yer çatlayınca sahanlığa çık ya da boşlukta dur. Gagası yere saplanınca sırtına bas!', tauntEn: 'Leave the Harbour Pelican’s shadow; stand between the marks as fish fall. When it vanishes, leave the ring, hop the wave; when the ground cracks, find a ledge or gap. Stomp when its beak sticks!' },
  hanoi: { name: 'Dev Kaplumbağa Kuklası', nameEn: 'The Giant Turtle Puppet', hp: 4, moves: ['dive', 'volley', 'shield'], fury: 'summon', speed: 0.9, tier: 3, w: 30, h: 22, taunt: 'Dev kaplumbağa kuklasının gölgesinden çekil, tomurcuk yağarken işaretlerin arasında dur; yarı canda yavruyu basıp fırlat. Kalkan kurunca uzak uçta yanan plakaya bas. Kalkan kırılıp yanına düşünce üstüne bas!', tauntEn: 'Avoid the giant turtle puppet’s shadow, stand between the marks as buds fall; when it rages, stomp a baby to launch it back. When shielded, step on the lit far plate. Stomp it once it drops beside you!' },
  isfahan: { name: 'Çini Simurg', nameEn: 'The Tile Simurgh', hp: 5, moves: ['dive', 'rain', 'teleport'], fury: 'shield', speed: 0.95, tier: 3, w: 28, h: 26, taunt: 'Simurg’un gölgesinden ve parlayan yerlerden çekil; kaybolunca halkadan kaç, dalgayı atla. Yarı canda kalkan açınca uzak uçta yanan plakaya bas. Kalkan kırılıp yanına düşünce üstüne bas!', tauntEn: 'Avoid the Simurgh’s shadow and the glowing marks; when it vanishes, leave the ring, hop the wave. When it raises a shield, step on the lit far plate. Stomp it once it drops beside you!' },
  dubai: { name: 'Çöl Şahini', nameEn: 'The Desert Falcon', hp: 4, moves: ['dive', 'throw', 'sweep'], fury: 'teleport', speed: 0.85, tier: 3, w: 28, h: 26, taunt: 'Çöl şahininin gölgesinden iyice uzaklaş; alçak tüyün üstünden atla, yüksek olanın altından koş. Kum dalgasını atla, yarı canda burgaca dalınca halkadan da kaç. Soluk soluğa çömelince sırtına bas!', tauntEn: 'Get well away from the falcon’s shadow; jump low feathers, run under high ones. Jump the sand wave, and leave the ring when it dives at half health. When it crouches, out of breath, stomp its back!' },
  floransa: { name: 'Yarım Kalmış Dev', nameEn: 'The Unfinished Giant', hp: 4, moves: ['crush', 'swipe'], fury: 'teleport', speed: 0.9, tier: 3, w: 28, h: 32, taunt: 'Mermer dev yere çökünce çatlakların arasında dur ya da atla. Kolunu savurunca kırmızı bölgeden çekil ya da atla; öfkelenip kaybolunca halkadan kaç, dalgayı atla. Soluklanınca sırtına bas!', tauntEn: 'When the marble giant slams down, stand between the cracks or jump. When it swings, leave the red zone or jump; if it vanishes, leave the ring, hop the wave. As it rests, stomp its back!' },
  salzburg: { name: 'Org Boğası', nameEn: 'The Organ Bull', hp: 4, moves: ['swipe', 'lunge'], fury: 'quake', speed: 0.95, tier: 3, w: 30, h: 24, taunt: 'Org boğası boynuzunu savurunca kırmızı bölgeden çekil ya da atla, son vuruşun dalgasını atla. Çömelince halkadan kaç; yer çatlayınca boşlukta dur ya da sahanlığa çık. Yorulunca üstüne bas!', tauntEn: 'When the organ bull swings, leave the red zone or jump; jump the last one’s wave. If it crouches, leave the ring; if the ground cracks, find a gap or ledge. Stomp it once it tires!' },
  bergen: { name: 'Fiyort Krakeni', nameEn: 'The Fjord Kraken', hp: 4, moves: ['pull', 'swipe', 'dive'], fury: 'crush', speed: 0.9, tier: 3, w: 32, h: 26, taunt: 'Fiyort Krakeni nefes çekince uzaklaş ya da dash’le; ısırınca ve kolunu savurunca kırmızı bölgeden çekil ya da atla. Dalınca gölgesinden, öfkelenince çatlaklardan kaç. Kolları sarkınca üstüne bas!', tauntEn: 'When the Fjord Kraken inhales, run or dash; when it bites or sweeps, leave the red zone or jump. Avoid its diving shadow and the cracks. When its arms droop, stomp it!' },
  porto: { name: 'Mahzen Fıçı Devi', nameEn: 'The Cellar Cask Giant', hp: 4, moves: ['lunge', 'crush', 'charge'], fury: 'summon', speed: 0.95, tier: 3, w: 30, h: 30, taunt: 'Dev fıçı çömelince halkadan çekil, yere çökünce çatlakların arasında dur ya da zıpla. Üstüne yuvarlanınca kenara çekil, yarı canda mini fıçıya bas, ona fırlat. Çemberleri gevşeyince tepesine bas!', tauntEn: 'When the giant cask crouches, leave the ring; when it slams down, stand between the cracks or jump. If it rolls, step aside; stomp a mini cask to launch it. When its hoops loosen, stomp its top!' },
  montevideo: { name: 'Plata Balinası', nameEn: 'The Plata Whale', hp: 4, moves: ['swipe', 'pull'], fury: 'teleport', speed: 0.9, tier: 3, w: 34, h: 22, taunt: 'Dev balina kuyruğunu savurunca ve ısırınca kırmızı bölgeden çekil ya da atla. Nefes çekince uzaklaş ya da dash at; dalarsa halkadan kaç, dalgayı atla. Soluğu kesilince sırtına bas!', tauntEn: 'When the giant whale swings its tail or bites, leave the red zone or jump. When it inhales, run or dash; if it dives, leave the ring, hop the wave. When it pants, stomp its back!' },
  oaxaca: { name: 'Oyma Alebrije', nameEn: 'The Carved Alebrije', hp: 4, moves: ['lunge', 'swipe', 'dive'], fury: 'summon', speed: 0.95, tier: 3, w: 30, h: 26, taunt: 'Dev alebrije çömelince halkadan çekil; kuyruğunu savurunca kırmızı bölgeden kaç ya da atla, dalınca gölgesinden uzaklaş. Yarı canda küçük alebrijeye bas, ona fırlat. Yorulunca üstüne bas!', tauntEn: 'When the giant alebrije crouches, leave the ring; when its tail swings, leave the red zone or jump; when it dives, avoid its shadow. At half health, stomp a little one to launch it. Stomp it once it tires!' },
  vancouver: { name: 'Kereste Ayısı', nameEn: 'The Timber Bear', hp: 4, moves: ['crush', 'lunge', 'swipe'], fury: 'summon', speed: 0.95, tier: 3, w: 30, h: 28, taunt: 'Dev boz ayı yere çökünce çatlakların arasında dur, çömelince halkadan çekil. Pençesini savurunca kırmızı bölgeden kaç ya da atla; öfkelenince yavruya bas, ona fırlat. Soluklanınca sırtına bas!', tauntEn: 'When the grizzly slams down, stand between the cracks; if it crouches, leave the ring. When it swipes, leave the red zone or jump; at half health, stomp a cub to launch it. When it rests, stomp its back!' },
  sanghay: { name: 'Bahçe Duvarı Ejderi', nameEn: 'The Garden Wall Dragon', hp: 4, moves: ['pull', 'swipe'], fury: 'lunge', speed: 0.9, tier: 3, w: 34, h: 24, taunt: 'Kiremit pullu ejder nefes çekince uzaklaş ya da dash’le; ısırınca ve kuyruğunu savurunca kırmızı bölgeden çekil ya da atla. Yarı canda çömelirse halkadan kaç. Pulları sönünce sırtına bas!', tauntEn: 'When the tiled dragon inhales, run or dash; when it bites or swings its tail, leave the red zone or jump. If it crouches at half health, leave the ring. When its scales dim, stomp it!' },
  varanasi: { name: 'Uçurtma Hırsızı Makak', nameEn: 'The Kite-Thief Macaque', hp: 4, moves: ['lunge', 'swipe'], fury: 'summon', speed: 1.0, tier: 3, w: 26, h: 22, taunt: 'Makak sürüsünün elebaşı çömelince halkadan çekil; kolunu savurunca kırmızı bölgeden kaç ya da atla, son vuruşun dalgasını atla. Öfkelenince koşan yavruya bas, ona fırlat. Yorulunca üstüne bas!', tauntEn: 'When the macaque ringleader crouches, leave the ring; when it swings, leave the red zone or jump, jump the last one’s wave. In its rage, stomp a young one to launch it. Stomp it once it tires!' },
  taipei: { name: 'Altın Sönümleyici', nameEn: 'The Golden Damper', hp: 4, moves: ['crush', 'pull'], fury: 'swipe', speed: 0.9, tier: 3, w: 30, h: 30, taunt: 'Altın küre çökünce çatlakların arasında dur; nefes çekince ters yöne koş, sonunda kırmızı bölgeden çekil. Yarı canda halatlarını savurur, sonuncusunun dalgasını atla. Halatları gevşeyince tepesine bas!', tauntEn: 'When the golden sphere slams, stand between cracks; when it inhales, run away, then leave the red zone. At half health jump its cables; jump the last one’s wave. Stomp it when the cables slacken!' },
  stokholm: { name: 'Kalyon Aslanı', nameEn: 'The Galleon Lion', hp: 4, moves: ['lunge', 'squeeze', 'swipe'], fury: 'pull', speed: 0.95, tier: 3, w: 30, h: 26, taunt: 'Yaldızlı aslanın halkasından çekil; alçak perdeyi atla, yükseğin altından geç; pençede kırmızı bölgeden kaç, sonuncusunun dalgasını atla. Yarı canda içine çeker: ters yöne koş. Yorulunca üstüne bas!', tauntEn: 'Leave the gilded lion’s ring; jump low curtains, pass under high ones; leave its paw’s red zone, jump the last one’s wave. When it pulls at half health, run away. Stomp it when it tires!' },
  bruksel: { name: 'Çelik Atom', nameEn: 'The Steel Atom', hp: 4, moves: ['crush', 'decoy'], fury: 'quake', speed: 0.9, tier: 3, w: 28, h: 28, taunt: 'Dokuz küre çökünce çatlakların arasında dur; üçe ayrılınca işaretlerden çekil, yalnız gölgesi olana bas. Yarı canda öfkelenip zemini çatlatır: sahanlığa çık. Yorulunca üstüne bas!', tauntEn: 'When the nine spheres slam down, stand between the cracks; when they split, stomp only the one with a shadow. At half health they crack the ground: climb the ledge. Stomp them when they tire!' },
  zurih: { name: 'Patlayan Kardan Adam', nameEn: 'The Bursting Snowman', hp: 4, moves: ['lunge', 'rain'], fury: 'decoy', speed: 0.95, tier: 3, w: 26, h: 30, taunt: 'Kardan adam Böögg çömelince halkadan çekil; kıvılcım yağdırınca parlayan sütunların arasında dur. Yarı canda öfkelenip üçe ayrılır: yalnız gölgesi olana bas. Fitili sönünce tepesine bas!', tauntEn: 'When the Böögg snowman crouches, leave the ring; when sparks rain, stand between the columns. At half health it splits in three: stomp the one with a shadow. Stomp its top when the fuse dies!' },
  kito: { name: 'Taş Gargoyl İguanası', nameEn: 'The Stone Gargoyle Iguana', hp: 4, moves: ['swipe', 'squeeze'], fury: 'teleport', speed: 0.95, tier: 3, w: 30, h: 22, taunt: 'Taş iguana kuyruğunu savurunca kırmızı bölgeden çekil, sonuncusunun dalgasını atla; alçak perdeyi atla, yükseğin altından geç. Yarı canda ışınlanır: halkadan çekil, dalgayı atla. Yorulunca üstüne bas!', tauntEn: 'When the stone iguana’s tail lashes, leave the red zone, jump the last one’s wave; jump low curtains, pass under high ones. At half health leave the ring, jump the wave. Stomp it when it tires!' },
  toronto: { name: 'Gece Rakunu', nameEn: 'The Night Raccoon', hp: 4, moves: ['lunge', 'decoy', 'throw'], fury: 'summon', speed: 0.9, tier: 3, w: 26, h: 22, taunt: 'Maskeli usta çömelince halkadan çekil; üçe ayrılınca gölgesi olana bas; çöpün yükseğinin altından koş, alçağını atla. Yarı canda yavrusu yürür: bas, ona fırlat. Yorulunca üstüne bas!', tauntEn: 'When the masked master crouches, leave the ring; when it splits, stomp the one with a shadow; run under high trash, jump low. At half health stomp a marching kit to launch it. Stomp it when it tires!' },
  lapaz: { name: 'Aynalı Diablada Dansçısı', nameEn: 'The Mirrored Diablada', hp: 4, moves: ['crush', 'squeeze'], fury: 'lunge', speed: 0.95, tier: 3, w: 28, h: 28, taunt: 'Aynalı maskeli şeytan çökünce çatlakların arasında dur; alçak ışık perdesini atla, yükseğin altından geç. Yarı canda öfkelenip sıçrar: halkadan çekil. Dansı bitince üstüne bas!', tauntEn: 'When the mirror-masked devil slams down, stand between the cracks; jump the low curtain, pass under the high one. At half health it rages and pounces: leave the ring. Stomp it when the dance ends!' },
  osaka: { name: 'Dev Balon Balığı', nameEn: 'The Giant Pufferfish', hp: 4, moves: ['pull', 'crush', 'rain'], fury: 'squeeze', speed: 0.9, tier: 3, w: 28, h: 28, taunt: 'Balon balığı içine çekince ters yöne koş; çökünce çatlakların, diken yağdırınca parlayan sütunların arasında dur. Yarı canda alçak perdeyi atla, yükseğin altından geç. Havası kaçınca üstüne bas!', tauntEn: 'When the pufferfish pulls you in, run the other way; when it slams, stand between cracks, when spines rain, between columns. At half health jump low curtains, pass under high ones. Stomp it when it deflates!' },
  ulanbator: { name: 'Bozkır Kurdu', nameEn: 'The Steppe Wolf', hp: 4, moves: ['lunge', 'summon', 'swipe'], fury: 'decoy', speed: 0.95, tier: 3, w: 30, h: 24, taunt: 'Çömelince halkadan çekil, uluyunca yavruya bas: ona fırlar. Pençeden kaç, son vuruşun dalgası sana gelince atla. Üçe ayrılırsa gölgesi olana, dili sarkınca tepesine bas!', tauntEn: 'When it crouches, leave the ring; when it howls, stomp a pup to launch it back. Dodge the claws and jump the last wave late. If it splits, stomp the one with a shadow; stomp when its tongue hangs!' },
  manila: { name: 'Fenerli Tarsiyer', nameEn: 'The Lantern Tarsier', hp: 4, moves: ['teleport', 'volley', 'decoy'], fury: 'sweep', speed: 0.9, tier: 3, w: 24, h: 24, taunt: 'Tarsiyer ışınlanınca halkadan çekil, dalgasını yana atlayarak geç; fener atınca aralarında dur. Üçe ayrılınca gölgesi olana bas. Öfkelenince yerden gelen her dalgayı atla, yorulunca üstüne bas!', tauntEn: 'When the tarsier teleports, leave the ring and hop sideways over its wave; stand between its lanterns. When it splits, stomp the one with a shadow. In its fury jump every ground wave, and stomp it when it tires!' },
  siemreap: { name: 'Yedi Başlı Naga', nameEn: 'The Seven-Headed Naga', hp: 4, moves: ['swipe', 'squeeze', 'dive'], fury: 'rain', speed: 0.95, tier: 3, w: 32, h: 28, taunt: 'Naga kuyruğunu savurunca kırmızı bölgeden çekil; alçak perdeyi atla, yükseğin altından geç; dalınca gölgesinden kaç. Yarı canda taş yağdırır: sütunların arasında dur. Yorulunca üstüne bas!', tauntEn: 'When the naga lashes its tail, leave the red zone; jump low curtains, pass under high ones; leave its shadow. At half health stones rain: stand between the columns. Stomp it when it tires!' },
  pisa: { name: 'Eğik Çan', nameEn: 'The Leaning Bell', hp: 4, moves: ['crush', 'sweep'], fury: 'squeeze', speed: 0.9, tier: 3, w: 30, h: 30, taunt: 'Çan yükselip çökünce çatlakların arasında dur; çınlayınca ses dalgalarını atla. Yarı canda öfkelenir: alçak ışık perdesini atla, yükseğin altından geç. Tokmağı durunca tepesine bas!', tauntEn: 'When the bell slams down, stand between the cracks; when it rings, jump the sound waves. At half health it rages: jump low curtains, pass under high ones. Stomp its top when the clapper stops!' },
  nurnberg: { name: 'Dev Fındıkkıran', nameEn: 'The Giant Nutcracker', hp: 4, moves: ['summon', 'swipe'], fury: 'crush', speed: 0.95, tier: 3, w: 26, h: 32, taunt: 'Fındıkkıranın yürüyen cevizini basıp fırlat; kılıç savurunca kırmızı bölgeden çekil, son vuruşun dalgasını atla. Yarı canda öfkelenip çöker: çatlakların arasında dur. Zembereği boşalınca şapkasına bas!', tauntEn: 'Stomp a marching walnut to launch it; when its sabre swings, leave the red zone, jump the last one’s wave. At half health it slams down: stand between the cracks. Stomp its hat when the spring runs down!' },
  cenevre: { name: 'Çiçekli Saat', nameEn: 'The Flower Clock', hp: 4, moves: ['swipe', 'teleport'], fury: 'rain', speed: 0.95, tier: 3, w: 30, h: 28, taunt: 'Çiçekli saat akrebini savurunca kırmızı bölgeden çekil, sonuncusunun dalgasını atla; iki kez ışınlanır: halkadan çık, dalgayı atla. Yarı canda çiçek yağdırır: sütunların arasında dur. Kolları düşünce üstüne bas!', tauntEn: 'When the flower clock’s hand swings, leave the red zone, jump the last one’s wave; it teleports twice: leave the ring, jump the wave. At half health stand between the columns. Stomp it when its hands droop!' },
  houston: { name: 'Boş Uzay Giysisi', nameEn: 'The Empty Spacesuit', hp: 4, moves: ['pull', 'crush'], fury: 'rain', speed: 0.9, tier: 3, w: 28, h: 32, taunt: 'Boş giysi nefes çekince ters yöne koş, sonunda dibinden uzak dur; çökünce çatlakların arasında dur. Yarı canda göktaşı yağdırır: parlayan sütunların arasına geç. Havası bitince başlığına bas!', tauntEn: 'When the empty suit pulls you in, run away and keep clear; when it slams, stand between cracks. At half health it rains meteors: stand between the columns. Stomp its helmet when the air runs out!' },
  uyuni: { name: 'Paslı Lokomotif', nameEn: 'The Rusty Locomotive', hp: 3, moves: ['charge', 'sweep'], fury: 'quake', speed: 0.95, tier: 3, w: 34, h: 26, taunt: 'Lokomotif üstüne gelince atla, duvardan dönünce yine atla; yerden yayılan buhar dalgalarını da atla. İlk vuruştan sonra öfkelenip yeri çatlatır: boşlukta dur. Kazanı soğuyunca üstüne bas!', tauntEn: 'Jump the locomotive when it charges and again off the wall; jump its waves of steam too. After your first hit it rages and cracks the ground: stand in the gaps. Stomp it when the boiler cools!' },
  nazca: { name: 'Çizgi Sinek Kuşu', nameEn: 'The Line Hummingbird', hp: 4, moves: ['lunge', 'decoy'], fury: 'squeeze', speed: 1.0, tier: 3, w: 28, h: 24, taunt: 'Dev çizimin halkasından çekil; üçe ayrılınca işaretlerden kaç, gölgesi olana bas. Yarı canda öfkelenir: alçak ışık perdesini atla, yükseğin altından geç. Kanadı durunca üstüne bas!', tauntEn: 'Leave the giant drawing’s ring; when it splits in three, stomp the one with a shadow. At half health it rages: jump low curtains, pass under high ones. Stomp it when its wings go still!' },
  baku: { name: 'Çamur Volkanı', nameEn: 'The Mud Volcano', hp: 4, moves: ['rain', 'quake'], fury: 'crush', speed: 0.9, tier: 3, w: 32, h: 26, taunt: 'Çamur volkanı çamur yağdırınca parlayan sütunların arasında, yer çatlayınca boşlukta dur. Yarı canda öfkelenip çöker: iki yanındaki çatlakların arasında bekle. Fokurdaması durunca ağzına bas!', tauntEn: 'When the mud volcano rains mud, stand between the glowing columns; when the ground cracks, stand in the gaps. At half health it slams down: wait between the cracks. Stomp its mouth when the bubbling stops!' },
  sian: { name: 'Pişmiş Toprak Nöbetçi', nameEn: 'The Terracotta Sentinel', hp: 4, moves: ['swipe', 'shield'], fury: 'summon', speed: 0.95, tier: 3, w: 26, h: 32, taunt: 'Nöbetçi kalkanını açınca uzak uçta yanan plakaya bas; mızrakta kırmızı bölgeden çekil, son vuruşun dalgasını atla. Yarı canda öfkelenip askerleri yürür: birini basıp fırlat. Kalkanı kırılınca üstüne bas!', tauntEn: 'When the sentinel’s shield rises, step on the far glowing plate; leave the spear’s red zone, jump the last one’s wave. At half health stomp a marching soldier to launch it. Stomp it when the shield breaks!' },
  kanazawa: { name: 'Altın Varaklı Zırh', nameEn: 'The Gold-Leaf Armour', hp: 4, moves: ['teleport', 'decoy'], fury: 'swipe', speed: 0.95, tier: 3, w: 26, h: 30, taunt: 'Altın zırhın halkasından çekil, dalgayı atla; üçe ayrılınca gölgesi olana bas. Yarı canda kılıç savurur: kırmızı bölgeden çekil, son vuruşun dalgasını atla. Varağı dökülünce miğferine bas!', tauntEn: 'Leave the golden armour’s ring, jump the wave; when it splits, stomp the one with a shadow. At half health leave its sword’s red zone; jump the last one’s wave. Stomp it when leaf falls!' },
  dunhuang: { name: 'Geyik Serabı', nameEn: 'The Mirage Deer', hp: 4, moves: ['squeeze', 'lunge'], fury: 'decoy', speed: 0.95, tier: 3, w: 30, h: 30, taunt: 'Geyik kılığındaki serabın alçak perdesini atla, yükseğinin altından geç; çömelince halkadan çekil. Yarı canda öfkelenip üçe ayrılır: gölgesi olana bas. Renkleri solunca sırtına bas!', tauntEn: 'Jump the deer mirage’s low curtain, pass under the high one; when it crouches, leave the ring. At half health it splits in three: stomp the one with a shadow. Stomp it when its colours fade!' },
  napoli: { name: 'Mozaik Köpek', nameEn: 'The Mosaic Dog', hp: 4, moves: ['snare', 'crush'], fury: 'rally', speed: 0.95, tier: 3, w: 32, h: 26, taunt: 'Mozaik köpeğin kapanından iki adım ötede dur, halka sabitlenince kaç; yükselince gölgesinden çekil, dalgayı atla. Yarı canda top yollar: atla ya da dash’le geri sektir. Yorulunca üstüne bas!', tauntEn: 'Stand two steps from the mosaic dog’s traps, run when the ring locks; when it rises, leave its shadow, hop the wave. At half health it sends balls: jump or dash them back. Stomp it when it tires!' },
  dublin: { name: 'Kelt Arpı', nameEn: 'The Celtic Harp', hp: 4, moves: ['skip', 'snare'], fury: 'shadow', speed: 0.95, tier: 3, w: 26, h: 34, taunt: 'Eski arp telini çevirince ritimle zıpla; kapan kurunca iki adım ötesinde dur, halka sabitlenince kaç. Yarı canda gölgen peşine düşer: durma, dönerken üstünden atla. Telleri susunca üstüne bas!', tauntEn: 'When the old harp whips its string, jump on the beat; stand two steps from its traps, run when the ring locks. At half health your shadow follows: keep moving, jump it. Stomp it when the strings hush!' },
  valensiya: { name: 'Falla Kuklası', nameEn: 'The Falla Puppet', hp: 4, moves: ['decoy', 'throw'], fury: 'quake', speed: 1, tier: 3, w: 28, h: 34, taunt: 'Dev kukla üçe ayrılınca işaretlerden çekil, gölgesi olana bas; fişek atınca altından kaç. Yarı canda öfkelenip yeri çatlatır: aradaki boşlukta dur. Yorulunca üstüne bas!', tauntEn: 'When the giant puppet splits in three, stomp the one with a shadow; step out from under its fireworks. At half health it cracks the ground: stand in the gaps. Stomp it when it tires!' },
  losangeles: { name: 'Katran Mamutu', nameEn: 'The Tar Mammoth', hp: 4, moves: ['rally', 'quake'], fury: 'snare', speed: 0.95, tier: 3, w: 36, h: 32, taunt: 'Mamut top yollayınca atla ya da dash’le geri sektir; tepinince çatlakların arasında dur. Yarı canda öfkelenip kapan kurar: iki adım ötesinde dur, halka sabitlenince kaç. Yorulunca üstüne bas!', tauntEn: 'Jump the mammoth’s balls or dash them back; when it stomps, stand between the cracks. At half health it rages and sets traps: stand two steps from one, run when the ring locks. Stomp it when it tires!' },
  panama: { name: 'Havuz Katırı', nameEn: 'The Lock Mule', hp: 4, moves: ['pull', 'charge'], fury: 'skip', speed: 0.95, tier: 3, w: 36, h: 28, taunt: 'Küçük lokomotif çekince ters yöne koş; farları yanınca üstünden atla ya da sahanlığa çık. Yarı canda öfkelenip halatını çevirir: halat inerken ritimle zıpla. Motoru soğurken üstüne bas!', tauntEn: 'When the little engine pulls, run the other way; when its lamps flare, jump it or climb a ledge. At half health it swings its cable: jump on the beat. Stomp it while the engine cools!' },
  montreal: { name: 'Buz Kaleci', nameEn: 'The Ice Goalie', hp: 4, moves: ['rally', 'decoy'], fury: 'shadow', speed: 0.95, tier: 3, w: 30, h: 34, taunt: 'Gölün kalecisi pak yollar: atla ya da dash’le geri sektir. Üçe ayrılınca gölgesi olana bas; yarı canda gölgen peşine düşerse durma, dönerken üstünden atla. Yorulunca üstüne bas!', tauntEn: 'The pond’s goalie shoots pucks: jump or dash them back. When it splits in three, stomp the one with a shadow; when your shadow follows at half health, keep moving, jump it. Stomp it when tired!' },
  chongqing: { name: 'Fokurdayan Kazan', nameEn: 'The Bubbling Cauldron', hp: 4, moves: ['volley', 'squeeze'], fury: 'rain', speed: 0.95, tier: 3, w: 32, h: 28, taunt: 'Acı çorba kazanı lokma saçınca aradaki boşlukta dur; alçak buharı atla, yükseğin altından geç. Yarı canda öfkelenip biber yağdırır: yerdeki işaretlerden çekil. Altı sönünce üstüne bas!', tauntEn: 'When the spicy hotpot scatters bites, stand in the gaps; jump low steam, pass under high steam. At half health it rages and rains peppers: step off the marks. Stomp it when the flame dies!' },
  yogyakarta: { name: 'Gölge Kuklası', nameEn: 'The Shadow Puppet', hp: 4, moves: ['shadow', 'lunge'], fury: 'skip', speed: 0.95, tier: 3, w: 26, h: 36, taunt: 'Deri kukla gölgeni oynatınca durma, dönerken üstünden atla; çömelince halkadan çekil. Yarı canda öfkelenip ipini çevirir: ip inerken ritimle zıpla. Çubukları düşünce üstüne bas!', tauntEn: 'When the leather puppet plays your shadow, never stop, jump it as you turn; when it crouches, leave the ring. At half health its string swings: jump on the beat. Stomp it when its rods drop!' },
  tiflis: { name: 'Kükürt Sülünü', nameEn: 'The Sulphur Pheasant', hp: 4, moves: ['dive', 'squeeze'], fury: 'teleport', speed: 0.95, tier: 3, w: 30, h: 28, taunt: 'Buhar sülün dalınca gölgesinden çekil; alçak buharı atla, yükseğin altından geç. Yarı canda öfkelenip ışınlanır: halkadan çekil, dalgayı atla. Tüyleri ıslanınca üstüne bas!', tauntEn: 'When the steam pheasant dives, leave its shadow; jump low steam, pass under high steam. At half health it rages and vanishes: leave the ring, hop the wave. Stomp it when its feathers are soaked!' },
  kualalumpur: { name: 'Dev Gergedan Böceği', nameEn: 'The Rhinoceros Beetle', hp: 4, moves: ['lunge', 'crush'], fury: 'shield', speed: 0.95, tier: 3, w: 34, h: 28, taunt: 'Zırhlı böcek çömelince halkadan çekil; yükselince gölgesinden kaç, dalgayı atla. Yarı canda öfkelenip kabuğunu kapatır: parlayan plakaya bas, açılsın. Yorulunca üstüne bas!', tauntEn: 'When the armoured beetle crouches, leave the ring; when it rises, leave its shadow, hop the wave. At half health it shuts its shell: the glowing plate opens it. Stomp it when it tires!' },
  oslo: { name: 'Yosunlu Trol', nameEn: 'The Mossback Troll', hp: 4, moves: ['lunge', 'quake'], fury: 'skip', speed: 0.95, tier: 3, w: 34, h: 34, taunt: 'Yosunlu trol çömelince halkadan çekil; tepinince çatlakların arasındaki boşlukta dur. Yarı canda öfkelenip kuyruğunu çevirir: kuyruk inerken ritimle zıpla. Soluğu kesilince üstüne bas!', tauntEn: 'When the mossy troll crouches, leave the ring; when it stomps, stand in the gaps. At half health it rages and swings its tail: jump on the beat. Stomp it when it’s out of breath!' },
  valletta: { name: 'Gözlü Kayık', nameEn: 'The Painted-Eye Boat', hp: 3, moves: ['pull', 'squeeze'], fury: 'snare', speed: 0.95, tier: 3, w: 38, h: 26, taunt: 'Gözlü kayık halatıyla çekince ters yöne koş; alçak dalgayı atla, yükseğin altından geç. İlk vuruşla ağ serer: iki adım ötesinde dur, halka sabitlenince kaç. Karaya oturunca üstüne bas!', tauntEn: 'When the boat hauls its rope, run the other way; jump low waves, pass under high ones. After one hit it lays nets: stand two steps from one, run when the ring locks. Stomp it once aground!' },
  bern: { name: 'Çıngıraklı Soytarı', nameEn: 'The Clockwork Jester', hp: 4, moves: ['decoy', 'skip'], fury: 'teleport', speed: 0.95, tier: 3, w: 26, h: 34, taunt: 'Kurmalı soytarı üçe ayrılınca işaretlerden çekil, gölgesi olana bas; yelkovanını çevirince ritimle zıpla. Yarı canda öfkelenip ışınlanır: halkadan çekil, dalgayı atla. Yayı boşalınca üstüne bas!', tauntEn: 'When the wind-up jester splits, stomp the one with a shadow; when its hand swings, jump on the beat. At half health it vanishes: leave the ring, hop the wave. Stomp it when its spring stops!' },
  karlovyvary: { name: 'Porselen Kupa', nameEn: 'The Porcelain Spa Cup', hp: 4, moves: ['volley', 'pull'], fury: 'squeeze', speed: 0.95, tier: 3, w: 30, h: 30, taunt: 'Kaplıca kupası sıcak su sıçratınca aradaki boşlukta dur, içine çekince ters yöne koş. Yarı canda öfkelenir: alçak buharı atla, yükseğin altından geç. Soğuyunca üstüne bas!', tauntEn: 'When the spa cup splashes, stand in the gaps; when it sucks you in, run the other way. At half health it rages: jump low steam, pass under high steam. Stomp it when it cools!' },
  guanajuato: { name: 'Boyacı Kurbağa', nameEn: 'The Painter Frog', hp: 4, moves: ['lunge', 'throw'], fury: 'decoy', speed: 0.95, tier: 3, w: 32, h: 26, taunt: 'Boyacı kurbağa çömelince halkadan çekil, boya atınca topun altından kaç. Yarı canda öfkelenip üçe ayrılır: işaretlerden çekil, gölgesi olana bas. Boyası bitince üstüne bas!', tauntEn: 'When the painter frog crouches, leave the ring; step out from under its paint. At half health it splits in three: leave the marks, stomp the one with a shadow. Stomp it when paint runs out!' },
  ushuaia: { name: 'Kütük Kunduzu', nameEn: 'The Log Beaver', hp: 3, moves: ['snare', 'charge'], fury: 'quake', speed: 0.95, tier: 3, w: 34, h: 26, taunt: 'Koca kunduz dişlerini gıcırdatınca üstünden atla; kapan kurunca iki adım ötesinde dur, halka sabitlenince kaç. İlk vuruşla yeri çatlatır: aradaki boşlukta dur. Yorulunca üstüne bas!', tauntEn: 'When the great beaver grinds its teeth, jump over it; stand two steps from its traps, run when the ring locks. After one hit the ground cracks: stand in the gaps. Stomp it when it tires!' },
  sanjose: { name: 'Boyalı Araba Tekeri', nameEn: 'The Painted Oxcart Wheel', hp: 4, moves: ['charge', 'rally'], fury: 'skip', speed: 0.95, tier: 3, w: 32, h: 32, taunt: 'Boyalı teker titreyince hücum eder: üstünden atla. Kahve çuvalını atla ya da dash’le geri sektir; yarı canda öfkelenip dingilini çevirince ritimle zıpla. Devrilince üstüne bas!', tauntEn: 'When the painted wheel shudders, jump its charge. Jump the coffee sacks or dash them back; when it rages at half health and swings its axle, jump on the beat. Stomp it when it topples!' },
  agra: { name: 'Kakma Fil', nameEn: 'The Marble Inlay Elephant', hp: 4, moves: ['crush', 'shadow'], fury: 'rally', speed: 0.95, tier: 3, w: 36, h: 32, taunt: 'Mermer fil yükselince gölgesinden çekil, dalgayı atla; gölgen peşine düşerse durma, dönerken üstünden atla. Yarı canda top yollar: atla ya da dash’le geri sektir. Taşları ağırlaşınca üstüne bas!', tauntEn: 'When the marble elephant rises, leave its shadow, hop the wave; keep ahead of your own shadow, jump it as you turn. Jump or dash back its half-health balls. Stomp it when it grows heavy!' },
  harbin: { name: 'Buz Fenerli Sazan', nameEn: 'The Ice Lantern Carp', hp: 4, moves: ['lunge', 'rain'], fury: 'squeeze', speed: 0.95, tier: 3, w: 34, h: 26, taunt: 'Buz sazanı çömelince halkadan çekil, buz yağdırınca yerdeki işaretlerden kaç. Yarı canda öfkelenir: alçak kar duvarını atla, yükseğin altından geç. Işığı kısılınca üstüne bas!', tauntEn: 'When the ice carp coils, leave the ring; when ice rains, leave the marks. At half health it rages: jump the low snow wall, pass under the high one. Stomp it when its light fades!' },
  chiangmai: { name: 'Dev Kâğıt Şemsiye', nameEn: 'The Giant Paper Umbrella', hp: 4, moves: ['rain', 'shield'], fury: 'crush', speed: 0.95, tier: 3, w: 32, h: 34, taunt: 'Dev şemsiye kapanınca parlayan plakaya bas; boya yağdırınca yerdeki işaretlerden çekil. Yarı canda öfkelenip yükselir: gölgesinden çık, dalgayı atla. Kâğıdı ıslanınca üstüne bas!', tauntEn: 'When the giant umbrella shuts, step on the glowing plate; when paint rains, leave the marks. At half health it rages and rises: leave its shadow, hop the wave. Stomp it when its paper is soaked!' },
  selanik: { name: 'Sekiz Kollu Kaptan', nameEn: 'The Eight-Armed Captain', hp: 4, moves: ['swipe', 'rally'], fury: 'pull', speed: 0.95, tier: 3, w: 34, h: 30, taunt: 'Kolunu gerince uzağa çekil, topunu atla ya da dash’le geri yolla. Yarı canda seni içine çeker: ters yöne koş. Kolları çözülünce üstüne bas!', tauntEn: 'Back off when it winds up an arm; jump its ball or dash it back. At half health it pulls you in: run away. Stomp it when its arms go slack!' },
  mostar: { name: 'Kemer Bekçisi', nameEn: 'The Arch Warden', hp: 4, moves: ['crush', 'rally'], fury: 'lunge', speed: 0.95, tier: 3, w: 34, h: 34, taunt: 'Yükselince çatlakların arasında dur, taşını atla ya da dash’le geri yolla. Yarı canda üstüne atılır: halkadan çekil. Taşları oynayınca üstüne bas!', tauntEn: 'When it rises, stand between the cracks; jump its stone or dash it back. At half health it leaps: leave the ring. Stomp it when its stones shake loose!' },
  brugge: { name: 'Uzun Boyunlu Kuğu', nameEn: 'The Long-Necked Swan', hp: 4, moves: ['swipe', 'shadow'], fury: 'squeeze', speed: 0.95, tier: 3, w: 36, h: 30, taunt: 'Boynunu gerince uzağa çekil, gölgen peşindeyken durma. Yarı canda alçak dalgayı atla, yükseğin altından geç. Boynu düşünce üstüne bas!', tauntEn: 'Back off when it winds up its neck; keep moving while your shadow hunts you. At half health jump the low wave and duck the high one. Stomp it when its neck droops!' },
  merida: { name: 'Kuyu Timsahı', nameEn: 'The Sinkhole Crocodile', hp: 4, moves: ['lunge', 'snare'], fury: 'pull', speed: 0.95, tier: 3, w: 38, h: 24, taunt: 'Kapanını kendi ayağına kurdur: iki adım ötesinde dur, halka dolunca kaç. Yarı canda seni içine çeker, ters yöne koş. Çenesi açık kalınca üstüne bas!', tauntEn: 'Trick it with its own trap: wait two steps away and run when the ring fills. At half health it pulls you in, so run away. Stomp it when its jaw hangs open!' },
  bogota: { name: 'Sis Toplayan Çiçek', nameEn: 'The Fog-Gathering Flower', hp: 4, moves: ['snare', 'rain'], fury: 'shadow', speed: 0.95, tier: 3, w: 30, h: 36, taunt: 'Kapanın iki adım ötesinde dur, halka dolunca kaç; sis damlarken işaretlerden çekil. Yarı canda gölgen peşine düşer: durma. Yaprakları sarkınca üstüne bas!', tauntEn: 'Wait two steps from its trap, run when the ring fills, and step off the fog marks. At half health your shadow hunts you: keep moving. Stomp it when its leaves droop!' },
  albuquerque: { name: 'Kurmalı Koşarkuş', nameEn: 'The Wind-Up Roadrunner', hp: 4, moves: ['charge', 'skip'], fury: 'snare', speed: 0.95, tier: 3, w: 32, h: 28, taunt: 'Hücum edince üstünden atla, kuyruğu dönünce ritimle zıpla. Yarı canda kapan kurar: halka dolunca kaç. Kurgusu bitince üstüne bas!', tauntEn: 'Jump over its charge and hop on the beat when its tail swings. At half health it sets traps: run when the ring fills. Stomp it when it winds down!' },
  paro: { name: 'Tütsülü Takin', nameEn: 'The Incense Takin', hp: 4, moves: ['charge', 'quake'], fury: 'decoy', speed: 0.95, tier: 3, w: 36, h: 32, taunt: 'Hücum edince üstünden atla, tepinince çatlakların arasında dur. Yarı canda üçe ayrılır: gölgesi olana bas. Soluklanınca üstüne bas!', tauntEn: 'Jump over its charge; when it stomps, stand between the cracks. At half health it splits in three: stomp the one with a shadow. Stomp it when it stops for breath!' },
  siraz: { name: 'Kurmalı Bülbül', nameEn: 'The Clockwork Nightingale', hp: 4, moves: ['teleport', 'skip'], fury: 'rain', speed: 0.95, tier: 3, w: 28, h: 30, taunt: 'Kaybolunca parıltıdan çekil, kuyruğu dönünce ritimle zıpla. Yarı canda cam yağar: işaretlerin arasında dur. Şarkısı bitince üstüne bas!', tauntEn: 'When it vanishes, step away from the glow; hop on the beat when its tail swings. At half health glass rains: stand between the marks. Stomp it when its song ends!' },
  mumbai: { name: 'Makaralı Gösterici', nameEn: 'The Reel Projector', hp: 4, moves: ['squeeze', 'rally'], fury: 'shadow', speed: 0.95, tier: 3, w: 32, h: 34, taunt: 'Alçak ışığı atla, yükseğin altından geç; film kutusunu atla ya da dash’le geri yolla. Yarı canda gölgen peşine düşer: durma. Film kopunca üstüne bas!', tauntEn: 'Jump the low light, duck the high one; jump the film can or dash it back. At half health your shadow hunts you: keep moving. Stomp it when the film snaps!' },
  nara: { name: 'Huysuz Mochi Havanı', nameEn: 'The Grumpy Mochi Mortar', hp: 4, moves: ['crush', 'skip'], fury: 'lunge', speed: 0.95, tier: 3, w: 34, h: 32, taunt: 'Yükselince çatlakların arasında dur, tokmağı dönünce ritimle zıpla. Yarı canda üstüne sıçrar: halkadan çekil. Tokmağı yapışınca üstüne bas!', tauntEn: 'When it rises, stand between the cracks; hop on the beat when its mallet swings. At half health it leaps: leave the ring. Stomp it when the mallet sticks!' },
}

export type BossState = 'sleep' | 'intro' | 'move' | 'warn' | 'attack' | 'tired' | 'hurt' | 'down'

export interface Boss extends Box {
  def: BossDef
  hp: number
  state: BossState
  move: BossMove
  timer: number
  dir: 1 | -1
  vx: number
  vy: number
  /** hareket içi sayaç: kaçıncı sıçrayış, kaçıncı atış */
  n: number
  /** hedef x (sıçrayışın ineceği, dalışın düşeceği, yerden çıkılacak yer) */
  tx: number
  /** canlandırma saati */
  t: number
  /** gövdenin sol kenarının gezebileceği aralık ve zemin üstü */
  min: number
  max: number
  floor: number
  /** yerin altındayken görünmez ve dokunulmaz */
  hidden: boolean
  /** yorgunluğun toplam süresi (sn): başındaki geri sayım buna göre boşalır */
  span?: number
  /** art arda kaç kez yerinde sıçradı (sıçrayış hedefi kendi yeri): üçüncüsüne izin verilmez */
  still?: number
  /** yağmurun sütunları ve üçlü atışın düşeceği yerler (gövde ortası x): işaret başında seçilir, işaret boyunca çizilir */
  cols?: number[]
  /** kalkan açık (`shield`): üstüne basılamaz, saldırı gibi yakar; yorgunken de kalkan duruyorsa basış sayılmaz */
  shield?: boolean
  /** kalkanın plakalarından hangilerine basıldı (bit maskesi; basılan plaka bu hamle boyunca yanık kalır) */
  plates?: number
  /** hamle içi geçen süre (sn): kalkanın süre sınırı */
  aux?: number
  /** öfke evresinde (`BossDef.fury`) */
  furious?: boolean
  /** İkizler'in tohumu (LCG durumu) */
  seed?: number
  /** yeni uyandı: gövdesi bu kadar süre daha yakmaz (`BOSS.wakeSoft`) */
  soft?: number
  /** dövüşün kaçıncı denemesi (ölünce artar; yalnız İkizler'de gerçeğin yerini değiştirir, hamle sırası hep aynıdır) */
  rot?: number
  /** hamle başındaki x (atılma) */
  ox?: number
  /** arenadaki tahta sahanlığın iki ucu (dünya x'i): İkizler altına inmez, tepeleri kapanırdı */
  perch?: readonly [number, number]
  /** İkizler (`decoy`): bu süzülüşte üç eşin gövde sol x'leri [gerçek, sahte, sahte] (diziler yerinde değişmez; anlık görüntü paylaşır) */
  twinFrom?: readonly number[]
  twinTo?: readonly number[]
  /** dağılan sahteler (bit maskesi) */
  popped?: number
  /** Gölgen (`shadow`): oyuncunun hamle başından beri izi, `shadowStep` arayla [orta x, ayak y, ...] (dizi yerinde değişmez) */
  trail?: readonly number[]
  /** yalnız görünüm: son yere/duvara çarpıştan ve öfkelenme anından beri geçen süre (sn) */
  landT?: number
  rageT?: number
  /** yalnız görünüm: durum/hamle değişiminden beri geçen süre, oyuncuya bakış (-1..1), gövde eğimi (-1..1), hasarın süresi */
  since?: number
  pst?: string
  look?: number
  lean?: number
  px0?: number
  /** Son işaretteki oyuncu merkezi. Bir sonraki yağmur / üçlü atış yalnız gerçekleşen kaçışı görür. */
  readX?: number
  /** Fırlatma öncesinde sabitlenen gerçek hedefler. Son anda yön değiştirerek kaçılabilir. */
  lockedAim?: number[]
  home: { x: number; y: number }
}

type BossTarget = Box & { vx: number; vy: number; dead: boolean; dashTime: number }

/** Boss dünyadan yalnız bunları ister: oyuncu, mermi listesi, olay kuyruğu. */
export interface BossHost {
  player: BossTarget
  /** co-op eşi: oyuncu balondayken boss onu hedefler, kalkan plakasına o da basar */
  partner?: BossTarget | null
  projectiles: Projectile[]
  events: GameEvent[]
  /** oyuncunun bu adımdan önceki ayak hizası: üstten mi geldi */
  prevFeet?: number
  /** kuralın yer çekimi çarpanı (Ay, Ağır); yoksa 1 */
  fallK?: number
}

export const BOSS = {
  /** basışın tepesini düşüş hızından hesaplayan yer çekimi (`PHYS.gravity` ile aynı; test bekler) */
  stompG: 980,
  /** yorgun boss'un iki yanında basışın sayıldığı pay (px) */
  stompSide: 14,
  intro: 1.3,
  hurt: 0.9,
  /** toslama yolcudan uzakta biterse: ilk `chargeNear` px bedava, ötesi yorgunluğa en çok `chargeWait` sn ekler */
  chargeNear: 96,
  chargeWait: 1.2,
  /** öbür hamlelerde: tepki ve son zıplayış için ayrılan süre; yol bununla birlikte pencereye sığmıyorsa pencere uzar (en çok `chargeWait`) */
  reachPad: 0.6,
  /** uyanınca gövdenin zararsız kaldığı süre: basıp yanında kalan (ya da son anda yetişen) yolcu çekilebilsin */
  wakeSoft: 0.5,
  /** yorgunluk süreleri (saniye): oyuncunun yanaşıp basması için pay */
  tired: { charge: 1.8, dive: 1.7, hop: 1.8, burrow: 1.6, throw: 2.0, sweep: 2.0, rain: 2.0, volley: 2.0, shield: 2.6, summon: 2.0, quake: 2.0, teleport: 2.0, lunge: 2.2, pull: 2.2, swipe: 2.0, crush: 2.2, decoy: 3.0, squeeze: 2.2, skip: 2.2, shadow: 3.0, snare: 1.7, rally: 1.9 },
  /**
   * Kalkan (`shield`): açılırken `shieldWarn` sn işaret (boss havalanır, plaka yanar), sonra kalkan plakaya basılana dek açık kalır; boss bu
   * sürede `shieldGap` arayla gökten yağmur yollar (işaret `shieldMark`, sütunlar yerde belli, plakadan uzak). Tek plaka vardır
   * (21 Aralık 2026, kullanıcı: "yukarıdayken plaka basmaları çok kötü duruyor, yere inmesi için daha tutarlı olsun"; eskiden iki uçta
   * iki plaka): kalkan açılırken oyuncuya uzak uçta yanar, boss havada onun hemen yanına süzülür ve ışık bağıyla plakaya bağlı asılı
   * durur. Basılınca kalkan kırılır, boss bağın ucuna, plakanın yanına düşer (`shieldFall` px/sn²; düştüğü süre yorgunluğa eklenir;
   * düşerken vurulursa düşüş sürer) ve yorulur. Süre sınırı yok; kilitlenme olmaz çünkü plaka hep yerde ve yağmur ona düşmez.
   * Plaka kenardan `plateInset` px içeride; basmak için ayakta durup merkezi `plateReach` px içinde olmak yeter.
   */
  /**
   * kalkan açıkken boss'un havadaki yüksekliği (gövdesi o sırada yakmaz, `touchBoss`). 135'ti: yatay telefonda boss'u sığdıran kadraj zemini indiriyor,
   * yanan plaka DASH'in ve yön çubuğunun altında kalıyordu; 98'de boss üst göstergenin ardındaydı (elle oynanan Hanoi, Isfahan; 1 Ocak 2027)
   */
  shieldHover: 72,
  /** gölge hamlesinde boss'un yerden yüksekliği: yol açık kalır, telefonda üst göstergenin ardına da girmez */
  shadowHover: 84,
  shieldWarn: 0.9,
  shieldGap: 1.6,
  shieldMark: 0.7,
  shieldFall: 2400,
  plateInset: 18,
  plateReach: 14,
  /** boss'un havada plakanın yanında durduğu yer: gövde kenarı ile plaka merkezi arası (px); düşünce plakadaki oyuncunun yanına iner */
  plateBeside: 26,
  /**
   * Yürüyüş (`summon`; 30 Aralık 2026, kullanıcı: "çıkardığı yaratıklara ne yapılacağı anlamsız"): küçük yaratıklar oyuncuya uzak uçta,
   * işaretli halkadan `summonGap` sn arayla tek sıra çıkar ve arenayı düz yürür (kovalamaz). Üstüne basılan (ya da dash yiyen) yaratık
   * boss'a fırlar (`kickMinion`), değince öbürleri kaçar ve boss uzun yorulur: tek basış yeter. Kimse basmazsa sıra öbür uçta
   * gömülünce boss kısa yorulur. `summonLife` yalnız güvenlik sınırı.
   */
  summonWarn: 0.8,
  summonLife: 12,
  summonSpeed: [85, 95, 105],
  summonCount: [2, 3, 3],
  summonGap: 1.15,
  summonW: 12,
  summonH: 9,
  /** ezilen yaratık boss'a bu hızla (px/sn) fırlar ve onu en az bu kadar (sn) yorar */
  summonThrow: 260,
  summonDazed: 2.8,
  /**
   * Yer sarsıntısı (`quake`): işaretli zemin parçaları (`quakeW` px) `quakeWarn` sn çatlar, sonra `quakeLife` sn dikenlenir.
   * Parçalar arası ≥ 1,2 parça boşluk kalır; sahanlıktaki oyuncu etkilenmez. Kademeye göre [parça sayısı] ve [dalga sayısı].
   */
  quakeWarn: 0.95,
  quakeChain: 0.7,
  quakeLife: 0.9,
  quakeW: 56,
  quakeRoom: 26,
  quakeZones: [2, 2, 3],
  quakeWaves: [2, 2, 3],
  /** Işınlanma (`teleport`): `tpWarn` sn işaret, `tpGone` sn görünmez, iniş yeri işarette yerde belli; ikinci ışınlanma (kademe 3) aynı işaretle (0,5 sn'ydi: dalgayı atlayan havada yakalanıyordu; Quito, elle oynandı) */
  tpWarn: 0.8,
  tpGone: 0.45,
  /** dalga `waveRise` kabardıktan sonra yürür: ikinci halka onu atlayan yolcunun altında açılmasın (elle oynanan Isfahan) */
  tpHold: 0.6,
  /**
   * Mermisiz hamleler (yalnız kademe 2-3). `lunge`: `lungeWarn` sn işaret (iniş yeri yerde; son `lungeLock` sn kilitli), `lungeLeap` sn'lik
   * alçak (`lungeArc` px) atılış, gövdesi yakar; kademe 3 ikinci kez atılır (`lungeChain` işaret). `pull`: `pullWarn` sn işaret,
   * `pullTime` sn boyunca `pullReach` px içindeki oyuncu boss'a çekilir (px/sn kademeye göre, `pullRamp` sn'de dolar, yakında
   * ×`pullNear`'a dek güçlenir; havada ×`pullAir`; dash bağışık); sonra `pullBiteWarn` sn işaretli ısırık: gövdenin iki yanında
   * `pullBite` px'lik yer bölgesi `pullBiteHold` sn yakar (çekilen oyuncu çekil ya da atla).
   * `swipe` (30 Aralık 2026, kullanıcı: "sağa sola vurmaları kötü"): her vuruşta oyuncuya döner, yetişmiyorsa en çok `swipeStep` px adım atar;
   * `swipeReach` x `swipeH` px'lik bölge vuruşun ineceği yerde baştan bellidir, `swipeHold` sn yakar. Kademeye göre 2/2/3 vuruş
   * (aralarında `swipeChain` sn işaret). Kademe 3'ün son vuruşu tam işaretlidir, yere saplanır ve oyuncuya doğru yer dalgası yollar.
   * `crush`: `crushWarn` sn işaret, çatlak şeritleri (`crushW` px) boss'un iki yanında `crushStep` sn arayla açılır, `crushLife` sn dikenli kalır.
   */
  lungeWarn: 1.0,
  lungeLock: 0.35,
  lungeChain: 0.7,
  lungeArc: 26,
  lungeMin: 0.4,
  lungeMax: 0.8,
  lungeSpeed: 340,
  pullWarn: 0.9,
  pullTime: 2.4,
  pullReach: 130,
  /** menzilin dışındaki oyuncuya yürüyüşü (px/sn; koşudan yavaş) */
  pullWalk: 70,
  pullSpeed: [34, 42, 50],
  pullAir: 0.6,
  pullRamp: 0.4,
  pullNear: 1.35,
  pullBite: 26,
  pullBiteWarn: 0.45,
  pullBiteHold: 0.25,
  swipeWarn: 0.8,
  swipeChain: [0.65, 0.65, 0.6],
  swipeStep: 44,
  swipeWalk: 130,
  swipeHold: 0.3,
  swipeReach: [42, 46, 52],
  swipeH: 12,
  swipeCount: [2, 2, 3],
  crushWarn: 0.95,
  crushW: 32,
  crushStep: 0.5,
  crushLife: 0.8,
  crushFirst: 50,
  crushGap: 80,
  crushStripes: [2, 2, 3],
  /**
   * İkizler (`decoy`): `decoyWarn` sn işaret (üç iniş yeri yerde), boss `decoyHover` px yükseğe süzülüp üçe ayrılır; her süzülüş
   * `decoyGlide` sn, kademeye göre `decoyLegs` kez (sonraki süzülüşte gerçek, komşusuyla yer değiştirir), sonra `decoyHang` sn asılı kalıp
   * inerler. Yerler arası `decoyGap` px. Yalnız gerçeğin yerde gölgesi vardır; sahteye basmak zararsızdır (`popTwin`).
   */
  decoyWarn: 0.9,
  decoyHover: 96,
  decoyGlide: [1.3, 1.2, 1.05],
  decoyLegs: [1, 1, 2],
  decoyHang: 0.4,
  decoyGap: 84,
  /**
   * Kıskaç (`squeeze`): `squeezeWarn` sn işaret, sonra oyuncuya yakın uçtan birinci perde, `squeezeGap` sn sonra öbür uçtan ikincisi çıkar ve
   * arenayı boydan boya geçer. Alçak perde `curtainLow` px boyundadır (atlanır), yüksek perdenin altı `curtainDuck` px boştur (yürünür).
   * Birinci perde yakın uçtan geldiği için yerinde duran oyuncuya ikisi en az `squeezeGap` arayla varır. Kademe 3'ün ikinci
   * turunda (`squeezeChain` işaret) sıra terstir: önce yüksek, sonra alçak.
   */
  squeezeWarn: 1.0,
  squeezeChain: 0.8,
  squeezeRounds: [1, 1, 2],
  squeezeSpeed: [105, 125, 145],
  squeezeGap: [1.1, 1.0, 0.9],
  curtainW: 8,
  curtainLow: 12,
  curtainDuck: 24,
  curtainTop: 130,
  /**
   * Halat (`skip`): boss arenanın iki ucuna bağlı halatı çevirir. `skipWarn` sn işaret (halat başların üstüne kalkar), sonra halat
   * `skipFirst` sn'de, ardından `skipGap` aralıklarla yeri süpürür: o an (±`skipHalf` sn) zeminin `skipH` px üstü yanar. Kaçacak yer
   * yoktur, cevap ritimdir: her vuruşta zıpla. Aralık zıplamadan (~0,64 sn) hep uzundur.
   */
  skipWarn: 1.1,
  skipFirst: 0.9,
  skipGap: [[1.2], [1.15, 1.05], [1.1, 1.0, 0.92]] as readonly (readonly number[])[],
  skipHalf: 0.07,
  skipH: 8,
  skipEnd: 0.3,
  /**
   * Gölgen (`shadow`): boss havalanır, oyuncunun izini `shadowDelay` sn geriden yürüyen bir gölge bırakır (`shadowWarn` sn işaret:
   * gölge zararsız ve yerinde). `shadowTime` sn sürer, değmek yakar. İz yerde noktalarla görünür. Durma; dönünce gölgenin üstünden atla.
   */
  shadowWarn: 1.0,
  shadowDelay: [1.2, 1.1, 0.95],
  shadowTime: [3.0, 3.4, 4.0],
  shadowStep: 1 / 30,
  shadowW: 10,
  shadowH: 12,
  /**
   * Kapan (`snare`): `snareWarn` sn işaretli iki yere `snareW` px'lik kapan kurar (değmek yakar), sonra oyuncuya sıçrar (`snareAim` sn
   * halka, son `snareLock` sn kilitli; `snareLeap` sn havada). İnişte gövde ortası kapana `snareReach` px'ten yakınsa kapan boss'u yakalar:
   * `snareHeld` sn yorgun. Hiç yakalanmazsa `snareLeaps` sıçrayıştan sonra kısa yorulur.
   */
  snareWarn: 1.0,
  snareW: 24,
  snareH: 7,
  snareReach: 52,
  snareAim: 0.8,
  snareLock: 0.45,
  snareLeap: 0.6,
  snareArc: 54,
  snareLeaps: [3, 3, 4],
  snareHeld: 3.0,
  snareLife: 30,
  /**
   * Ralli (`rally`): boss biraz çekilir (`rallyRoom` px, en çok `rallyBackoff` sn), yerden tek top yollar (`rallyWarn` işaret, sonrakiler
   * `rallyChain`); top üstünden atlanır ya da dash ile geri sektirilir. Boss'a dönen top onu `rallyDazed` sn yorar; kademe 3 ilk dönüşü
   * tutup (`rallyCatch` işaret) hızlı topla (`rallyFast`) karşılar, ikincisinde yorulur. Hiç sektirilmezse `rallyCount` toptan sonra yorulur.
   */
  rallyWarn: 0.8,
  rallyChain: 0.55,
  /** atış yönü işaretin son bu kadarında (sn) değişmez */
  rallyLock: 0.35,
  rallyCatch: 0.65,
  rallyRoom: 120,
  rallyBackoff: 0.9,
  rallySpeed: [120, 140, 155],
  rallyFast: 185,
  rallyReturn: 300,
  rallyCount: [2, 3, 3],
  rallyGap: 0.9,
  rallySize: 10,
  rallyDazed: 2.8,
  /** oyuncu gövdenin bu kadar yakınındayken (px) boss yüz çevirmez: dibinde zıplayan yolcuda sağa sola titriyordu */
  faceDead: 10,
  /** yeni hamlelerin işareti hep bu kadar uzun sürer (eskiden her seferinde 1,04-1,20 arası rastgeleydi: ritim öğrenilemiyordu) */
  tell: 1.12,
  /** öfke evresi: hız ve hamleler arası bekleme çarpanı */
  furyPace: 1.12,
  furyRush: 1.15,
  /**
   * Yer dalgası (`sweep`): boss yere vurur, iki yana yerden dalga gider (9 px boy: zıplayan aşar, zıplama ~0,64 sn havada,
   * dalgalar arası ≥ 0,85 sn). Dalga arenayı geçerken çok az gömülür ve arena kadar yol alınca yere girip söner.
   * Kademeye göre [1, 2, 3] sırasıyla: hız, dalga sayısı, zincirdeki dalgadan önceki işaret (ilk işaret `sweepWarn`).
   */
  sweepWarn: 0.75,
  /** basılınca uyanan boss'un ilk dalgası bu kadar geç gelir: basan yolcu onun dibindedir (Pisa, elle oynandı) */
  sweepAfterHit: 0.35,
  sweepSpeed: [110, 140, 155],
  sweepWaves: [2, 2, 3],
  sweepChain: [0.6, 0.5, 0.5],
  sweepH: 9,
  /** savurmanın sonundaki dalganın hız katı */
  swipeWave: 0.7,
  /** dalga doğduktan sonra boss'un çöküp kalktığı süre (saldırı; dokunmak yakar) */
  sweepHold: 0.35,
  /**
   * Gök yağmuru (`rain`): işaret sürerken sütunlar yerde parlar, sonra nesneler `rainDrop` px yukarıdan düşer (~0,67 sn).
   * Sütunlar arası en az 3,5 karo (nesne 10 px, oyuncu 14 px: aralarında rahat durulur). Kademe 2-3 oyuncunun varacağı
   * yere göre kurar; ikinci ve üçüncü yağmur yarım aralık kayar (bir önceki boşluğa düşer: yer değiştirmek gerekir).
   * Bir yağmur yere inmeden sonrakinin işareti başlamaz.
   */
  rainWarn: 0.8,
  rainChain: 0.55,
  rainDrop: 130,
  rainV0: 40,
  rainG: 420,
  rainGap: [64, 56, 56],
  rainCols: [3, 3, 4],
  rainVolleys: [1, 2, 3],
  /**
   * Üçlü atış (`volley`): üç yüksek kavisli mermi aynı anda, düşecekleri yerler aralıklı (`volleyGap`); yerler işaretin
   * başında seçilir ve işaret boyunca yerde görünür. Kademe 2-3'te ikinci ve üçüncü salvo yarım aralık kayar.
   * Bir salvo inmeden sonrakinin işareti başlamaz.
   */
  volleyWarn: 0.7,
  volleyChain: 0.5,
  volleyGap: [64, 56, 56],
  volleys: [1, 2, 3],
  hover: 74,
  /** dalış işaretinin son bölümü (sn): bu süre kalınca yer sabitlenir, çekilen oyuncunun peşinden kaymaz */
  diveLock: 0.2,
  hopAir: 0.95,
  hopHeight: 58,
  lobAir: 1.0,
  lobG: 560,
  /** alçak atış (kademe 3): gövde hizasından, neredeyse düz gider; üstünden atlanır */
  lowAir: 0.7,
  lowG: 160,
  /**
   * Uzak hedefte uçuş uzar (30 Kasım 2026, kullanıcı: atış kısa kalıyordu). Boss atmadan önce uzak köşeye çekilir, oyuncu
   * ~310 px ötede kalır; eskiden yatay hız 190 px/sn ile kesildiği için mermi ~190 px'te yere iniyordu. Artık yatay hız
   * bu sınırı aşacaksa uçuş süresi uzar (en çok `airMax` kat): mermi arenanın her yerine varır, uzaktaki atış biraz daha
   * yüksek ve okunur gelir
   */
  /** atıştan önce uzak köşeye en çok bu kadar çekilir (sn): sonra nerede olursa olsun atar */
  throwMove: 4.5,
  /** oyuncu çekildiği yöne geçerse en çok bu kadar kez öbür köşeye döner */
  throwTurns: 2,
  aimLock: 0.16,
  /** Tek salvoluk hafıza. Kaçışın en çok %10’unu kapatır, aralığı daraltmaz. */
  dodgeWeight: 0.1,
  lobTop: 190,
  lowTop: 300,
  airMax: 1.5,
  /** öngörülü nişan (kademe 2-3) oyuncunun hızını en çok bu kadar sayar (koşu hızı; dash sayılmaz) */
  leadMax: 100,
  /** şok dalgası (kademe 3): yerden gider, giderek yere gömülür ve söner (ömrü ~0,6 sn, menzili ~80 px) */
  waveSpeed: 130,
  waveG: 30,
  /** dalga yola çıkmadan önce boss'un dibinde kabarır (sn): yakında duran oyuncunun görüp zıplayacak payı (elle oynanan Dubai ve Hanoi) */
  waveRise: 0.2,
  /** alt sınırlar (sn): ilk işaret, zincirin sonraki işareti, yorgunluk (kademe 2-3) */
  warnMin: 0.6,
  /** iki boss'lu arenada öbürü saldırırken en çok bu kadar sıra beklenir (sn) */
  turnWait: 1.5,
  chainMin: 0.45,
  tiredMin: 1.6,
} as const

/** AI tohumu: boss adı + arena + deneme sayısı (dünyadan türer, Math.random yok) */
function seedFor(def: BossDef, min: number, max: number, rot: number): number {
  let h = 2166136261
  for (let i = 0; i < def.name.length; i++) h = Math.imul(h ^ def.name.charCodeAt(i), 16777619)
  return (Math.imul(h ^ Math.round(min * 7 + max * 13), 16777619) + rot * 7919) >>> 0
}

/** tohumlu sözde-rastgele (LCG): [0,1); durum boss'ta tutulur, anlık görüntüyle geri yüklenir */
function roll(b: Boss): number {
  b.seed = (Math.imul(b.seed ?? 1, 1664525) + 1013904223) >>> 0
  return b.seed / 4294967296
}

export function makeBoss(def: BossDef, x: number, floor: number, min: number, max: number, rot = 0): Boss {
  const hx = Math.min(max, Math.max(min, x))
  return { seed: seedFor(def, min, max, rot), rot, since: 0, look: 0, lean: 0, px0: hx, def, x: hx, y: floor - def.h, w: def.w, h: def.h, hp: def.hp, state: 'sleep', move: def.moves[0], timer: 0, dir: -1, vx: 0, vy: 0, n: 0, tx: hx, t: 0, min, max, floor, hidden: def.moves[0] === 'burrow', home: { x: hx, y: floor - def.h }, still: 0, readX: undefined, lockedAim: undefined, cols: undefined, twinFrom: undefined, twinTo: undefined, trail: undefined, popped: 0, landT: undefined, rageT: undefined, span: undefined, shield: false, plates: 0, aux: 0, furious: false }
}

export function resetBoss(b: Boss) {
  Object.assign(b, makeBoss(b.def, b.home.x, b.floor, b.min, b.max, (b.rot ?? 0) + 1))
}

/** yerden çıkış delikleri: arenaya eşit aralıkla dizilir */
export function burrowHoles(b: Boss): number[] {
  const n = Math.max(3, Math.min(5, Math.round((b.max - b.min) / (T * 5))))
  return Array.from({ length: n }, (_, i) => b.min + ((b.max - b.min) * (i + 0.5)) / n)
}

/** oyuncuya en yakın delik (`skip` dışında) */
function nearestHole(b: Boss, pcx: number, skip: number | null): number {
  let best = NaN
  for (const h of burrowHoles(b)) if (h !== skip && !(Math.abs(h + b.w / 2 - pcx) >= Math.abs(best + b.w / 2 - pcx))) best = h
  return best
}

/** asıl candan kaç can gitti: fazladan can (bonus) bitmeden boss hızlanmaz, kısalmaz */
const lost = (b: Boss) => Math.max(0, b.def.hp - (b.def.bonus ?? 0) - b.hp)
const pace = (b: Boss) => b.def.speed * (1 + 0.1 * lost(b)) * (b.furious ? BOSS.furyPace : 1)
/** son can öfkesi (kademe 2-3): hamleler arası bekleme kısalır; işaret ve yorgunluk kısalmaz */
/** öfke: kademe 2-3'te son iki canda (üç canlıda son canda) hamleler arası bekleme kısalır */
const rageAt = (b: Boss) => (b.def.hp - (b.def.bonus ?? 0) >= 4 ? 2 : 1)
const rush = (b: Boss) => (b.def.tier > 1 && b.hp <= rageAt(b) ? 1.25 : 1) * (b.furious ? BOSS.furyRush : 1)
/** can bu değere inince (asıl canın yarısı) öfke evresi başlar */
const furyAt = (b: Boss) => Math.ceil((b.def.hp - (b.def.bonus ?? 0)) / 2)
const clampX = (b: Boss, x: number) => Math.min(b.max, Math.max(b.min, x))

/** Oyuncunun `air` sn sonra varacağı yer (gövde ortası). Kademe 1 hızı saymaz: durduğu yer. */
function ahead(b: Boss, host: BossHost, air: number): number {
  const p = host.player
  const c = p.x + p.w / 2
  if (b.def.tier === 1) return c
  const v = Math.max(-BOSS.leadMax, Math.min(BOSS.leadMax, p.vx))
  return Math.min(b.max + b.w, Math.max(b.min, c + v * air))
}

/** Şok dalgası: inişte iki yana, yerden giden ve kısa sürede sönen mermi; üstünden atlanır ya da uzakta durulur. */
function shock(b: Boss, host: BossHost) {
  for (const d of [-1, 1]) host.projectiles.push({ x: d > 0 ? b.x + b.w : b.x - 8, y: b.floor - 9, w: 8, h: 7, vx: d * BOSS.waveSpeed, vy: 0, g: BOSS.waveG, rise: BOSS.waveRise })
}

/** işareti `BOSS.tell` katı süren hamleler (eskilerin ritmi kayıtta ölçüldü, olduğu gibi durur) */
const NEW_MOVES: ReadonlySet<BossMove> = new Set(['lunge', 'pull', 'swipe', 'crush', 'decoy', 'squeeze', 'skip', 'shadow', 'snare', 'rally'])
const tell = (b: Boss) => (NEW_MOVES.has(b.move) ? BOSS.tell : 1)

/**
 * Sıradaki hamle: tasarımcının sırası, her can için bir hamle; vuruş kaçırılırsa aynı hamle yinelenir, böylece öğrenilir. Öfke
 * evresine giren boss önce yeni hamlesini (`fury`) oynar. Rastgelelik ve oyuncuya göre değişen seçim yoktur (30 Aralık 2026,
 * kullanıcı: "bazı boss'ların hareketleri çok tutarsız"): her denemede dövüş aynı sırayla gelir.
 */
function pickMove(b: Boss): BossMove {
  const { moves, fury, hp } = b.def
  const k = hp - b.hp
  const turn = hp - furyAt(b)
  if (!b.furious || !fury || k < turn) return moves[k % moves.length]
  return k === turn ? fury : moves[(k - 1) % moves.length]
}

/** oyuncuya döner; tam dibindeyken yönünü korur */
function face(b: Boss, pcx: number) {
  const d = pcx - (b.x + b.w / 2)
  if (Math.abs(d) > BOSS.faceDead) b.dir = d > 0 ? 1 : -1
}

function begin(b: Boss, host: BossHost) {
  dropTwins(b, host)
  b.move = pickMove(b)
  b.ox = b.x
  b.shield = false
  b.plates = 0
  b.aux = 0
  b.n = 0
  b.still = 0
  b.readX = undefined
  b.lockedAim = b.cols = undefined
  b.trail = undefined
  b.vx = 0
  b.vy = 0
  b.hidden = false
  const px = host.player.x + host.player.w / 2
  b.dir = px > b.x + b.w / 2 ? 1 : -1
  switch (b.move) {
    case 'charge':
      b.state = 'move'
      b.timer = 0
      break
    case 'throw': {
      // Çekileceği köşe hamlenin başında bir kez seçilir (30 Kasım 2026, kullanıcı: boss takılıyor, atmayı unutuyor).
      // Eskiden "oyuncudan uzak köşe" her karede yeniden seçiliyordu: oyuncu arenanın ortasında gidip gelince hedef köşe
      // sürekli yer değiştiriyor, boss hiç varamayıp atışa geçmiyordu
      b.state = 'move'
      b.timer = 0
      b.tx = px < (b.min + b.max + b.w) / 2 ? b.max : b.min
      break
    }
    case 'dive':
      b.state = 'move'
      b.timer = 1.7 / (pace(b) * rush(b))
      break
    case 'hop':
      b.state = 'warn'
      b.timer = 0.6
      break
    case 'burrow':
      b.state = 'move'
      b.hidden = true
      b.timer = 1.0 / (pace(b) * rush(b))
      break
    case 'sweep':
      b.state = 'warn'
      b.timer = BOSS.sweepWarn
      break
    case 'rain':
      b.state = 'warn'
      b.timer = BOSS.rainWarn
      planColumns(b, host)
      break
    case 'volley':
      b.state = 'warn'
      b.timer = BOSS.volleyWarn
      planColumns(b, host)
      break
    case 'shield':
      b.state = 'warn'
      b.timer = BOSS.shieldWarn
      b.shield = true
      // plaka oyuncuya uzak uçta (aux: 0 sol, 1 sağ): yağmurun altından ona gidilir, boss onun yanında asılı durur
      b.aux = host.player.x + host.player.w / 2 < b.min + (b.max + b.w - b.min) / 2 ? 1 : 0
      host.events.push({ type: 'bossFx', what: 'shieldUp', x: b.x + b.w / 2, y: b.y })
      break
    case 'summon':
      b.state = 'warn'
      b.timer = BOSS.summonWarn
      // sıra oyuncuya uzak uçtan çıkar, yakın uca yürür (aux: yürüyüş yönü)
      b.aux = host.player.x + host.player.w / 2 < b.min + (b.max + b.w - b.min) / 2 ? -1 : 1
      b.cols = [summonSpot(b)]
      break
    case 'quake':
      b.state = 'warn'
      b.timer = BOSS.quakeWarn
      b.cols = quakeZones(b, host)
      break
    case 'teleport':
      b.state = 'warn'
      b.timer = BOSS.tpWarn
      b.tx = teleportSpot(b, host)
      break
    case 'lunge':
      b.state = 'warn'
      b.timer = BOSS.lungeWarn
      b.tx = lungeSpot(b, host)
      break
    case 'pull':
      b.state = 'warn'
      b.timer = BOSS.pullWarn
      break
    case 'swipe':
      aimSwipe(b, px)
      break
    case 'crush':
      b.state = 'warn'
      b.timer = BOSS.crushWarn
      b.cols = crushSpots(b)
      break
    case 'decoy': {
      b.state = 'warn'
      b.timer = BOSS.decoyWarn
      const spots = decoySpots(b)
      b.cols = spots.map((x) => x + b.w / 2)
      // gerçeğin yeri tohumdan; hep yer değiştirir (boss'un durduğu yere düşen seçilmez), sahteler öbür ikisine
      const open = spots.filter((x) => Math.abs(x - b.x) > 12)
      const real = open[Math.floor(roll(b) * open.length)]
      b.twinTo = [real, ...spots.filter((x) => x !== real)]
      break
    }
    case 'squeeze':
      b.state = 'warn'
      b.timer = BOSS.squeezeWarn
      squeezeSide(b, host)
      break
    case 'skip':
      b.state = 'warn'
      b.timer = BOSS.skipWarn
      break
    case 'shadow':
      b.state = 'warn'
      b.timer = BOSS.shadowWarn
      host.events.push({ type: 'bossFx', what: 'shadow', x: px, y: b.floor })
      break
    case 'snare':
      b.state = 'warn'
      b.timer = BOSS.snareWarn
      b.cols = snareSpots(b)
      break
    case 'rally':
      b.state = 'move'
      b.timer = 0
      break
  }
  if (b.state === 'warn') b.timer *= tell(b)
}

/** `lunge` iniş yeri (gövde sol kenarı): oyuncunun (kademe 2-3'te varacağı yerin) altı; en az 3 karo uzağa atlar */
function lungeSpot(b: Boss, host: BossHost): number {
  const want = clampX(b, ahead(b, host, 0.6) - b.w / 2)
  const bx = b.x
  if (Math.abs(want - bx) >= T * 3) return want
  const dir = host.player.x + host.player.w / 2 >= b.x + b.w / 2 ? 1 : -1
  const far = clampX(b, bx + dir * T * 3)
  return Math.abs(far - bx) >= T * 3 - 1 ? far : clampX(b, bx - dir * T * 3)
}

/** `crush` çatlak şeritlerinin merkezleri (boss'un iki yanında, arenanın içinde kalanlar), yakından uzağa */
function crushSpots(b: Boss): number[] {
  const out: number[] = []
  const cx = b.x + b.w / 2
  for (let k = 0; k < BOSS.crushStripes[b.def.tier - 1]; k++) {
    const o = b.w / 2 + BOSS.crushFirst + BOSS.crushGap * k
    for (const c of [cx - o, cx + o]) if (c - BOSS.crushW / 2 >= b.min && c + BOSS.crushW / 2 <= b.max + b.w) out.push(c)
  }
  return out
}

/**
 * `decoy` iniş yerleri (gövde sol x): arenanın ortasında eşit aralıklı üç yer. Sahanlık varsa ikisi onun iki yanında, üçüncüsü
 * kurayla sol ya da sağ dışta: sahanlığın altına inince doğru gölgeyi bulan bile tepesine basamıyordu (Valensiya, elle oynandı).
 */
function decoySpots(b: Boss): number[] {
  if (b.perch) {
    const l = b.perch[0] - 2 - b.w
    const r = b.perch[1] + 2
    const out = roll(b) < 0.5 ? [l - BOSS.decoyGap, l, r] : [l, r, r + BOSS.decoyGap]
    // geniş sahanlıkta (düzenleyici haritası) iki yan birbirine komşu sayılmaz, yer değiştirecek eş kalmaz: eski dizilim
    if (out[0] >= b.min && out[2] <= b.max && r - l < BOSS.decoyGap * 1.5) return out
  }
  const gap = Math.min(BOSS.decoyGap, (b.max - b.min) / 2.2)
  const mid = (b.min + b.max) / 2
  return [mid - gap, mid, mid + gap]
}

/**
 * Ayaktaki sahteler (gövde sol x, sıra no). Yerleri gerçeğin süzülüşünden okunur (`b.x`): çizim adımlar arasında `b.x`i ara değerleyince
 * sahteler de onunla akar, ayrıca saklanmaz. Yüksekliği boss'unkiyle aynıdır.
 */
export function bossTwins(b: Boss): { i: number; x: number }[] {
  const { twinFrom: from, twinTo: to } = b
  if (!from || !to || b.hidden) return []
  const u = Math.abs(to[0] - from[0]) < 1 ? 1 : Math.min(1, Math.max(0, (b.x - from[0]) / (to[0] - from[0])))
  return [1, 2].filter((i) => !((b.popped ?? 0) & (1 << i))).map((i) => ({ i, x: from[i] + (to[i] - from[i]) * u }))
}

/** hamle bitince kalan sahteler puf diye söner */
function dropTwins(b: Boss, host: BossHost) {
  for (const q of bossTwins(b)) host.events.push({ type: 'bossFx', what: 'decoyPop', x: q.x + b.w / 2, y: b.y + b.h / 2 })
  b.twinFrom = b.twinTo = undefined
  b.popped = 0
}

/** Oyuncu bir sahteye bastı (ya da dash'le girdi): sahte dağılır, ceza yok. Basışta true (sim oyuncuyu hafifçe sektirir). */
export function popTwin(b: Boss, host: BossHost): boolean {
  if (!b.twinFrom) return false
  const p = host.player
  for (const q of bossTwins(b)) {
    if (!(p.x + 1 < q.x + b.w && p.x + p.w - 1 > q.x && p.y + 1 < b.y + b.h && p.y + p.h - 1 > b.y)) continue
    const stomp = (host.prevFeet !== undefined && host.prevFeet <= b.y + 4 && p.vy > -150) || (p.vy > 0 && p.y + p.h - b.y < b.h * 0.5)
    // yerde yandan değmek hiçbir şey yapmaz (gerçeği de yorgunken öyledir); tepesine düşen sahte ise dağılır
    if (!stomp && p.dashTime <= 0 && b.state !== 'attack') continue
    b.popped = (b.popped ?? 0) | (1 << q.i)
    host.events.push({ type: 'bossFx', what: 'decoyPop', x: q.x + b.w / 2, y: b.y + b.h / 2 })
    return stomp && p.dashTime <= 0
  }
  return false
}

/** `squeeze`: birinci perde oyuncuya yakın uçtan çıkar (aux: -1 sol, 1 sağ) */
function squeezeSide(b: Boss, host: BossHost) {
  b.aux = host.player.x + host.player.w / 2 < (b.min + b.max + b.w) / 2 ? -1 : 1
}

/** `squeeze` bu turun iki perdesi, çıkış sırasıyla: hangi uç (merkez x), yürüyüş yönü, alçak mı */
export function squeezeCurtains(b: Boss): { x: number; dir: number; low: boolean }[] {
  const side = b.aux || 1
  const lowFirst = b.n % 2 === 0
  return [side, -side].map((s, i) => ({ x: s < 0 ? b.min + BOSS.curtainW / 2 : b.max + b.w - BOSS.curtainW / 2, dir: -s, low: (i === 0) === lowFirst }))
}

/** perdenin arenayı boydan boya geçme süresi (sn) */
const squeezeCross = (b: Boss) => (b.max + b.w - b.min - BOSS.curtainW) / BOSS.squeezeSpeed[b.def.tier - 1]

function curtain(b: Boss, host: BossHost, i: number) {
  const c = squeezeCurtains(b)[i]
  const h = c.low ? BOSS.curtainLow : BOSS.curtainTop - BOSS.curtainDuck
  const y = b.floor - (c.low ? BOSS.curtainLow : BOSS.curtainTop)
  host.projectiles.push({ x: c.x - BOSS.curtainW / 2, y, w: BOSS.curtainW, h, vx: c.dir * BOSS.squeezeSpeed[b.def.tier - 1], kind: c.low ? 'low' : 'high', life: squeezeCross(b) })
  host.events.push({ type: 'bossFx', what: 'squeeze', x: c.x, y: b.floor })
}

/** `skip`: halatın yere değdiği anlar (saldırı başından sn) */
export function skipBeats(b: Boss): number[] {
  const out: number[] = [BOSS.skipFirst]
  for (const g of BOSS.skipGap[b.def.tier - 1]) out.push(out[out.length - 1] + g)
  return out
}

/** `throw`: hamledeki salvo sayısı */
const throwRounds = (b: Boss) => (b.def.tier > 1 ? 4 : 3)

/** Tur sayan hamlede [bütün turlar, kalan]: halatın vuruşları, atışın salvoları (boss'un üstünde noktalar); yoksa null */
export function bossRounds(b: Boss): [number, number] | null {
  if (b.hidden || (b.state !== 'warn' && b.state !== 'attack')) return null
  const rope = skipRope(b)
  if (rope) return [skipBeats(b).length, rope.left]
  // savurma peş peşe gelir: kaçıncısı olduğu görünür (elle oynanan Şian)
  if (b.move === 'swipe') return [BOSS.swipeCount[b.def.tier - 1], Math.max(0, BOSS.swipeCount[b.def.tier - 1] - b.n)]
  return b.move === 'throw' ? [throwRounds(b), Math.max(0, throwRounds(b) - b.n)] : null
}

/** `skip`: halatın şu anki yüksekliği (0 yerde, 1 başların üstünde), iniyor mu ve kaç vuruş kaldı; işarette yukarıdadır */
export function skipRope(b: Boss): { up: number; down: boolean; left: number; next: number } | null {
  if (b.move !== 'skip' || (b.state !== 'warn' && b.state !== 'attack')) return null
  const beats = skipBeats(b)
  if (b.state === 'warn') return { up: 1, down: false, left: beats.length, next: b.timer + beats[0] }
  const t = b.aux ?? 0
  const i = beats.findIndex((x) => x >= t)
  // son vuruştan sonra halat yarım tur kalkar ve biter
  if (i < 0) return { up: (1 - Math.cos(Math.PI * Math.min(1, (t - beats[beats.length - 1]) / BOSS.skipEnd))) / 2, down: false, left: 0, next: Infinity }
  // ilk tur tepeden başlar (yarım tur)
  const u = i === 0 ? 0.5 + (0.5 * t) / beats[0] : (t - beats[i - 1]) / (beats[i] - beats[i - 1])
  return { up: (1 - Math.cos(u * Math.PI * 2)) / 2, down: u >= 0.5, left: beats.length - i, next: beats[i] - t }
}

/** `shadow`: gölgenin şu anki yeri (orta x, ayak y) ve izdeki yeri (örnek no); hamle başında oyuncunun ilk yerinde bekler */
export function bossShadow(b: Boss): { x: number; y: number; at: number } | null {
  const tr = b.trail
  if (b.move !== 'shadow' || !tr || tr.length < 2 || (b.state !== 'warn' && b.state !== 'attack')) return null
  const last = tr.length / 2 - 1
  const at = Math.min(last, Math.max(0, ((b.aux ?? 0) - BOSS.shadowDelay[b.def.tier - 1]) / BOSS.shadowStep))
  const i = Math.floor(at)
  const j = Math.min(last, i + 1)
  const f = at - i
  return { x: tr[i * 2] + (tr[j * 2] - tr[i * 2]) * f, y: tr[i * 2 + 1] + (tr[j * 2 + 1] - tr[i * 2 + 1]) * f, at }
}

/** `snare` kapanlarının yerleri (merkez x): arenanın iki yanında, duvardan ve birbirinden uzak */
function snareSpots(b: Boss): number[] {
  const w = b.max + b.w - b.min
  return [b.min + w * 0.28, b.min + w * 0.72]
}

/** boss'un kendi kapanları (iki boss'lu arenada öbürününkine dokunmaz) */
const clearTraps = (b: Boss, host: BossHost) => {
  for (const q of host.projectiles) if (q.kind === 'trap' && b.cols?.some((c) => Math.abs(c - (q.x + q.w / 2)) < 1)) q.life = 0
}

/** `rally`: oyuncu topa dash ile girdi (sim çağırır): top hızla geri döner, artık oyuncuyu yakmaz */
export function bounceOrb(q: Projectile, host: BossHost) {
  q.kind = 'back'
  q.vx = -Math.sign(q.vx || 1) * BOSS.rallyReturn
  q.life = 3
  host.events.push({ type: 'bossFx', what: 'rallyBack', x: q.x + q.w / 2, y: q.y + q.h / 2 })
}

/** Üstüne basılan (ya da dash yiyen) yaratık boss'a fırlar; yolda oyuncuyu yakmaz (sim çağırır). */
export function kickMinion(q: Projectile, b: Boss | null, host: BossHost) {
  if (b?.move !== 'summon' || b.state === 'down') {
    q.life = 0
    return
  }
  q.kind = 'thrown'
  q.vx = Math.sign(b.x + b.w / 2 - (q.x + q.w / 2) || 1) * BOSS.summonThrow
  q.life = 3
  host.events.push({ type: 'bossFx', what: 'summonKick', x: q.x + q.w / 2, y: q.y })
}

/** hamle bitti: yorgunluk en az `secs` sn (kapana yakalanan, topu yiyen boss) */
function daze(b: Boss, secs: number) {
  tire(b)
  b.timer = b.span = Math.max(b.timer, secs)
}

/** `swipe` savuruşunun boyu (px, kademeye göre) */
export const swipeReach = (b: Boss): number => BOSS.swipeReach[b.def.tier - 1]

/** bu savuruş kademe 3'ün yere saplanan son vuruşu mu (işarette `n` yapılan savuruş sayısıdır, saldırıda bu savuruş da sayılmıştır) */
export const swipeSlam = (b: Boss): boolean =>
  b.move === 'swipe' && b.def.tier === 3 && (b.state === 'attack' ? b.n : b.n + 1) >= BOSS.swipeCount[2]

/** savuruşa hazırlanır: oyuncuya döner; bölge ona yetişmiyorsa adımının biteceği yer (`tx`) baştan bellidir */
function aimSwipe(b: Boss, pcx: number) {
  face(b, pcx)
  const gap = Math.abs(pcx - (b.x + b.w / 2)) - b.w / 2
  b.tx = clampX(b, b.x + b.dir * Math.min(BOSS.swipeStep, Math.max(0, gap - swipeReach(b) * 0.6)))
  b.state = 'warn'
  b.timer = b.n === 0 || swipeSlam(b) ? BOSS.swipeWarn : BOSS.swipeChain[b.def.tier - 1]
}

/** `swipe` bölgesi: hamlenin o anki yönünde */
function swipeZone(b: Boss): { x: number; y: number; w: number; h: number } {
  const r = swipeReach(b)
  return { x: b.dir > 0 ? b.x + b.w : b.x - r, y: b.floor - BOSS.swipeH, w: r, h: BOSS.swipeH }
}

/** `pull` ısırığı (çekişin sonu): gövdenin iki yanında `pullBite` px'lik yer bölgesi */
function biteZone(b: Boss): { x: number; y: number; w: number; h: number } {
  return { x: b.x - BOSS.pullBite, y: b.floor - BOSS.swipeH, w: b.w + 2 * BOSS.pullBite, h: BOSS.swipeH }
}

/** savurma/ısırık işaretlerinin yerdeki merkezleri (çizim ve ses için) */
function sideCues(b: Boss, r: number, both: boolean): number[] {
  const c = b.x + b.w / 2
  const o = b.w / 2 + r / 2
  return both ? [c - o, c + o] : [c + b.dir * o]
}

/** `pull`: şu an oyuncuya uygulanan yatay sürükleme (px/sn, işaretli); sim bunu çarpışmalı hareketle uygular. Dash bağışık. */
export function bossPull(b: Boss, p: { x: number; w: number; dashTime: number; dead: boolean; vy?: number }, grounded: boolean): number {
  if (b.move !== 'pull' || b.state !== 'attack' || b.n !== 0 || p.dead || p.dashTime > 0) return 0
  const d = b.x + b.w / 2 - (p.x + p.w / 2)
  if (Math.abs(d) > BOSS.pullReach || Math.abs(d) < 2) return 0
  // çekiş birden kapmaz: `pullRamp` sn'de dolar (kaçmaya başlayan okur); yaklaştıkça güçlenir ama koşudan hep yavaş
  const ramp = Math.min(1, (BOSS.pullTime - b.timer) / BOSS.pullRamp)
  const near = 1 + (BOSS.pullNear - 1) * (1 - Math.abs(d) / BOSS.pullReach)
  return Math.sign(d) * BOSS.pullSpeed[b.def.tier - 1] * ramp * near * (grounded ? 1 : BOSS.pullAir)
}

/** boss'un yakan yer/gövde dışı bölgesi (şu an): `swipe` saldırıdayken kol/kuyruk bölgesi, `pull` ısırığında iki yan */
export function bossZone(b: Boss): { x: number; y: number; w: number; h: number } | null {
  if (b.state !== 'attack') return null
  if (b.move === 'swipe') return swipeZone(b)
  if (b.move === 'pull' && b.n === 1) return biteZone(b)
  if (b.move === 'skip') {
    const t = b.aux ?? 0
    return skipBeats(b).some((x) => Math.abs(x - t) <= BOSS.skipHalf) ? { x: b.min, y: b.floor - BOSS.skipH, w: b.max + b.w - b.min, h: BOSS.skipH } : null
  }
  if (b.move === 'shadow') {
    const s = bossShadow(b)
    return s && { x: s.x - BOSS.shadowW / 2, y: s.y - BOSS.shadowH, w: BOSS.shadowW, h: BOSS.shadowH }
  }
  return null
}

/** kalkan plakasının merkezi (tek eleman): kalkan açılırken oyuncuya uzak uç (`aux`) */
export function platePoints(b: Boss): number[] {
  return [b.aux ? b.max + b.w - BOSS.plateInset : b.min + BOSS.plateInset]
}

/** kalkanlı boss'un havada durduğu gövde sol x'i: plakanın arena ortası yanında, düşünce plakadaki oyuncunun yanına iner */
export function plateHover(b: Boss): number {
  const [x] = platePoints(b)
  return clampX(b, b.aux ? x - BOSS.plateBeside - b.w : x + BOSS.plateBeside)
}

/** yürüyüşün çıktığı yer (merkez x): yürüyüş yönünün (`aux`) tersindeki uç */
function summonSpot(b: Boss): number {
  return (b.aux ?? 1) > 0 ? b.min + BOSS.summonW : b.max + b.w - BOSS.summonW
}

/** sarsıntı parçalarının merkezleri: birincisi oyuncunun varacağı yerde, öbürleri ≥ 1,2 parça boşlukla ortaya doğru */
function quakeZones(b: Boss, host: BossHost): number[] {
  const i = b.def.tier - 1
  const half = BOSS.quakeW / 2
  const lead = ahead(b, host, BOSS.quakeWarn + 0.2)
  const xs = spread(b, lead, BOSS.quakeW * 2.2, BOSS.quakeZones[i], b.n % 2 === 1)
  const [lo, hi] = [b.min, b.max + b.w]
  // boss ile duvar arasında kalan oyuncu: cebin tamamı çatlıyor, kaçacak yer kalmıyordu (Los Angeles, elle oynandı). Çatlak boss'un altına
  // kayar, duvar dibinde `quakeRoom` px boş kalır
  const right = host.player.x + host.player.w / 2 > b.x + b.w / 2
  const pocket = right ? hi - b.x - b.w : b.x - lo
  const tight = pocket < BOSS.quakeW + 2 * BOSS.quakeRoom
  return xs.map((x) => {
    const inPocket = tight && (right ? x + half > b.x + b.w : x - half < b.x)
    const room = inPocket ? BOSS.quakeRoom : 0
    return Math.min(hi - half - (right ? room : 0), Math.max(lo + half + (right ? 0 : room), x))
  })
}

/** ışınlanma yeri (gövde sol x): oyuncunun varacağı yer; arenanın içinde */
function teleportSpot(b: Boss, host: BossHost): number {
  return clampX(b, ahead(b, host, BOSS.tpWarn + BOSS.tpGone) - b.w / 2)
}

/** yaşayan yardımcılar */
const minions = (host: BossHost) => host.projectiles.filter((q) => q.kind === 'minion' && (q.life ?? 1) > 0)

/** yağmur nesnesinin düşüş süresi (sn): `rainDrop` yukarıdan, ilk hız `rainV0`, yerçekimi `rainG`, 10 px boy */
const rainFall = () => {
  const d = BOSS.rainDrop - 10
  return (-BOSS.rainV0 + Math.sqrt(BOSS.rainV0 * BOSS.rainV0 + 2 * BOSS.rainG * d)) / BOSS.rainG
}

/**
 * Aralıklı yerler: `center`dan `gap` arayla `count` nokta, hepsi arenanın içinde. Noktalar merkezden dışa sırayla, önce
 * arenanın ortasına doğru (`side`) seçilir; dışarı taşan atlanır, yerine öbür yandaki gelir: duvarın dibindeki oyuncuya da
 * aynı sayıda nokta düşer ve aralarında boşluk kalır. Kaymalı salvo (`shift`) yarım aralık ortaya doğru kayar.
 */
function spread(b: Boss, center: number, gap: number, count: number, shift: boolean): number[] {
  const lo = b.min + 5
  const hi = b.max + b.w - 5
  const side = center < (lo + hi) / 2 ? 1 : -1
  const base = shift ? 0.5 : 0
  const out: number[] = []
  for (let j = 0; out.length < count && j < 12; j++) {
    // 0, +1, -1, +2, -2 …: önce ortaya doğru
    const k = base + (j % 2 === 1 ? (j + 1) / 2 : -j / 2)
    const x = center + k * gap * side
    if (x >= lo && x <= hi) out.push(x)
  }
  out.sort((p, q) => p - q)
  return out.length ? out : [Math.min(hi, Math.max(lo, center))]
}

/** İlk işaretten sonrakiler daha kısa. Önceki kaçışın yönü anlık koşuyla çelişiyorsa yeni yön öncelikli.
 * Kademe 3, durmuş ya da aynı yana kaçan oyuncunun bir önceki kaçışından en çok %10 aralık öğrenir.
 * Yalnız işarete girerken çalışır: yerler sonrasında oynamaz. */
function planColumns(b: Boss, host: BossHost) {
  const i = b.def.tier - 1
  const rain = b.move === 'rain' || b.move === 'shield'
  const gap = rain ? BOSS.rainGap[i] : BOSS.volleyGap[i]
  const center = host.player.x + host.player.w / 2
  const travel = center - (b.readX ?? center)
  // kalkanın yağmuru oyuncunun durduğu yeri işaretler (varacağı yeri değil): plakalara koşan oyuncu hedefin önüne geçer
  let lead = b.move === 'shield' ? center : ahead(b, host, b.timer + (rain ? rainFall() : BOSS.lobAir))
  if (b.def.tier === 3 && b.move !== 'shield' && travel * host.player.vx >= 0) {
    lead += Math.max(-gap, Math.min(gap, travel)) * BOSS.dodgeWeight
    lead = Math.min(b.max + b.w, Math.max(b.min, lead))
  }
  b.readX = center
  b.cols = spread(b, lead, gap, rain ? BOSS.rainCols[i] : 3, b.n % 2 === 1)
  // plakaların çevresi güvenli: kalkanın yağmuru oraya düşmez (plakaya varan oyuncu yağmura yakalanmaz)
  if (b.move === 'shield') b.cols = b.cols.filter((x) => platePoints(b).every((q) => Math.abs(x - q) > BOSS.plateReach + 14))
}

/** yer dalgası: boss'un iki yanından yerden gider; arena kadar yol alınca yere gömülüp söner */
function sweepWave(b: Boss, host: BossHost, only?: 1 | -1, k = 1) {
  const v = BOSS.sweepSpeed[b.def.tier - 1] * k
  const life = (b.max + b.w - b.min + 2 * T) / v
  // ortası zeminden h/2 yukarıda: `life` sn'de o kadar gömülür
  const g = BOSS.sweepH / (life * life)
  for (const d of only ? [only] : [-1, 1]) host.projectiles.push({ x: d > 0 ? b.x + b.w : b.x - 10, y: b.floor - BOSS.sweepH, w: 10, h: BOSS.sweepH, vx: d * v, vy: 0, g, kind: 'wave' })
}

/** havadan (kırılan kalkan) yorulan ya da düşerken vurulan boss yere düşer; inişte toz */
function fallDown(b: Boss, host: BossHost, dt: number) {
  if (b.y >= b.floor - b.h) return
  b.vy += BOSS.shieldFall * dt
  b.y = Math.min(b.floor - b.h, b.y + b.vy * dt)
  if (b.y >= b.floor - b.h) {
    b.vy = 0
    host.events.push({ type: 'thud', x: b.x + b.w / 2, y: b.floor })
  }
}

function tire(b: Boss, fall = false) {
  b.state = 'tired'
  b.timer = BOSS.tired[b.move] / (1 + 0.06 * lost(b))
  if (b.def.tier > 1) b.timer = Math.max(BOSS.tiredMin, b.timer)
  b.vx = 0
  b.vy = 0
  // havadan (kalkan) yorulan boss ışınlanır gibi yere oturmaz, düşer: yorgunluk penceresi düşüş kadar uzar, yerde kısalmaz
  const drop = b.floor - b.h - b.y
  if (fall && drop > 1) b.timer += Math.sqrt((2 * drop) / BOSS.shieldFall)
  else b.y = b.floor - b.h
  b.span = b.timer
}

/** atış türünün uçuş süresi: yakında sabit, uzakta yatay hız sınırını aşmasın diye uzar */
export function airFor(b: Boss, cx: number, low: boolean) {
  const base = low ? BOSS.lowAir : BOSS.lobAir
  const dist = Math.abs(cx - (b.x + b.w / 2))
  return Math.min(base * BOSS.airMax, Math.max(base, dist / (low ? BOSS.lowTop : BOSS.lobTop)))
}

/** Kavisli atış: `cx` (gövde ortası) hedefine düşer. Alçak atış gövde hizasından çıkar, hızlı ve düze yakın gider. */
function lobAt(b: Boss, host: BossHost, cx: number, low: boolean): number {
  const air = airFor(b, cx, low)
  const g = low ? BOSS.lowG : BOSS.lobG
  const sx = b.x + b.w / 2 - 4
  const sy = low ? b.floor - 18 : b.y + 2
  const vx = (cx - 4 - sx) / air
  host.projectiles.push({ x: sx, y: sy, w: 8, h: 8, vx, vy: -g * air * 0.5 + (b.floor - 8 - sy) / air, g, land: cx, floor: b.floor })
  return air
}

/** varacağı yer: uçuş süresi hedefe bağlı olduğundan birkaç kez yaklaştırılır (öngörü ile uçuş birbirini tutar) */
function aim(b: Boss, host: BossHost, low: boolean) {
  let there = host.player.x + host.player.w / 2
  for (let i = 0; i < 6; i++) there = ahead(b, host, airFor(b, there, low))
  return there
}

/**
 * Bir salvo. Kademe 1: oyuncunun durduğu yere (yürüyenin arkasında kalır). Kademe 2: hızına göre varacağı yere.
 * Kademe 3: iki mermi (durduğu yere ve varacağı yere); salvolar sırayla yüksek ve alçak kavisli.
 */
export function throwTargets(b: Boss, host: BossHost): { xs: number[]; low: boolean } {
  const p = host.player
  const here = p.x + p.w / 2
  const low = b.def.tier === 3 && b.n % 2 === 1
  if (b.lockedAim) return { xs: b.lockedAim, low }
  const there = aim(b, host, low)
  // kademe 3: duran oyuncuda iki mermi aynı yere düşerdi, tek mermi yeter
  if (b.def.tier === 3) return { xs: Math.abs(there - here) > 12 ? [here, there] : [here], low }
  return { xs: [there], low: false }
}

/**
 * Boss'un şu anki işaretinin okunur hedefleri (çizim için; dünyayı değiştirmez): atışta mermilerin şimdi atılsa düşeceği
 * yerler (kademe 2 son anda sabitler, 3 son ana dek izler, atılınca gölgeye döner), yağmurda sütunlar, üçlü atışta üç düşüş yeri.
 * İşaret yoksa boş.
 */
export function bossCues(b: Boss, host: BossHost): number[] {
  if (b.move === 'teleport' && (b.state === 'warn' || (b.state === 'attack' && b.hidden))) return [b.tx + b.w / 2]
  if (b.move === 'decoy' && (b.state === 'warn' || b.state === 'attack')) return b.cols ?? []
  // kapan: önce iki kapanın yeri, sonra sıçrayışın ineceği yer (havadayken de)
  if (b.move === 'snare' && (b.state === 'warn' || b.state === 'attack')) return b.n === 0 ? (b.cols ?? []) : [b.tx + b.w / 2]
  // üçlü atış: mermiler havadayken de inecekleri yer belli kalır (elle oynanan Karlovy Vary: halka tam o an siliniyordu)
  if (b.move === 'volley' && b.state === 'attack' && !b.hidden) return b.cols ?? []
  // henüz açılmamış şeridin işareti dikeni çıkana dek durur: erken silinince yer temiz sanılıyordu
  if (b.move === 'crush' && b.state === 'attack') return (b.cols ?? []).filter((c) => Math.abs(c - b.x - b.w / 2) > b.w / 2 + BOSS.crushFirst + BOSS.crushGap * b.n - 2)
  if (b.state !== 'warn' || b.hidden) return []
  if (b.move === 'squeeze') return squeezeCurtains(b).map((c) => c.x)
  if (b.move === 'lunge') return [b.tx + b.w / 2]
  // bölge, atılan adımın sonundaki yerinde gösterilir
  if (b.move === 'swipe') return sideCues({ ...b, x: b.state === 'warn' ? b.tx : b.x }, swipeReach(b), false)
  if (b.move === 'pull') return b.n === 1 ? sideCues(b, BOSS.pullBite, true) : []
  if (b.move === 'crush') return b.cols ?? []
  if (b.move === 'shield' || b.move === 'summon' || b.move === 'quake') return b.cols ?? []
  if (b.move === 'throw') return throwTargets(b, host).xs
  if (b.move === 'rain' || b.move === 'volley') return b.cols ?? []
  return []
}

function lob(b: Boss, host: BossHost): number {
  const { xs, low } = throwTargets(b, host)
  let air = 0
  for (const x of xs) air = Math.max(air, lobAt(b, host, x, low))
  host.events.push({ type: 'shoot' })
  // uzak hedef yüzünden fazladan uçuş süresi (yakında 0)
  return air - (low ? BOSS.lowAir : BOSS.lobAir)
}

/** saldırıda (işaret ya da saldırı, görünür) */
const busy = (o: Boss | null | undefined) => !!o && !o.hidden && (o.state === 'warn' || o.state === 'attack')

/** yerden gelen hamleler: işaretleri pes, havadan gelenlerinki tiz duyulur (kulak da hangi yana kaçacağını bilsin) */
const GROUND_MOVES = new Set<BossMove>(['charge', 'sweep', 'burrow', 'swipe', 'crush', 'quake', 'lunge', 'pull', 'skip', 'snare', 'summon', 'rally'])

/**
 * `rival`: aynı arenadaki öbür boss (Çifte Boss Rush, Co-op Boss Kapışması). Biri işaret verip saldırırken öbürü yeni hamleye
 * başlamaz, en çok `BOSS.turnWait` sn sırasını bekler (30 Kasım 2026: atışlar arenanın her yerine varınca iki boss'un mermisi
 * üst üste biniyor, kaçışsız örüntü doğuyordu). Bekleyen boss olduğu durumda kalır (yorgunsa basılır).
 */
export function updateBoss(b: Boss, host: BossHost, dt: number, rival?: Boss | null) {
  const x0 = b.x
  const was = b.state
  const up = b.y < b.floor - b.h - 1
  // 1. oyuncu balondayken boss saldırısının ortasında donmaz: ayaktaki eşi hedefler
  const lead = host.player
  const p = lead.dead && host.partner && !host.partner.dead ? host.partner : lead
  host.player = p
  try {
    stepBoss(b, host, dt, rival)
  } finally {
    host.player = lead
  }
  if (b.state === 'warn' && was !== 'warn') host.events.push({ type: 'bossFx', what: GROUND_MOVES.has(b.move) ? 'warnLow' : 'warnHigh', x: b.x + b.w / 2, y: b.y })
  // toslama uzakta biterse yorgunluk yolcunun koşup yetişeceği kadar uzar
  if (b.state === 'tired' && was === 'attack' && b.move === 'charge') {
    const far = Math.abs(p.x + p.w / 2 - (b.x + b.w / 2)) - BOSS.chargeNear
    b.span = b.timer += Math.min(BOSS.chargeWait, Math.max(0, far / 100))
  } else if (b.state === 'tired' && was === 'attack') {
    // atışlardan kaçan yolcu uzağa düşer: koşup yetişemeyeceği pencere uzar (27 Aralık 2026, elle oynanan Guanajuato)
    const need = Math.abs(p.x + p.w / 2 - (b.x + b.w / 2)) / 100 + BOSS.reachPad
    b.span = b.timer += Math.min(BOSS.chargeWait, Math.max(0, need - b.timer))
  }
  if ((was === 'hurt' || was === 'tired') && (b.state === 'warn' || b.state === 'move')) b.soft = BOSS.wakeSoft
  else if (b.soft) b.soft = Math.max(0, b.soft - dt)
  if (was === 'hurt' && b.state === 'warn' && b.move === 'sweep') b.timer += BOSS.sweepAfterHit
  // yalnız görünüm: yere iniş ve duvara tosma anı (gövde ezilip yaylanır), öfkelenme anı
  const slam = (up && b.y >= b.floor - b.h - 0.01) || (b.move === 'charge' && was === 'attack' && b.state !== 'attack')
  b.landT = slam ? 0 : b.landT === undefined ? undefined : b.landT + dt
  if (b.rageT !== undefined) b.rageT += dt
  // zincirdeki ve yürüyüşten sonraki işaretler de aynı katla sürer (hamle başındakiler `begin`de)
  if (b.state === 'warn' && (was === 'attack' || was === 'move')) b.timer *= tell(b)
  // yalnız görünüm ve AI bağlamı: durum değişiminden beri süre, oyuncuya bakış, gövde eğimi, oyuncunun durduğu süre
  const key = `${b.state}:${b.move}`
  if (b.pst !== key) {
    b.pst = key
    b.since = 0
  } else b.since = (b.since ?? 0) + dt
  const rate = Math.min(1, dt * 8)
  const want = Math.max(-1, Math.min(1, (p.x + p.w / 2 - (b.x + b.w / 2)) / 90))
  b.look = (b.look ?? 0) + (want - (b.look ?? 0)) * rate
  const v = dt > 0 ? (b.x - x0) / dt : 0
  b.lean = (b.lean ?? 0) + (Math.max(-1, Math.min(1, v / 180)) - (b.lean ?? 0)) * Math.min(1, dt * 10)
}

function stepBoss(b: Boss, host: BossHost, dt: number, rival?: Boss | null) {
  const p = host.player
  b.t += dt
  const k = pace(b)
  const tier = b.def.tier
  const pcx = p.x + p.w / 2
  const bcx = () => b.x + b.w / 2
  switch (b.state) {
    case 'sleep':
      // oyuncu meydana adım atınca uyanır
      if (!p.dead && pcx > b.min - T && pcx < b.max + b.w + T) {
        b.state = 'intro'
        b.timer = BOSS.intro
        b.hidden = false
        b.dir = pcx > bcx() ? 1 : -1
        host.events.push({ type: 'bossWake', x: bcx(), y: b.y })
      }
      return
    case 'intro':
      b.timer -= dt
      if (b.timer <= 0 && (!busy(rival) || b.timer <= -BOSS.turnWait)) begin(b, host)
      return
    case 'hurt': {
      b.timer -= dt
      // vuruş geri tepmesi yalnız görünümdür (bossDraw omurga); konum değişmez: oyuncu tehlikeye itilmez. Kalkanı kırılıp düşerken
      // vurulan boss düşüşünü sürdürür (havada asılı kalıp sonraki hamleyi havadan oynamaz)
      fallDown(b, host, dt)
      if (b.timer <= 0 && (!busy(rival) || b.timer <= -BOSS.turnWait)) begin(b, host)
      return
    }
    case 'tired':
      b.timer -= dt
      fallDown(b, host, dt)
      if (b.timer <= 0 && (!busy(rival) || b.timer <= -BOSS.turnWait)) begin(b, host)
      return
    case 'down':
      // yenildikten sonra geçen süre: çizim veda sahnesini buna göre oynatır
      b.timer += dt
      return
  }
  // halat oyuncuya bağlı değildir: co-op'ta biri düşünce yere yapışıp kalmaz, eş ritmi sürdürür
  if (p.dead && b.move !== 'skip') return

  switch (b.move) {
    case 'charge': {
      if (b.state === 'move') {
        // oyuncuya dön, biraz yaklaş; yeterince bakınca işaret ver
        face(b, pcx)
        b.timer += dt
        if (Math.abs(pcx - bcx()) > T * 7) b.x = Math.min(b.max, Math.max(b.min, b.x + b.dir * 30 * k * dt))
        if (b.timer > (tier > 1 ? 0.65 / (k * rush(b)) : 0.9 / k)) {
          b.state = 'warn'
          b.timer = 0.75
        }
      } else if (b.state === 'warn') {
        b.timer -= dt
        if (b.timer <= 0) b.state = 'attack'
      } else {
        b.x += b.dir * (tier === 1 ? 150 : tier === 2 ? 195 : 175) * k * dt
        if (b.x <= b.min || b.x >= b.max) {
          b.x = clampX(b, b.x)
          if (tier === 3 && b.n === 0) {
            // duvardan seker: kısa bir işaretle döner, bir kez daha toslar
            b.n = 1
            b.dir = b.dir > 0 ? -1 : 1
            b.state = 'warn'
            b.timer = 0.5
          } else tire(b)
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.y + b.h })
        }
      }
      break
    }
    case 'dive': {
      const top = b.floor - BOSS.hover - b.h
      if (b.state === 'move') {
        // havalan ve oyuncunun tepesine süzül
        b.y = Math.max(top, b.y - 110 * dt)
        const want = Math.min(b.max, Math.max(b.min, pcx - b.w / 2))
        const step = 62 * k * dt
        b.x += Math.max(-step, Math.min(step, want - b.x))
        b.dir = want > b.x ? 1 : -1
        if (b.y <= top) b.timer -= dt
        if (b.timer <= 0) {
          b.state = 'warn'
          b.timer = b.n > 0 ? 0.5 : 0.7
          b.tx = b.x
        }
      } else if (b.state === 'warn') {
        if (tier > 1 && b.timer > BOSS.diveLock) {
          // işaretin başında hâlâ hafifçe oyuncuya kayar; son anda (`diveLock`) yeri sabittir
          const step = 26 * k * dt
          b.x += Math.max(-step, Math.min(step, clampX(b, pcx - b.w / 2) - b.x))
          b.tx = b.x
        }
        b.timer -= dt
        if (b.timer <= 0) {
          b.state = 'attack'
          b.vy = 120
        }
      } else {
        b.vy = Math.min(380, b.vy + 900 * dt)
        b.y += b.vy * dt
        if (b.y >= b.floor - b.h) {
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
          // kademe 2 ve 3: iniş iki yana şok dalgası yollar (üstünden atlanır)
          if (tier > 1) {
            b.y = b.floor - b.h
            shock(b, host)
          }
          if (tier === 3 && b.n === 0) {
            // yorulmaz: yeniden yükselir, kısa işaretle ikinci kez dalar
            b.n = 1
            b.vy = 0
            b.state = 'move'
            b.timer = 0.5 / (k * rush(b))
          } else tire(b)
        }
      }
      break
    }
    case 'hop': {
      if (b.state === 'warn') {
        b.timer -= dt
        if (b.timer <= 0) {
          // iniş yeri kalkışta belli olur: oyuncu altından koşabilir
          const reach = T * 7
          const want = clampX(b, ahead(b, host, BOSS.hopAir) - b.w / 2)
          b.tx = Math.max(b.x - reach, Math.min(b.x + reach, want))
          // art arda yerinde sekmez (1 Aralık 2026, kullanıcı: boss kendi üstünde üç kez zıplıyordu; hedef duvara sıkışınca
          // boss'un kendi yeri çıkıyordu): en çok iki kez yerinde iner, üçüncüsünde arenanın ortasına doğru sıçrar
          const still = Math.abs(b.tx - b.x) < 4
          if (still && (b.still ?? 0) >= 2) b.tx = clampX(b, b.x + (bcx() < (b.min + b.max + b.w) / 2 ? 1 : -1) * T * 3)
          b.still = still && Math.abs(b.tx - b.x) < 4 ? (b.still ?? 0) + 1 : 0
          b.dir = b.tx >= b.x ? 1 : -1
          b.vx = (b.tx - b.x) / BOSS.hopAir
          b.timer = 0
          b.state = 'attack'
        }
      } else {
        b.timer += dt
        const u = Math.min(1, b.timer / BOSS.hopAir)
        b.x += b.vx * dt
        b.x = Math.min(b.max, Math.max(b.min, b.x))
        b.y = b.floor - b.h - BOSS.hopHeight * 4 * u * (1 - u)
        if (u >= 1) {
          b.y = b.floor - b.h
          b.n++
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
          if (tier === 3) shock(b, host)
          if (b.n >= (tier > 1 ? 4 : 3)) tire(b)
          else {
            b.state = 'warn'
            b.timer = tier === 1 ? 0.45 / k : tier === 2 ? BOSS.chainMin : 0.5
          }
        }
      }
      break
    }
    case 'burrow': {
      if (b.state === 'move') {
        b.timer -= dt
        if (b.timer <= 0) {
          // oyuncuya en yakın delik: kabarır, oyuncu kenara çekilir
          b.x = b.tx = nearestHole(b, pcx, null)
          b.y = b.floor - b.h
          b.state = 'warn'
          // kademe 3: ilk kabarma sahtedir (n = 1), asıl delik ardından kabarır
          b.n = tier === 3 ? 1 : 0
          b.timer = tier === 3 ? BOSS.warnMin : 0.9
        }
      } else if (b.state === 'warn') {
        b.timer -= dt
        if (b.timer <= 0 && b.n === 1) {
          // sahte kabarma söner; başka, oyuncuya en yakın delik gerçek işaretle kabarır
          b.n = 2
          b.x = b.tx = nearestHole(b, pcx, b.x)
          b.timer = 0.75
        } else if (b.timer <= 0) {
          b.hidden = false
          b.state = 'attack'
          b.timer = 0.9 / k
          face(b, pcx)
          // çıkar çıkmaz yerden bir şey savurur: üstünden atlanır (kademe 2-3: iki yana da)
          for (const d of tier > 1 ? [-1, 1] : [b.dir]) host.projectiles.push({ x: d > 0 ? b.x + b.w : b.x - 8, y: b.floor - 9, w: 8, h: 7, vx: d * 80 * k })
          host.events.push({ type: 'shoot' })
        }
      } else {
        b.timer -= dt
        if (b.timer <= 0) tire(b)
      }
      break
    }
    case 'throw': {
      if (b.state === 'move') {
        // hamlenin başında seçilen köşeye çekilir. Oyuncu o yöne geçerse öbür köşeye döner, ama en çok `throwTurns` kez:
        // sonra oyuncunun üstüne yürümez, olduğu yerden atar. Oyuncu ne yaparsa yapsın en geç `throwMove` sn sonra atar
        // (`n` atıştan önce dönüş sayacıdır, işarette sıfırlanır)
        const step = 70 * k * dt
        let toward = Math.sign(b.tx - b.x) === Math.sign(pcx - bcx())
        if (toward && b.n < BOSS.throwTurns) {
          b.tx = b.tx === b.max ? b.min : b.max
          b.n++
          toward = false
        }
        if (!toward) b.x += Math.max(-step, Math.min(step, b.tx - b.x))
        face(b, pcx)
        b.timer += dt
        if (toward || Math.abs(b.tx - b.x) < 0.5 || b.timer >= BOSS.throwMove) {
          b.n = 0
          b.state = 'warn'
          b.timer = 0.6
        }
      } else if (b.state === 'warn') {
        if (!b.lockedAim) face(b, pcx)
        b.timer -= dt
        if (tier === 2 && !b.lockedAim && b.timer <= BOSS.aimLock) b.lockedAim = throwTargets(b, host).xs
        if (b.timer <= 0) {
          const extra = lob(b, host)
          b.lockedAim = undefined
          b.n++
          b.state = 'attack'
          // kademe 3 sırayla yüksek ve alçak atar: uzak atış uzun uçtuğunda sonraki salvo o kadar gecikir, yüksek mermi
          // yere inmeden alçak salvo çıkmaz (aynı anda hem zıplanacak hem altından geçilecek mermi olmaz). Yakında ritim aynı
          b.timer = 0.55 / (k * rush(b)) + (tier === 3 ? extra : 0)
        }
      } else {
        b.timer -= dt
        if (b.timer <= 0) {
          if (b.n >= throwRounds(b)) tire(b)
          else {
            b.state = 'warn'
            b.timer = tier === 1 ? 0.4 : BOSS.chainMin
          }
        }
      }
      break
    }
    case 'sweep': {
      // yerinde durur, oyuncuya bakar; işaret biter bitmez yere vurur, iki yana dalga gider
      if (b.state === 'warn') {
        face(b, pcx)
        b.timer -= dt
        if (b.timer <= 0) {
          sweepWave(b, host)
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
          b.n++
          b.state = 'attack'
          b.timer = BOSS.sweepHold
        }
      } else {
        b.timer -= dt
        if (b.timer <= 0) {
          if (b.n >= BOSS.sweepWaves[tier - 1]) tire(b)
          else {
            b.state = 'warn'
            b.timer = BOSS.sweepChain[tier - 1]
          }
        }
      }
      break
    }
    case 'rain': {
      // sütunlar işaret boyunca yerde parlar; işaret bitince nesneler yukarıdan düşer. Yağmur inmeden yenisi işaretlenmez
      if (b.state === 'warn') {
        face(b, pcx)
        b.timer -= dt
        if (b.timer <= 0) {
          for (const x of b.cols ?? []) host.projectiles.push({ x: x - 5, y: b.floor - BOSS.rainDrop, w: 10, h: 10, vx: 0, vy: BOSS.rainV0, g: BOSS.rainG, land: x, floor: b.floor, kind: 'rain' })
          host.events.push({ type: 'shoot' })
          b.n++
          b.state = 'attack'
          b.timer = rainFall() + 0.05
        }
      } else {
        b.timer -= dt
        if (b.timer <= 0) {
          if (b.n >= BOSS.rainVolleys[tier - 1]) tire(b)
          else {
            b.state = 'warn'
            b.timer = BOSS.rainChain
            planColumns(b, host)
          }
        }
      }
      break
    }
    case 'volley': {
      // üç yüksek kavisli mermi aynı anda, işaretle gösterilen yerlere; salvo inmeden yenisi işaretlenmez
      if (b.state === 'warn') {
        face(b, pcx)
        b.timer -= dt
        if (b.timer <= 0) {
          let air = 0
          for (const x of b.cols ?? []) air = Math.max(air, lobAt(b, host, x, false))
          host.events.push({ type: 'shoot' })
          b.n++
          b.state = 'attack'
          b.timer = air + 0.05
        }
      } else {
        b.timer -= dt
        if (b.timer <= 0) {
          if (b.n >= BOSS.volleys[tier - 1]) tire(b)
          else {
            b.state = 'warn'
            b.timer = BOSS.volleyChain
            planColumns(b, host)
          }
        }
      }
      break
    }
    case 'shield': {
      // kalkan açıkken plakaya basılırsa kırılır; yağmur sütunları işaretle gelir; süre sınırı yok (tek çözüm plaka)
      const [px] = platePoints(b)
      // plaka kalkan kurulduktan sonra sayılır (işaret sürerken boss havalanıp plakanın yanına varır)
      const presses = (q: BossTarget) => !q.dead && q.y + q.h >= b.floor - 3 && Math.abs(q.x + q.w / 2 - px) <= BOSS.plateReach
      if (b.y <= b.floor - BOSS.shieldHover - b.h + 1 && (presses(p) || (host.partner && presses(host.partner)))) b.plates = 1
      if (b.plates === 1) {
        b.shield = false
        b.cols = undefined
        host.events.push({ type: 'bossFx', what: 'shieldBreak', x: bcx(), y: b.y })
        tire(b, true)
        break
      }
      // kalkan açıkken boss havada durur: plakaya giden yol onun gövdesinden geçmez
      b.y = Math.max(b.floor - BOSS.shieldHover - b.h, b.y - 220 * dt)
      // havalanınca plakanın yanına süzülür ve orada asılı kalır: kalkan kırılınca plakadaki oyuncunun yanına düşer
      if (b.y < b.floor - b.h - 50) {
        const step = 160 * k * dt
        b.x += Math.max(-step, Math.min(step, plateHover(b) - b.x))
      }
      face(b, pcx)
      b.timer -= dt
      if (b.state === 'warn') {
        if (b.timer <= 0) {
          if (b.cols) {
            for (const x of b.cols) host.projectiles.push({ x: x - 5, y: b.floor - BOSS.rainDrop, w: 10, h: 10, vx: 0, vy: BOSS.rainV0, g: BOSS.rainG, land: x, floor: b.floor, kind: 'rain' })
            host.events.push({ type: 'shoot' })
            b.n++
            b.cols = undefined
            b.timer = rainFall() + BOSS.shieldGap
          } else b.timer = BOSS.shieldGap
          b.state = 'attack'
        }
      } else if (b.timer <= 0) {
        b.state = 'warn'
        b.timer = BOSS.shieldMark
        planColumns(b, host)
      }
      break
    }
    case 'summon': {
      // yürüyüş: yaratıklar tek sıra, işaretli uçtan `summonGap` arayla çıkar ve karşı uca düz yürür; varınca yere gömülür.
      // Sıra bitip son yaratık da gömülünce (ya da ezilince) boss yorulur
      const dir = b.aux || 1
      const v = BOSS.summonSpeed[tier - 1] * dir
      const thrown = host.projectiles.filter((q) => q.kind === 'thrown' && (q.life ?? 1) > 0)
      if (thrown.some((q) => q.x < b.x + b.w && q.x + q.w > b.x)) {
        // boss kendi yaratığını yedi: öbürleri kaçar, uzun yorulur
        for (const q of [...thrown, ...minions(host)]) q.life = 0
        host.events.push({ type: 'bossFx', what: 'summonHit', x: bcx(), y: b.y })
        b.cols = undefined
        daze(b, BOSS.summonDazed)
        break
      }
      for (const m of minions(host)) {
        m.vx = v
        if (dir > 0 ? m.x + m.w >= b.max + b.w : m.x <= b.min) {
          m.life = 0
          host.events.push({ type: 'thud', x: m.x + m.w / 2, y: b.floor })
        }
      }
      face(b, pcx)
      b.timer -= dt
      if (b.state === 'warn') {
        if (b.timer <= 0) {
          const x = summonSpot(b)
          host.projectiles.push({ x: x - BOSS.summonW / 2, y: b.floor - BOSS.summonH, w: BOSS.summonW, h: BOSS.summonH, vx: v, kind: 'minion', life: BOSS.summonLife })
          host.events.push({ type: 'bossFx', what: 'summon', x, y: b.floor })
          b.n++
          // sıradaki çıkış da aynı halkadan; halka sıra bitene dek yerde kalır
          if (b.n >= BOSS.summonCount[tier - 1]) {
            b.cols = undefined
            b.state = 'attack'
            b.timer = BOSS.summonLife
          } else b.timer = BOSS.summonGap
        }
      } else if (b.timer <= 0 || (minions(host).length === 0 && thrown.length === 0)) {
        for (const m of minions(host)) m.life = 0
        tire(b)
      }
      break
    }
    case 'quake': {
      // işaretli zemin çatlar, sonra dikenlenir (parça başına dört dilim); sahanlıktaki ya da aradaki oyuncu etkilenmez
      face(b, pcx)
      b.timer -= dt
      if (b.state === 'warn') {
        if (b.timer <= 0) {
          const seg = BOSS.quakeW / 4
          for (const c of b.cols ?? []) for (let k = 0; k < 4; k++) host.projectiles.push({ x: c - BOSS.quakeW / 2 + k * seg, y: b.floor - 7, w: seg, h: 7, vx: 0, kind: 'quake', life: BOSS.quakeLife })
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
          host.events.push({ type: 'bossFx', what: 'quake', x: bcx(), y: b.floor })
          b.n++
          b.cols = undefined
          b.state = 'attack'
          b.timer = BOSS.quakeLife + 0.1
        }
      } else if (b.timer <= 0) {
        if (b.n >= BOSS.quakeWaves[tier - 1]) tire(b)
        else {
          b.state = 'warn'
          b.timer = BOSS.quakeChain
          b.cols = quakeZones(b, host)
        }
      }
      break
    }
    case 'teleport': {
      // işaret: iniş yeri yerde belli; sonra kaybolur, işaretli yere çıkar ve iner (şok dalgası); kademe 3 bir kez daha ışınlanır
      b.timer -= dt
      if (b.state === 'warn') {
        b.dir = b.tx + b.w / 2 > bcx() ? 1 : -1
        if (b.timer <= 0) {
          b.hidden = true
          b.state = 'attack'
          b.timer = BOSS.tpGone
          host.events.push({ type: 'bossFx', what: 'vanish', x: bcx(), y: b.y })
        }
      } else if (b.hidden) {
        if (b.timer <= 0) {
          b.hidden = false
          b.x = b.tx
          b.y = b.floor - b.h
          shock(b, host)
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
          host.events.push({ type: 'bossFx', what: 'appear', x: bcx(), y: b.y })
          b.n++
          b.timer = BOSS.tpHold
        }
      } else if (b.timer <= 0) {
        if (tier === 3 && b.n < 2) {
          b.state = 'warn'
          b.timer = BOSS.tpWarn
          b.tx = teleportSpot(b, host)
        } else tire(b)
      }
      break
    }
    case 'lunge': {
      // çömelir; iniş yeri ilk işaret boyunca oyuncuyu izler, son `lungeLock` sn kilitlenir; sonra alçak yayla oraya atılır
      if (b.state === 'warn') {
        b.timer -= dt
        if (b.timer > BOSS.lungeLock && tier > 1) b.tx = lungeSpot(b, host)
        b.dir = b.tx + b.w / 2 > bcx() ? 1 : -1
        if (b.timer <= 0) {
          b.ox = b.x
          b.state = 'attack'
          b.timer = 0
          b.aux = Math.min(BOSS.lungeMax, Math.max(BOSS.lungeMin, Math.abs(b.tx - b.x) / BOSS.lungeSpeed))
          host.events.push({ type: 'bossFx', what: 'lunge', x: bcx(), y: b.y })
        }
      } else {
        b.timer += dt
        const dur = b.aux || BOSS.lungeMin
        const u = Math.min(1, b.timer / dur)
        b.x = (b.ox ?? b.x) + (b.tx - (b.ox ?? b.x)) * u
        b.y = b.floor - b.h - BOSS.lungeArc * 4 * u * (1 - u)
        if (u >= 1) {
          b.x = b.tx
          b.y = b.floor - b.h
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
          if (tier === 3 && b.n === 0) {
            b.n = 1
            b.state = 'warn'
            b.timer = BOSS.lungeChain
            b.tx = lungeSpot(b, host)
          } else tire(b)
        }
      }
      break
    }
    case 'pull': {
      // içine çeker: sürükleme sim'de (`bossPull`); oyuncu menzilin dışındaysa üstüne yürür (uzakta duranı 3 sn boş bekletiyordu). Çekiş bitince ağzını kapar:
      // `n` 0 çekiş, 1 ısırık (işarette iki yan yerde belli, saldırıda `bossZone` yakar)
      face(b, pcx)
      b.timer -= dt
      if (b.n === 0 && Math.abs(pcx - bcx()) > BOSS.pullReach * 0.75) b.x = clampX(b, b.x + b.dir * BOSS.pullWalk * dt)
      if (b.timer > 0) break
      if (b.state === 'warn') {
        b.state = 'attack'
        b.timer = b.n === 0 ? BOSS.pullTime : BOSS.pullBiteHold
        host.events.push({ type: 'bossFx', what: b.n === 0 ? 'pull' : 'swipe', x: bcx(), y: b.n === 0 ? b.y : b.floor })
      } else if (b.n === 0) {
        b.n = 1
        b.state = 'warn'
        b.timer = BOSS.pullBiteWarn
      } else tire(b)
      break
    }
    case 'swipe': {
      // kol/kuyruk: işarette bölge yerde belli (bossCues), boss oraya bir adım atar; saldırıda `bossZone` yakar
      b.timer -= dt
      if (b.state === 'warn') {
        const step = BOSS.swipeWalk * dt
        b.x += Math.max(-step, Math.min(step, b.tx - b.x))
        if (b.timer <= 0) {
          b.x = b.tx
          b.n++
          b.state = 'attack'
          b.timer = BOSS.swipeHold
          for (const x of sideCues(b, swipeReach(b), false)) host.events.push({ type: 'bossFx', what: 'swipe', x, y: b.floor })
          if (swipeSlam(b)) {
            // savurmanın bölgesinden yeni kaçan yolcu dibinde doğan dalgayı görüp atlayabilsin (elle oynanan Bruges)
            sweepWave(b, host, b.dir, BOSS.swipeWave)
            host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
          }
        }
      } else if (b.timer <= 0) {
        if (b.n >= BOSS.swipeCount[tier - 1]) tire(b)
        else aimSwipe(b, pcx)
      }
      break
    }
    case 'crush': {
      // yere çöker: boss'un iki yanındaki şeritler sırayla çatlar (yakından uzağa), `quake` dikenleriyle aynı tehlike
      if (b.state === 'warn') {
        b.timer -= dt
        if (b.timer <= 0) {
          b.state = 'attack'
          b.aux = 0
          b.n = 0
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
          host.events.push({ type: 'bossFx', what: 'crush', x: bcx(), y: b.floor })
        }
      } else {
        const stripes = BOSS.crushStripes[tier - 1]
        const e = (b.aux ?? 0) + dt
        b.aux = e
        while (b.n < stripes && e >= b.n * BOSS.crushStep) {
          const o = b.w / 2 + BOSS.crushFirst + BOSS.crushGap * b.n
          for (const c of b.cols ?? []) {
            if (Math.abs(Math.abs(c - bcx()) - o) > 1) continue
            const seg = BOSS.crushW / 4
            for (let k = 0; k < 4; k++) host.projectiles.push({ x: c - BOSS.crushW / 2 + k * seg, y: b.floor - 7, w: seg, h: 7, vx: 0, kind: 'quake', life: BOSS.crushLife })
          }
          if (b.n > 0) host.events.push({ type: 'thud', x: bcx() + o, y: b.floor })
          b.n++
        }
        if (b.n >= stripes && e >= (stripes - 1) * BOSS.crushStep + BOSS.crushLife + 0.05) {
          b.cols = undefined
          tire(b)
        }
      }
      break
    }
    case 'decoy': {
      // işaret → havada üçe ayrılıp süzülür (`n`: biten süzülüş) → asılı kalır → üçü birden iner ve yorulur
      const legs = BOSS.decoyLegs[tier - 1]
      const glide = BOSS.decoyGlide[tier - 1]
      face(b, pcx)
      b.timer -= dt
      if (b.state === 'warn') {
        if (b.timer <= 0) {
          b.state = 'attack'
          b.timer = glide
          b.twinFrom = [b.x, b.x, b.x]
          b.popped = 0
          host.events.push({ type: 'bossFx', what: 'decoy', x: bcx(), y: b.y + b.h / 2 })
        }
        break
      }
      const from = b.twinFrom ?? [b.x, b.x, b.x]
      const to = b.twinTo ?? from
      if (b.n < legs) {
        const u = Math.min(1, 1 - b.timer / glide)
        b.x = from[0] + (to[0] - from[0]) * u * u * (3 - 2 * u)
        b.y = Math.max(b.floor - BOSS.decoyHover - b.h, b.y - 190 * dt)
        if (b.timer > 0) break
        b.x = to[0]
        b.n++
        if (b.n < legs) {
          // gerçek, komşu sahtelerden biriyle yer değiştirir (gölgeyi izleyen oyuncu şaşırmaz)
          const near = [1, 2].filter((i) => Math.abs(to[i] - to[0]) < BOSS.decoyGap * 1.5)
          const k = near[Math.floor(roll(b) * near.length)]
          b.twinFrom = to
          b.twinTo = to.map((x, i) => (i === 0 ? to[k] : i === k ? to[0] : x))
          b.timer = glide
        } else b.timer = BOSS.decoyHang
      } else if (b.timer <= 0) {
        b.vy = Math.min(380, b.vy + 900 * dt)
        b.y += b.vy * dt
        if (b.y >= b.floor - b.h) {
          b.cols = undefined
          tire(b)
          host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
        }
      }
      break
    }
    case 'squeeze': {
      // iki uçtan sırayla iki ışık perdesi; ikinci perde birinciden `squeezeGap` sonra çıkar, son perde geçince tur biter
      face(b, pcx)
      const was = b.timer
      b.timer -= dt
      if (b.state === 'warn') {
        if (b.timer <= 0) {
          b.state = 'attack'
          b.timer = BOSS.squeezeGap[tier - 1] + squeezeCross(b)
          curtain(b, host, 0)
        }
        break
      }
      const second = squeezeCross(b)
      if (was > second && b.timer <= second) curtain(b, host, 1)
      if (b.timer <= 0) {
        b.n++
        if (b.n >= BOSS.squeezeRounds[tier - 1]) tire(b)
        else {
          b.state = 'warn'
          b.timer = BOSS.squeezeChain
          squeezeSide(b, host)
        }
      }
      break
    }
    case 'skip': {
      // halat arenayı baştan başa süpürür: yerin yandığı anlar `skipBeats`, bölge `bossZone`; ses vuruştan önce kabarır
      if (b.state === 'warn') {
        face(b, pcx)
        b.timer -= dt
        if (b.timer <= 0) {
          b.state = 'attack'
          b.aux = 0
        }
        break
      }
      const t0 = b.aux ?? 0
      const t1 = (b.aux = t0 + dt)
      const beats = skipBeats(b)
      for (const x of beats) if (t0 < x - 0.3 && t1 >= x - 0.3) host.events.push({ type: 'bossFx', what: 'skip', x: bcx(), y: b.floor })
      b.n = beats.filter((x) => x <= t1).length
      if (t1 >= beats[beats.length - 1] + BOSS.skipEnd) tire(b)
      break
    }
    case 'shadow': {
      // iz hamle başından yazılır; boss kuklacı gibi havada durur (yol açık kalır), bitince iner ve yorulur
      const t0 = b.aux ?? 0
      if (!b.trail || Math.floor(t0 / BOSS.shadowStep) >= b.trail.length / 2) b.trail = [...(b.trail ?? []), pcx, p.y + p.h]
      b.aux = t0 + dt
      b.y = Math.max(b.floor - BOSS.shadowHover - b.h, b.y - 220 * dt)
      b.dir = (bossShadow(b)?.x ?? pcx) > bcx() ? 1 : -1
      b.timer -= dt
      if (b.timer > 0) break
      if (b.state === 'warn') {
        b.state = 'attack'
        b.timer = BOSS.shadowTime[tier - 1]
      } else tire(b, true)
      break
    }
    case 'snare': {
      // `n` 0: kapanlar kuruluyor; 1..: kaçıncı sıçrayış. Kapanın yanına çekilen boss yakalanır
      if (b.state === 'warn') {
        b.timer -= dt
        if (b.n > 0 && b.timer > BOSS.snareLock) b.tx = clampX(b, ahead(b, host, tier > 2 ? 0.25 : 0) - b.w / 2)
        b.dir = (b.n > 0 ? b.tx + b.w / 2 : pcx) > bcx() ? 1 : -1
        if (b.timer > 0) break
        if (b.n === 0) {
          for (const c of b.cols ?? []) host.projectiles.push({ x: c - BOSS.snareW / 2, y: b.floor - BOSS.snareH, w: BOSS.snareW, h: BOSS.snareH, vx: 0, kind: 'trap', life: BOSS.snareLife })
          host.events.push({ type: 'bossFx', what: 'snare', x: bcx(), y: b.floor })
          b.n = 1
          b.timer = BOSS.snareAim
          b.tx = clampX(b, pcx - b.w / 2)
          break
        }
        b.ox = b.x
        b.state = 'attack'
        b.timer = 0
        b.aux = BOSS.snareLeap
        host.events.push({ type: 'bossFx', what: 'lunge', x: bcx(), y: b.y })
        break
      }
      b.timer += dt
      const u = Math.min(1, b.timer / BOSS.snareLeap)
      b.x = (b.ox ?? b.x) + (b.tx - (b.ox ?? b.x)) * u
      b.y = b.floor - b.h - BOSS.snareArc * 4 * u * (1 - u)
      if (u < 1) break
      b.x = b.tx
      b.y = b.floor - b.h
      host.events.push({ type: 'bossSlam', x: bcx(), y: b.floor })
      const trap = b.cols?.find((c) => Math.abs(c - bcx()) <= BOSS.snareReach)
      if (trap !== undefined) {
        clearTraps(b, host)
        // yakalayan kapan yorgunluk boyunca çizilir (`cols` tek eleman)
        b.cols = [trap]
        host.events.push({ type: 'bossFx', what: 'snared', x: trap, y: b.floor })
        daze(b, BOSS.snareHeld)
      } else if (b.n >= BOSS.snareLeaps[tier - 1]) {
        clearTraps(b, host)
        b.cols = undefined
        tire(b)
      } else {
        b.n++
        b.state = 'warn'
        b.timer = BOSS.snareAim
      }
      break
    }
    case 'rally': {
      // `n` atılan top, `aux` 1: top tutuldu, sıradaki hızlı; 2: hızlı top atıldı
      const orbs = host.projectiles.filter((q) => (q.kind === 'orb' || q.kind === 'back') && (q.life ?? 1) > 0)
      if (b.state === 'move') {
        // oyuncuya yer açar: geri çekilir (üstüne yürümez), duvara dayanınca ya da süre dolunca atar
        face(b, pcx)
        b.timer += dt
        if (Math.abs(pcx - bcx()) < BOSS.rallyRoom) b.x = clampX(b, b.x - b.dir * 80 * k * dt)
        if (Math.abs(pcx - bcx()) >= BOSS.rallyRoom || b.x <= b.min || b.x >= b.max || b.timer >= BOSS.rallyBackoff) {
          b.state = 'warn'
          b.timer = BOSS.rallyWarn
        }
        break
      }
      if (b.state === 'warn') {
        if (b.timer > BOSS.rallyLock) face(b, pcx)
        b.timer -= dt
        if (b.timer > 0) break
        const s = BOSS.rallySize
        const fast = b.aux === 1
        const v = fast ? BOSS.rallyFast : BOSS.rallySpeed[tier - 1]
        const x = b.dir > 0 ? b.x + b.w : b.x - s
        host.projectiles.push({ x, y: b.floor - s - 3, w: s, h: s, vx: b.dir * v, kind: 'orb', life: Math.max(0.1, (b.dir > 0 ? b.max + b.w - x - s : x - b.min) / v) })
        host.events.push({ type: 'bossFx', what: 'rally', x: x + s / 2, y: b.floor - 8 })
        if (fast) b.aux = 2
        else b.n++
        b.state = 'attack'
        b.timer = 0
        break
      }
      b.timer += dt
      const home = orbs.find((q) => q.kind === 'back' && q.x + q.w > b.x && q.x < b.x + b.w)
      if (home) {
        home.life = 0
        host.events.push({ type: 'thud', x: home.x + home.w / 2, y: b.floor })
        if (tier === 3 && !b.aux) {
          b.aux = 1
          b.state = 'warn'
          b.timer = BOSS.rallyCatch
        } else {
          for (const q of orbs) q.life = 0
          daze(b, BOSS.rallyDazed)
        }
        break
      }
      // top oyuncuyu geçene (ya da duvarda sönene) dek yenisi gelmez: aynı anda tek top
      const live = orbs.some((q) => q.kind === 'back' || (pcx - (q.x + q.w / 2)) * Math.sign(q.vx) > -20)
      if (live || b.timer < BOSS.rallyGap) break
      if (b.n >= BOSS.rallyCount[tier - 1]) {
        for (const q of orbs) q.life = 0
        tire(b)
      } else {
        b.state = 'warn'
        b.timer = BOSS.rallyChain
      }
      break
    }
  }
}

/** Oyuncuyla temas: 'hit' boss can kaybetti (oyuncu sektirilir), 'kill' oyuncu yandı, null temas yok. */
export function touchBoss(b: Boss, host: BossHost): 'hit' | 'kill' | null {
  const p = host.player
  // kalkan kurulurken (ve gölgeyi bırakırken) boss yerden yükselir: o sırada gövdesi zararsızdır (az önce üstüne basılan oyuncu yanında kalabilir)
  if (b.shield && b.state === 'warn' && b.y > b.floor - b.h - 70) return null
  if (b.move === 'shadow' && b.state === 'warn') return null
  // dalıştan kalkan boss dümdüz yükselir: inişin dalgasını atlayan yolcu gövdesine çarpıp ölüyordu (29 Aralık 2026, elle oynanan Tiflis)
  if (b.move === 'dive' && b.state === 'move' && b.y > b.floor - BOSS.hover - b.h) return null
  // kapan: boss oyuncunun dibine iner; nişan alırken gövdesi zararsızdır, yalnız sıçrayış ve kapanlar yakar
  if (b.move === 'snare' && b.state === 'warn') return null
  if (b.hidden || b.state === 'sleep' || b.state === 'intro' || b.state === 'hurt' || b.state === 'down') return null
  const z = bossZone(b)
  if (z && p.x + 1 < z.x + z.w && p.x + p.w - 1 > z.x && p.y + 1 < z.y + z.h && p.y + p.h - 1 > z.y) return 'kill'
  // gölge hamlesinde yalnız gölge yakar: boss alçakta asılı durur, altında zıplayıp yukarı dash atan gövdesine değebilir
  if (b.move === 'shadow' && b.state === 'attack') return null
  // asılı kalkanlı boss da öyle: tehlike yağmurdan gelir, plakaya koşan yolcu altında zıplayıp yukarı dash atabilir
  if (b.move === 'shield' && b.shield && b.state === 'attack') return null
  // yorgun boss'un başı, kuyruğu kutunun dışına uzanır (kuğunun boynu, Şiraz'ın kuyruğu): tepesinden aşarak oraya inen basış da sayılır
  const drop = b.state === 'tired' && p.vy > 0 && p.y + p.h - (p.vy * p.vy) / (2 * BOSS.stompG * (host.fallK ?? 1)) <= b.y && p.y + p.h > b.y + b.h * 0.4
  const side = drop ? BOSS.stompSide : 0
  const hit = p.x + 1 < b.x + b.w + side && p.x + p.w - 1 > b.x - side && p.y + 1 < b.y + b.h && p.y + p.h - 1 > b.y
  if (!hit) return null
  if (b.soft && (b.state === 'warn' || b.state === 'move')) return null
  if (b.state !== 'tired') {
    // çizimler yuvarlaktır, köşeleri boş: yakan gövde altta geniş, üstte dar (166 boss ölçüldü, 24 Aralık 2026; en kötü boşluk 13'ten 7 px'e)
    const inside = (x: number, y: number, w: number) => p.x + 1 < b.x + x + w && p.x + p.w - 1 > b.x + x && p.y + p.h - 1 > b.y + y
    return inside(2, b.h * 0.5, b.w - 4) || inside(b.w * 0.25, 4, b.w * 0.5) ? 'kill' : null
  }
  // yorgunken zararsız: üstüne basış ya da dash can götürür. Basış cömert sayılır: üstten geldiysen (önceki adımda
  // ayaklar tepenin üstündeydi) ya da ayakların gövdenin üst yarısında ve yükselmiyorsan
  const feet = p.y + p.h
  const fromAbove = host.prevFeet !== undefined && host.prevFeet <= b.y + 4 && p.vy > -150
  // kenardan iniş: düşüş hızı zıplayışın tepesini söyler. Tepesi boss'u aşan yolcu, kutuya yandan girse de üstünden inmiştir
  // (26 Aralık 2026, elle oynanan Oslo: "Şimdi Bas!" yanarken omzuna inen basış yutuluyordu)
  const overTop = p.vy > 0 && feet - (p.vy * p.vy) / (2 * BOSS.stompG * (host.fallK ?? 1)) <= b.y
  const stomp = fromAbove || overTop || (p.vy >= -30 && feet - b.y < Math.max(10, b.h * 0.5))
  if (!stomp && p.dashTime <= 0) return null
  b.hp--
  dropTwins(b, host)
  const x = b.x + b.w / 2
  if (b.hp <= 0) {
    b.state = 'down'
    b.timer = 0
    b.y = b.floor - b.h
    host.events.push({ type: 'bossDown', x, y: b.y })
  } else {
    b.state = 'hurt'
    b.timer = b.span = BOSS.hurt
    host.events.push({ type: 'bossHit', x, y: b.y, hp: b.hp })
    if (b.def.fury && !b.furious && b.hp <= furyAt(b)) {
      // ikinci evre: hızlanır, ışığı kızarır, hamle listesine `fury` eklenir
      b.furious = true
      b.rageT = 0
      host.events.push({ type: 'bossFx', what: 'fury', x, y: b.y })
    }
    if (b.def.tier > 1 && b.hp === rageAt(b)) {
      // öfke anı: vurulup sarsıldığı sırada "Öfkelendi!" (zorlaşacağı önceden görünür; süreler değişmez)
      b.rageT = 0
      host.events.push({ type: 'bossRage', x, y: b.y })
    }
  }
  return 'hit'
}
