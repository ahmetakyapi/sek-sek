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
 *   summon   yaratıklar uzak uçtan tek sıra çıkar, arenayı karşıdan karşıya yürür; üstlerinden atlanır, sıra geçince boss yorulur
 *   quake    işaretli zemin parçaları çöker ve dikenlenir: sahanlığa çık ya da aradaki boşlukta dur
 *   teleport kaybolur, işaretli noktaya çıkar ve iner (iki yana şok dalgası); iniş yeri işaret boyunca yerde belli
 */
/**
 * 18 Aralık 2026 (boss motoru): dört mermisiz hamle (kural aynı: işaret → saldırı → yorgunluk → üstüne bas; yalnız kademe 2-3):
 *   lunge  çömelir, yere işaret düşer; işaret kilitlenince alçak bir yayla oraya atılır (gövdesi yakar; altından geçilir)
 *   pull   içine çeker: 130 px içindeki oyuncu boss'a doğru sürüklenir (koşu hızından yavaş); uzaklaş ya da menzil dışına çık
 *   swipe  kolu ya da kuyruğu iki yana sırayla savurur (yerde 42 px'lik bölge): bölgeden çekil ya da üstünden atla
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
  diyarbakir: { name: 'Dicle Karpuzu', nameEn: 'The Tigris Watermelon', hp: 4, moves: ['charge', 'hop', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Üstüne yuvarlanır: atla. Dört kez gideceğin yere sıçrar: inerken altından kaç. Sonra çekirdek savurur: yerdeki gölgelerden çekil. Yorulup çatlayınca üstüne bas!', tauntEn: 'It rolls at you: jump over it. It hops four times to where you are heading: slip out from under it. Then it spits seeds: step off the shadows on the ground. Stomp it when it tires and cracks!' },
  sinop: { name: 'Fenerli Fıçı', nameEn: 'The Lantern Barrel', hp: 4, moves: ['charge', 'hop', 'burrow'], speed: 1.1, tier: 3, w: 24, h: 24, taunt: '“Gölge etme!” diye yuvarlanır, duvardan sekip bir daha gelir: ikisinde de üstünden atla. Sıçrayınca inişindeki dalgayı atla. Kuma dalınca ilk kabartı sahtedir, ikincisinden uzak dur. Sersemleyince üstüne bas!', tauntEn: 'Shouting “Out of my sun!” it rolls in, bounces off the wall and comes again: jump it both times. When it hops, jump the wave where it lands. When it digs into the sand the first mound is a fake; keep clear of the second. Stomp it when it is dizzy!' },
  edirne: { name: 'Kırkpınar Davulu', nameEn: 'The Kırkpınar Drum', hp: 3, moves: ['charge', 'sweep', 'hop'], speed: 0.85, tier: 1, w: 24, h: 24, taunt: 'Gümbür gümbür yuvarlanır, sonra davulunu döver: yerden iki dalga gelir, üstünden atla. Üç kez de zıplar. Tokmağı düşünce üstüne bas!', tauntEn: 'It rolls in with a boom, then beats itself: two waves run along the ground, jump over them. It bounces three times too. Stomp it when it drops its mallet!' },
  bursa: { name: 'Kaçak Gölge', nameEn: 'The Runaway Shadow', hp: 3, moves: ['burrow', 'hop'], speed: 0.9, tier: 1, w: 22, h: 26, taunt: 'Perdenin dibinden belirir, sonra hoplaya zıplaya gelir. Şaşkın şaşkın bakınınca üstüne bas!', tauntEn: 'It rises from the foot of the screen, then comes hopping. Stomp it when it looks around bewildered!' },
  antalya: { name: 'Aspendos Maskesi', nameEn: 'The Aspendos Mask', hp: 3, moves: ['dive', 'throw'], speed: 1, tier: 2, w: 24, h: 24, taunt: 'Sahnenin üstünde süzülür: gölgesinden çekil, inince yayılan dalgayı atla. Sonra dört defne yaprağı savurur: atınca yön değiştir. Yere düşünce üstüne bas!', tauntEn: 'It floats above the stage: leave its shadow, then jump the wave when it lands. Then it flings four laurel leaves: change direction as it throws. Stomp it when it falls!' },
  sanliurfa: { name: 'Göbeklitepe Dikilitaşı', nameEn: 'The Göbeklitepe Pillar', hp: 4, moves: ['hop', 'burrow', 'throw'], speed: 1.05, tier: 2, w: 22, h: 28, taunt: 'On iki bin yıllık taş uyanmış. Dört kez sıçrar: inerken altından kaç. Yerden çıkınca iki yana taş savurur: üstünden atla. Çakıl atınca yön değiştir. Yorulunca tepesine bas!', tauntEn: 'A twelve-thousand-year-old stone has woken. It hops four times: slip out from under it. It bursts from the ground flinging stones both ways: jump them. Change direction when it throws pebbles. Stomp its top when it tires!' },
  van: { name: 'Van Gölü Canavarı', nameEn: 'The Lake Van Monster', hp: 4, moves: ['dive', 'burrow', 'throw'], speed: 1.15, tier: 3, w: 26, h: 24, taunt: 'Dalarken seni izler, kıyıdan çıkıp iki yana savurur, köpüğü koştuğun yere atar. İndiği yer sarsılır: dalganın üstünden atla. İki kez dalar. Önce sahte kabarır, başka yerden çıkar. Karaya vurunca üstüne bas!', tauntEn: 'It tracks you as it dives, surfaces and flings both ways, spits foam where you are running. The ground shakes where it lands: jump the wave. It dives twice. It fakes one mound and bursts from another. Stomp it when it beaches itself!' },
  kayseri: { name: 'Kayseri Mantısı', nameEn: 'The Kayseri Mantı', hp: 4, moves: ['hop', 'volley', 'charge', 'throw'], speed: 1.05, tier: 2, w: 24, h: 22, taunt: 'Dört kez zıplar: inerken altından kaç. Üç mantıyı birden savurur: yerdeki halkaların arasında dur. Yuvarlanınca üstünden atla, yoğurt atınca yön değiştir. Soluklanınca üstüne bas!', tauntEn: 'It hops four times: slip out from under it. It flings three mantı at once: stand between the rings on the ground. Jump over it when it rolls, change direction when it throws yoghurt. Stomp it when it stops for breath!' },
  hatay: { name: 'Künefe Tepsisi', nameEn: 'The Künefe Tray', hp: 4, moves: ['charge', 'throw', 'swipe'], speed: 1.05, tier: 2, w: 26, h: 16, taunt: 'Kızgın tepsi döne döne gelir: üstünden atla. Şerbet sıçratınca yön değiştir. Kenarıyla önce bir yana, sonra öbür yana savurur: kırmızı bölgeden çekil ya da atla. Soğuyunca üstüne bas!', tauntEn: 'The hot tray spins at you: jump over it. Change direction when it splashes syrup. It swings its rim to one side, then the other: leave the red zone or jump. Stomp it once it cools!' },
  eskisehir: { name: 'Kızgın Çibörek', nameEn: 'The Sizzling Çibörek', hp: 3, moves: ['charge', 'hop'], speed: 0.9, tier: 1, w: 24, h: 16, taunt: 'Kızgın yağdan fırlar, sonra zıplar. Sönünce üstüne bas!', tauntEn: 'It shoots out of the hot oil, then hops. Stomp it when it goes limp!' },
  erzurum: { name: 'Palandöken Kartopu', nameEn: 'The Palandöken Snowball', hp: 4, moves: ['charge', 'hop', 'sweep', 'dive'], speed: 1.2, tier: 3, w: 26, h: 26, taunt: 'Yuvarlanıp duvardan döner: iki kez atla. Sıçrar ya da tepeden çökerse altından kaç, inişindeki dalgayı atla. Yere vurunca art arda üç kar dalgası gelir: her birini atla. Dağılıp toparlanırken üstüne bas!', tauntEn: 'It rolls in and comes back off the wall: jump twice. When it leaps or crashes down, get out from under it and jump the wave where it lands. When it slams the ground three snow waves follow: jump each one. Stomp it while it pulls itself together!' },
  izmir: { name: 'Körfez Ahtapotu', nameEn: 'The Gulf Octopus', hp: 3, moves: ['burrow'], speed: 0.9, tier: 1, w: 22, h: 22, taunt: 'Su hangi delikte kabarıyorsa oradan çıkar; mürekkebinden atla, sersemleyince bas!', tauntEn: 'It pops out where the water bubbles up; hop over its ink, stomp it when it is dizzy!' },
  ankara: { name: 'Bakanlık Dosyası', nameEn: 'The Ministry File', hp: 3, moves: ['throw', 'rain', 'volley'], speed: 0.95, tier: 2, w: 22, h: 24, taunt: 'Dört mühür fırlatır: her atışta yön değiştir. Tepeden evrak yağdırır ya da üç mührü birden savurur: yerdeki işaretlerin arasında dur. Soluklanınca üstüne bas!', tauntEn: 'It hurls four stamps: change direction at each throw. It rains paperwork or flings three stamps at once: stand between the marks on the ground. Stomp it when it rests!' },
  konya: { name: 'Çini Topaç', nameEn: 'The Tiled Top', hp: 3, moves: ['charge', 'hop', 'pull'], speed: 1, tier: 2, w: 22, h: 24, taunt: 'Dönerek gelir: üstünden atla. Dört kez seker: inerken altından kaç. Sonra girdap gibi seni kendine çeker: ters yöne koş, çekiş bitince dibinden uzak dur. Yalpalayınca üstüne bas!', tauntEn: 'It spins at you: jump over it. It bounces four times: slip out from under it. Then it pulls you in like a whirlpool: run the other way and keep off its sides when the pull ends. Stomp it when it wobbles!' },
  nevsehir: { name: 'Kapadokya Balonu', nameEn: 'The Cappadocia Balloon', hp: 3, moves: ['dive', 'rain', 'throw'], speed: 1, tier: 2, w: 24, h: 26, taunt: 'Tepeden iner: gölgesinden çekil, yayılan dalgayı atla. Kum torbası yağdırınca parlayan sütunların arasında dur. Torba fırlatınca yön değiştir. Yere oturunca sepetine bas!', tauntEn: 'It drops from above: leave its shadow and jump the wave. When it rains sandbags, stand between the glowing columns. When it lobs one, change direction. Stomp its basket when it lands!' },
  adana: { name: 'Adana Biberi', nameEn: 'The Adana Pepper', hp: 3, moves: ['hop', 'volley'], speed: 1.05, tier: 2, w: 20, h: 24, taunt: 'Dört kez gideceğin yere sıçrar: inerken altından kaç. Sonra üç kor tohum birden püskürtür: yerdeki halkaların arasında dur. Dili yanıp soluklanınca üstüne bas!', tauntEn: 'It leaps four times to where you are heading: slip out from under it. Then it spits three burning seeds at once: stand between the rings on the ground. Stomp it when it stops to cool its tongue!' },
  gaziantep: { name: 'Fıstık Faresi', nameEn: 'The Pistachio Mouse', hp: 3, moves: ['burrow', 'charge'], speed: 1.05, tier: 2, w: 22, h: 20, taunt: 'Çuvalların arasında yer kabarır: oradan uzaklaş, iki yana savurduğunun üstünden atla. Sonra üstüne koşar: üstünden atla. Duvara çarpıp sersemleyince üstüne bas!', tauntEn: 'The ground swells among the sacks: move away, then jump what it flings both ways. Next it charges: jump over it. Stomp it when it hits the wall and gets dizzy!' },
  mardin: { name: 'Yılanlar Kraliçesi', nameEn: 'The Serpent Queen', hp: 4, moves: ['burrow', 'swipe', 'throw'], speed: 1.05, tier: 2, w: 22, h: 26, taunt: 'Taşın kabardığı yerden uzaklaş, iki yana savurduğunun üstünden atla. Kuyruğunu önce bir yana, sonra öbür yana savurur: kırmızı bölgeden çekil ya da atla. Mücevher fırlatınca yön değiştir. Başını eğince üstüne bas!', tauntEn: 'Move away from the swelling stone and jump what it flings both ways. It lashes its tail to one side, then the other: leave the red zone or jump. Change direction when it tosses jewels. Stomp it when it bows its head!' },
  malatya: { name: 'Malatya Kayısısı', nameEn: 'The Malatya Apricot', hp: 4, moves: ['hop', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Dört kez gideceğin yere seker: inerken altından kaç. Sonra üstüne yuvarlanır: atla. Yorulunca sapına bas!', tauntEn: 'It bounces four times to where you are heading: slip out from under it. Then it rolls at you: jump. Stomp its stem when it tires!' },
  corum: { name: 'Leblebi Tavası', nameEn: 'The Leblebi Pan', hp: 3, moves: ['throw', 'hop'], speed: 1.0, tier: 3, w: 26, h: 20, taunt: 'Kızgın leblebiyi ikişer savurur: yüksek gelenin altından koş, alçağın üstünden atla. Sonra dört kez hoplar: altından kaç, inişindeki dalgayı atla. Soğuyunca üstüne bas!', tauntEn: 'It flings hot chickpeas in pairs: run under the high ones, jump the low ones. Then it hops four times: get out from under it and jump the wave where it lands. Stomp it once it cools down!' },
  ordu: { name: 'Fındık Kurdu', nameEn: 'The Hazelnut Weevil', hp: 4, moves: ['burrow', 'hop'], speed: 1.15, tier: 3, w: 22, h: 22, taunt: 'Toprakta ilk kabartı sahtedir: ikincisinden uzak dur, iki yana savurduğunun üstünden atla. Sonra dört kez sıçrar: altından kaç, inişindeki dalgayı atla. Sersemleyince üstüne bas!', tauntEn: 'The first mound in the soil is a fake: keep clear of the second and jump what it flings both ways. Then it leaps four times: get out from under it and jump the wave where it lands. Stomp it when it is dizzy!' },
  trabzon: { name: 'Hamsi Kralı', nameEn: 'The Anchovy King', hp: 4, moves: ['hop', 'dive'], speed: 1.15, tier: 3, w: 26, h: 18, taunt: 'Dört kez gideceğin yere sıçrar: altından kaç, inişindeki dalgayı atla. Sonra iki kez dalar: gölgesinden çekil, dalgayı yine atla. Karaya vurunca üstüne bas!', tauntEn: 'It leaps four times to where you are heading: get out from under it and jump the wave where it lands. Then it dives twice: leave its shadow and jump the wave again. Stomp it when it flops ashore!' },
  sivas: { name: 'Kışın Kralı', nameEn: 'The Winter King', hp: 4, moves: ['throw', 'charge', 'rain'], speed: 1.15, tier: 3, w: 22, h: 26, taunt: 'Kartopunu koştuğun yere atar, buzda hızla kayar, gökten buz sarkıtı yağdırır: yerde parlayan yerden çekil. İkişer savurur; alçak olanın üstünden atla. Duvardan sekip bir daha toslar. Yön değiştir, üstünden atla; duvara toslayınca bas!', tauntEn: 'It throws snowballs where you are running, slides in fast and rains icicles from the sky: step away from the glowing marks. It throws in pairs; jump over the low one. It bounces off the wall and charges again. Change direction, jump over it; stomp it when it hits the wall!' },
  ardahan: { name: 'Çıldır Kuğusu', nameEn: 'The Çıldır Swan', hp: 4, moves: ['charge', 'dive'], speed: 1.2, tier: 3, w: 24, h: 24, taunt: 'Tıslayıp hızla koşar, sonra havalanır ve dalarken seni izler; indiği yer sarsılır, dalganın üstünden atla. Duvardan sekip bir daha toslar. İki kez dalar. Sersemleyince üstüne bas!', tauntEn: 'It hisses and charges fast, then takes off and tracks you as it dives; the ground shakes, so jump the wave. It bounces off the wall and charges again. It dives twice. Stomp it when it is dizzy!' },
  amasya: { name: 'Dağ Delen Kazma', nameEn: 'The Mountain Splitter', hp: 4, moves: ['burrow', 'throw', 'hop'], speed: 1.15, tier: 3, w: 22, h: 26, taunt: 'Önce sahte kabarır, başka yerden çıkar; taşları ikişer savurur; dört sıçrayışı yeri sarsar, dalgasından atla. Soluklanınca üstüne bas!', tauntEn: 'It fakes one mound and bursts from another; flings stones in pairs; its four leaps shake the ground, so jump the wave. Stomp it when it stops for breath!' },
  mugla: { name: 'Poyraz Değirmeni', nameEn: 'The Northwind Mill', hp: 4, moves: ['dive', 'throw', 'charge'], speed: 1.2, tier: 3, w: 24, h: 28, taunt: 'İki kez dalar, indiği yer sarsılır; çuvalları ikişer savurur; duvardan sekip bir daha gelir. Kanatları durunca üstüne bas!', tauntEn: 'It dives twice and shakes the ground; flings sacks in pairs; bounces off the wall and charges again. Stomp it when its sails stop turning!' },
  rize: { name: 'Çay Semaveri', nameEn: 'The Tea Samovar', hp: 4, moves: ['hop', 'throw', 'charge'], speed: 1.1, tier: 2, w: 22, h: 26, taunt: 'Fokurdayıp dört kez sıçrar: inerken altından kaç. Sıcak çay savurunca yön değiştir. Sonra üstüne yürür: üstünden atla. Buharı kesilip soluklanınca üstüne bas!', tauntEn: 'It bubbles and hops four times: slip out from under it. Change direction when it flings hot tea. Then it charges: jump over it. Stomp it when its steam runs out and it stops for breath!' },
  artvin: { name: 'Yayla Boğası', nameEn: 'The Kafkasör Bull', hp: 4, moves: ['charge', 'hop', 'charge'], speed: 1.2, tier: 3, w: 26, h: 24, taunt: 'Toynağını yere vurunca toslayacak: üstünden atla, duvardan dönünce bir daha atla. Sıçrarsa altından kaç, inişindeki dalgayı atla. Boynuzu taşa saplanınca üstüne bas!', tauntEn: 'When it paws the ground it is about to charge: jump over it, then jump again when it comes back off the wall. If it leaps, get out from under it and jump the wave where it lands. Stomp it when its horns get stuck in the rock!' },
  kars: { name: 'Kars Kazı', nameEn: 'The Kars Goose', hp: 3, moves: ['charge', 'dive', 'hop'], speed: 1.15, tier: 3, w: 22, h: 24, taunt: 'Kanat çırpıp toslar, havalanıp dalar, sonra sıçrar. Duvardan sekip bir daha toslar. İki kez dalar. Tüyleri kabarıp soluklanınca üstüne bas!', tauntEn: 'It flaps and charges, takes off and dives, then hops. It bounces off the wall and charges again. It dives twice. Stomp it when its feathers puff up and it stops for breath!' },
  bitlis: { name: 'Nemrut Lav Taşı', nameEn: 'The Nemrut Lava Rock', hp: 4, moves: ['burrow', 'throw', 'hop'], speed: 1.2, tier: 3, w: 22, h: 22, taunt: 'Yerin altından çıkıp kızgın taş savurur, sonra sıçrar. Önce sahte kabarır, başka yerden çıkar. İkişer savurur; alçak olanın üstünden atla. Soğuyup kararınca üstüne bas!', tauntEn: 'It bursts out of the ground, flings red-hot stones, then hops. It fakes one mound and bursts from another. It throws in pairs; jump over the low one. Stomp it when it cools and turns dark!' },
  giresun: { name: 'Ada Karabatağı', nameEn: 'The Island Cormorant', hp: 4, moves: ['dive', 'hop', 'dive'], speed: 1.1, tier: 2, w: 24, h: 22, taunt: 'Kayalıktan havalanıp dalar: gölgesinden çekil, yayılan dalgayı atla. Sahilde dört kez sıçrar: inerken altından kaç. Kanatları ıslanıp soluklanınca üstüne bas!', tauntEn: 'It takes off from the rocks and dives: leave its shadow and jump the wave. It hops four times along the shore: slip out from under it. Stomp it when its wings get soaked and it stops for breath!' },
  tokat: { name: 'Yazma Kalıbı', nameEn: 'The Print Block', hp: 3, moves: ['hop', 'charge', 'throw'], speed: 1.15, tier: 3, w: 24, h: 24, taunt: 'Kumaşa basar gibi sıçrar: altından kaç, inişindeki dalgayı atla. Toslarsa üstünden atla, duvardan dönünce bir daha atla. Boyayı ikişer savurur: yüksek gelenin altından koş, alçağı atla. Boyası kuruyunca üstüne bas!', tauntEn: 'It hops as if stamping cloth: get out from under it and jump the wave where it lands. If it charges, jump over it, and again when it comes back off the wall. It flings dye in pairs: run under the high one, jump the low one. Stomp it when its dye dries!' },
  denizli: { name: 'Denizli Horozu', nameEn: 'The Denizli Rooster', hp: 3, moves: ['charge', 'hop', 'dive'], speed: 1.15, tier: 3, w: 24, h: 28, taunt: 'Uzun uzun ötüp toslar, kanat çırpıp sıçrar, havadan dalar; duvardan sekip yine gelir. Sesi kısılıp soluklanınca üstüne bas!', tauntEn: 'It crows long and loud and charges, flaps and hops, then dives from the air; it bounces off the wall and comes again. Stomp it when its voice gives out and it stops for breath!' },
  zonguldak: { name: 'Kömür Devi', nameEn: 'The Coal Giant', hp: 5, moves: ['burrow', 'charge', 'throw', 'hop'], speed: 1.15, tier: 3, w: 26, h: 28, taunt: 'Kömür damarından çıkıp iki yana parça savurur, vagon gibi toslar, kömür atar, gittiğin yere sıçrar. Duvardan sekip yine gelir. Tozu çöküp soluklanınca tepesine bas!', tauntEn: 'It bursts from the coal seam and flings chunks both ways, charges like a mine cart, hurls coal and leaps to where you are heading. It bounces off the wall and comes again. Stomp its top when the dust settles and it stops for breath!' },
  balikesir: { name: 'Manyas Pelikanı', nameEn: 'The Manyas Pelican', hp: 5, moves: ['dive', 'throw', 'hop', 'dive'], speed: 1.15, tier: 3, w: 26, h: 26, taunt: 'Kuşcenneti’nin pelikanı süzülür: gölgesi düşünce iki kez dalar, inişte iki yana şok dalgası yollar; kesesinden balık savurur, hem durduğun yere hem gideceğin yere; sonra sıçrar. Kanatları ıslanıp soluklanınca sırtına bas!', tauntEn: 'The pelican of Kuşcenneti glides: when its shadow falls it dives twice and sends a shockwave both ways on landing; it flings fish from its pouch at where you stand and where you are heading; then it hops. Stomp its back when its wings get soaked and it stops for breath!' },
  adiyaman: { name: 'Nemrut’un Taş Kartalı', nameEn: 'The Stone Eagle of Nemrut', hp: 4, moves: ['dive', 'hop', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Tümülüsün taş kartalı önce havalanır, gideceğin yere dalar; sonra ağır taş bedeniyle sıçrar, inişte şok dalgası yollar: üstünden atla. En sonda kanatlarını açıp toslar. Taş yorulunca başına bas!', tauntEn: 'The stone eagle of the tumulus first takes off and dives at where you are heading; then it hops on its heavy stone body, sending a shockwave on landing: jump over it. Last, it spreads its wings and charges. Stomp its head when the stone tires!' },
  kastamonu: { name: 'Taşköprü Sarımsağı', nameEn: 'The Taşköprü Garlic', hp: 5, moves: ['burrow', 'throw', 'charge'], speed: 1.1, tier: 3, w: 24, h: 26, taunt: 'Tarladan kopan dev sarımsak toprağa dalar, ayağının altından fırlar: titreyen yerden kaç. Sonra diş diş sarımsak atar, durduğun ve gideceğin yere. En sonda yuvarlanıp toslar, duvardan sekip bir daha gelir. Kokusu bitip soluklanınca tepesine bas!', tauntEn: 'The giant garlic torn from its field dives into the soil and bursts out under your feet: run from the trembling ground. Then it throws clove after clove at where you stand and where you are heading. Last, it rolls and charges, bouncing off the wall to come again. Stomp its top when its smell runs out and it stops for breath!' },
  bingol: { name: 'Bal Hırsızı Ayı', nameEn: 'The Honey-Thief Bear', hp: 3, moves: ['throw', 'hop', 'charge'], speed: 1.15, tier: 3, w: 24, h: 24, taunt: 'Kovanı soyan boz ayı önce petek fırlatır, hem durduğun yere hem gideceğin yere; sonra ağır ağır sıçrar, her inişte yer sarsılır ve şok dalgası yollar: üstünden atla. En sonda toslar, duvardan sekip bir daha gelir. Bala doyup soluklanınca sırtına bas!', tauntEn: 'The brown bear that robbed the hive first hurls honeycomb at where you stand and where you are heading; then it hops heavily, every landing shaking the ground and sending a shockwave: jump over it. Last, it charges, bouncing off the wall to come again. Stomp its back when it has eaten its fill and stops for breath!' },
  afyon: { name: 'Köpük Kraliçesi', nameEn: 'The Queen of Suds', hp: 4, moves: ['charge', 'throw', 'hop', 'charge'], speed: 1.2, tier: 3, w: 24, h: 30, taunt: 'Köpük Kraliçesi kesesini takmış. Sabunlu mermerde kayarak toslar, duvardan sekip bir daha gelir; sabun köpüğü savurur, hem durduğun yere hem gideceğin yere; tas tas su döküp sıçrar, her inişte şok dalgası yollar. Nefesi kesilip soluklanınca tepesine bas!', tauntEn: 'The Queen of Suds pulls on her scrubbing mitt. She slides into a charge across the soapy marble and bounces off the wall to come again; she flings soap suds at where you stand and where you are heading; she hops, splashing bowls of water, and every landing sends a shockwave. Stomp her top when she runs out of breath and stops to rest!' },
  elazig: { name: 'Buz Devi', nameEn: 'The Ice Giant', hp: 4, moves: ['burrow', 'charge', 'throw', 'hop'], speed: 1.2, tier: 3, w: 26, h: 30, taunt: 'Buzluk Mağarası’nın devi buzdan çıkar: önce sahte kabarır, başka yerden çıkıp iki yana buz savurur; sonra toslar, duvardan sekip yine gelir; sarkıt fırlatır, gideceğin yere de; her inişte şok dalgası yollar. Eriyip soluklanınca tepesine bas!', tauntEn: 'The giant of Buzluk Cave bursts out of the ice: it fakes one mound, bursts from another and flings ice both ways; then it charges, bouncing off the wall to come again; it hurls icicles, at where you are heading too; every landing sends a shockwave. Stomp its top when it melts and stops for breath!' },
  aydin: { name: 'Yılan Saçlı Maske', nameEn: 'The Serpent Mask', hp: 5, moves: ['dive', 'throw', 'hop'], speed: 1.2, tier: 3, w: 26, h: 30, taunt: 'Yılan saçları titreyince gökten iki kez dalar, inişte iki yana şok dalgası yollar; yılan başlarını hem durduğun yere hem gideceğin yere fırlatır, sıçrayıp inerken yine dalga gönderir. Taşlaşıp soluklanınca tepesine bas!', tauntEn: 'When her snake hair trembles she dives twice from the air and sends a shock wave both ways on landing; she flings snake heads at where you stand and where you are heading, and sends waves again as she leaps down. Stomp her top when she turns to stone and stops for breath!' },
  mersin: { name: 'Kızkalesi Yılanı', nameEn: 'The Kızkalesi Snake', hp: 4, moves: ['burrow', 'throw', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Kızkalesi’nin yılanı üzüm sepetinden süzülür: kumdan çıkıp iki yana kum savurur, üzüm tanelerini gideceğin yere atar, sonra kayarak toslar; her seferinde daha çabuk gelir. Kıvrılıp soluklanınca başına bas!', tauntEn: 'The snake of Kızkalesi slips out of the grape basket: it bursts from the sand and flings sand both ways, throws grapes where you are heading, then slithers into a charge, sooner each time. Stomp its head when it coils up for breath!' },
  karabuk: { name: 'Dev Çekiç', nameEn: 'The Giant Hammer', hp: 3, moves: ['hop', 'crush', 'throw'], speed: 1.15, tier: 3, w: 24, h: 24, taunt: 'Dört kez sıçrar: altından kaç, inişindeki dalgayı atla. Havaya kalkıp yere çökerse iki yanında çatlaklar açılır: aralarındaki boşlukta dur. Kıvılcımı ikişer savurur: yükseğin altından koş, alçağı atla. Soğuyunca üstüne bas!', tauntEn: 'It hops four times: get out from under it and jump the wave where it lands. When it rears up and slams down, cracks open on both sides: stand in the gaps. It flings sparks in pairs: run under the high one, jump the low one. Stomp it when it cools!' },
  agri: { name: 'Ağrı Kartopu', nameEn: 'The Ağrı Snowball', hp: 5, moves: ['dive', 'charge', 'hop'], speed: 1.25, tier: 3, w: 24, h: 24, taunt: 'Yamaçtan havalanıp dalar, yuvarlanarak toslar, sonra sıçrar. Erimeye başlayıp soluklanınca üstüne bas!', tauntEn: 'It leaps off the slope and dives, rolls into a charge, then hops. Stomp it when it starts to melt and stops for breath!' },
  bayburt: { name: 'Tek Gözlü Dev', nameEn: 'The One-Eyed Giant', hp: 5, moves: ['charge', 'hop', 'throw', 'dive', 'burrow'], speed: 1.2, tier: 3, w: 26, h: 28, taunt: 'Dede Korkut’un devi her canında başka oyun oynar ve hiçbirini bir kez yapmaz: seker, döner, yeniden dalar. Gözü dönünce üstüne bas!', tauntEn: 'Dede Korkut’s giant changes its game with every heart and never does a thing just once: it bounces back, turns, dives again. Stomp it when its eye spins!' },
  kutahya: { name: 'Lale Desenli Vazo', nameEn: 'The Tulip Vase', hp: 4, moves: ['throw', 'charge', 'hop'], speed: 1.1, tier: 2, w: 24, h: 28, taunt: 'Çini fırınından çıkan dev vazo titreyince çini kırıkları atar: durduğun yere değil, gideceğin yere nişan alır, adımını değiştir. Sonra yan yatıp yuvarlanır, toslar. En sonda dört kez sıçrar, inişte yer sarsılır: havadayken altından çekil. Duvara çarpıp ya da sıçrayıp sersemleyince ağzına bas!', tauntEn: 'The giant vase from the tile kiln shakes, then throws tile shards: it aims at where you are heading, not where you stand, so change your step. Then it tips over, rolls and charges. Last it hops four times and the ground shakes on each landing: slip out from under it while it is in the air. When it hits the wall or gets dizzy from hopping, stomp its rim!' },
  samsun: { name: 'Delta Mandası', nameEn: 'The Delta Buffalo', hp: 4, moves: ['burrow', 'charge', 'throw'], speed: 1.15, tier: 3, w: 28, h: 24, taunt: 'Kızılırmak deltasının mandası çamura dalar: önce bir yerde sahte kabarır, sonra yanındaki çamur titrer ve oradan fırlar. Titreyen yerden kaç. Sonra boynuzlarını indirip toslar, duvardan sekip bir daha gelir. En sonda çamur topu atar, durduğun ve gideceğin yere; yüksek gelenin altından koş, alçağın üstünden atla. Soluk soluğa kalınca sırtına bas!', tauntEn: 'The buffalo of the Kızılırmak delta dives into the mud: first a fake bulge, then the mud trembles nearby and it bursts out there. Run from the trembling ground. Then it lowers its horns and charges, bouncing off the wall to come again. Last it throws mud balls at where you stand and where you are heading; run under the high ones, jump over the low ones. Stomp its back when it is out of breath!' },
  isparta: { name: 'Gül Kazanı', nameEn: 'The Rose Still', hp: 4, moves: ['hop', 'throw', 'charge'], speed: 1.05, tier: 2, w: 24, h: 26, taunt: 'Gül yağının bakır kazanı fokurdar. Dört kez sıçrar: inerken altından kaç. Gül yaprağı savurunca yön değiştir. Yan yatıp yuvarlanınca üstünden atla. Buharı bitince kapağına bas!', tauntEn: 'The copper still for rose oil bubbles over. It hops four times: slip out from under it. Change direction when it flings rose petals. Jump over it when it tips over and rolls. Stomp its lid when its steam runs out!' },
  kahramanmaras: { name: 'Dövme Dondurma', nameEn: 'The Pounded Ice Cream', hp: 4, moves: ['charge', 'pull', 'hop'], speed: 1.05, tier: 2, w: 22, h: 28, taunt: 'Külahından kaçan dondurma kayarak toslar: üstünden atla. Uzayıp yapışır, seni kendine çeker: ters yöne koş, çekiş bitince dibinden uzak dur. Sonra dört kez zıplar: inerken altından kaç. Erimeye başlayınca tepesine bas!', tauntEn: 'The ice cream that fled its cone slides into a charge: jump over it. It stretches, sticks and pulls you in: run the other way and keep off its sides when the pull ends. Then it hops four times: slip out from under it. Stomp its top when it starts to melt!' },
  manisa: { name: 'Lidya Sikkesi', nameEn: 'The Lydian Coin', hp: 4, moves: ['charge', 'throw', 'decoy'], speed: 1.05, tier: 2, w: 24, h: 24, taunt: 'Dünyanın ilk sikkelerinden biri uyanmış. Yuvarlanınca üstünden atla, küçük sikke fırlatınca yön değiştir. Sonra üç sikkeye ayrılır: işaretli yerlerden çekil, inince yalnız gölgesi olana bas. Sahtesi dağılır, canın yanmaz!', tauntEn: 'One of the world’s first coins has woken. Jump over it when it rolls, change direction when it flings small coins. Then it splits into three coins: leave the marked spots, and once they land stomp only the one with a shadow. A fake just pops, no harm done!' },
  bolu: { name: 'Gümüş Yeleli At', nameEn: 'The Silver-Maned Steed', hp: 4, moves: ['charge', 'hop', 'dive'], speed: 1.2, tier: 3, w: 28, h: 26, taunt: 'Köroğlu’nun efsanevi atı kişneyip toslar, duvardan sekip bir daha gelir. Sonra gittiğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. En sonda havalanır, gölgesi düşünce iki kez dalar. Soluk soluğa kalıp başını eğince sırtına bas!', tauntEn: 'Köroğlu’s legendary steed neighs and charges, bouncing off the wall to come again. Then it leaps to where you are heading and every landing sends a shockwave: jump over it. Last it takes to the air and dives twice when its shadow falls. Stomp its back when it is out of breath and lowers its head!' },
  erzincan: { name: 'Tulum Peyniri', nameEn: 'The Tulum Cheese', hp: 3, moves: ['hop', 'throw', 'charge'], speed: 1.05, tier: 3, w: 26, h: 24, taunt: 'Keçi derisinden tulum şişip zıplar: gittiğin yere sıçrar, her inişte şok dalgası yollar, üstünden atla. Sonra peynir parçası savurur, hem durduğun hem gideceğin yere; yüksek gelenin altından koş, alçağın üstünden atla. En sonda yuvarlanıp toslar, duvardan sekip bir daha gelir. Söner gibi büzülüp soluklanınca tepesine bas!', tauntEn: 'The goatskin tulum puffs up and bounces: it leaps to where you are heading and every landing sends a shockwave, so jump over it. Then it flings chunks of cheese at where you stand and where you are heading; run under the high ones, jump over the low ones. Last it rolls into a charge, bouncing off the wall to come again. Stomp its top when it sags and stops for breath!' },
  tekirdag: { name: 'Tekirdağ Köftesi', nameEn: 'The Tekirdağ Köfte', hp: 4, moves: ['charge', 'throw', 'hop'], speed: 1.05, tier: 2, w: 24, h: 18, taunt: 'Közden fırlayan dev köfte cızırdayıp yuvarlanır, toslar; her seferinde daha çabuk gelir. Sonra kızgın biber savurur, gideceğin yere nişan alır. En sonda dört kez seker, gideceğin yere iner. Soğuyup buharı kesilince üstüne bas!', tauntEn: 'A giant köfte leaps off the coals, sizzles and rolls into a charge, sooner each time. Then it flings hot peppers, aiming where you are heading. Last it bounces four times, landing where you are heading. Stomp it when it cools and its steam stops!' },
  gumushane: { name: 'Maden Vagonu', nameEn: 'The Mine Cart', hp: 3, moves: ['charge', 'throw', 'quake'], speed: 1.0, tier: 3, w: 28, h: 22, taunt: 'Eski gümüş madeninin vagonu toslar: üstünden atla, duvardan dönünce bir daha atla. Cevheri ikişer savurur: yükseğin altından koş, alçağı atla. Zemini çökertince sahanlığa çık ya da çatlakların arasında dur. Tekerleği durunca üstüne bas!', tauntEn: 'The cart of the old silver mine charges: jump over it, and again when it comes back off the wall. It flings ore in pairs: run under the high one, jump the low one. When it caves in the ground, climb the ledge or stand between the cracks. Stomp it when its wheels stop!' },
  tunceli: { name: 'Munzur Dağ Keçisi', nameEn: 'The Munzur Wild Goat', hp: 5, moves: ['hop', 'charge', 'dive'], speed: 1.2, tier: 3, w: 26, h: 26, taunt: 'Munzur’un kayalarında doğan yaban keçisi gittiğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. Sonra boynuzlarını indirip toslar, duvardan sekip bir daha gelir. En sonda kayadan havalanır, gölgesi düşünce iki kez dalar. Soluk soluğa kalıp başını eğince sırtına bas!', tauntEn: 'The wild goat born on the rocks of Munzur leaps to where you are heading and every landing sends a shockwave: jump over it. Then it lowers its horns and charges, bouncing off the wall to come again. Last it springs from the rock and dives twice when its shadow falls. Stomp its back when it is out of breath and lowers its head!' },
  burdur: { name: 'Sagalassos Taş Aslanı', nameEn: 'The Sagalassos Lion', hp: 3, moves: ['charge', 'hop'], speed: 0.9, tier: 1, w: 26, h: 24, taunt: 'Antik kentin taş aslanı yerinden kalkmış: kükreyip ağır ağır toslar. Sonra sıçrar, indiği yeri sarsar. Duvara çarpınca ya da yorulup yere çökünce yelesine bas!', tauntEn: 'The stone lion of the ancient city has left its plinth: it roars and charges slowly. Then it leaps and shakes the ground where it lands. When it hits the wall or slumps down to catch its breath, stomp its mane!' },
  aksaray: { name: 'Kervan Devesi', nameEn: 'The Caravan Camel', hp: 4, moves: ['charge', 'throw', 'summon'], speed: 1.05, tier: 2, w: 28, h: 26, taunt: 'Kervandan kopan deve inatla toslar: üstünden atla. Tuz kesesi savurunca yön değiştir. Sonra yavrularını çağırır, uzak uçtan sıra hâlinde yürürler: üstlerinden atla. Çöküp soluklanınca hörgücüne bas!', tauntEn: 'A camel broken loose from the caravan charges stubbornly: jump over it. Change direction when it flings salt sacks. Then it calls its calves, who march across from the far end in a line: jump over them. Stomp its hump when it kneels to catch its breath!' },
  hakkari: { name: 'Ters Lale', nameEn: 'The Upside-Down Tulip', hp: 3, moves: ['dive', 'throw', 'hop'], speed: 1.1, tier: 3, w: 24, h: 28, taunt: 'Cilo’nun yamacında açan dev ters lale uyanmış: önce havalanır, gölgesi düşünce iki kez dalar, inişte şok dalgası yollar: üstünden atla. Sonra çiçeğinden gözyaşı damlaları savurur, hem durduğun hem gideceğin yere. En sonda sıçrar, her inişte yer sarsılır. Boynunu büküp soluklanınca taç yapraklarına bas!', tauntEn: 'The giant upside-down tulip on the slopes of Cilo has woken: first it rises and dives twice when its shadow falls, sending a shockwave on landing: jump over it. Then it flings teardrops from its bloom at where you stand and where you are heading. Last it leaps and every landing shakes the ground. Stomp its petals when it bows its head to catch its breath!' },
  sakarya: { name: 'Çark Deresi Su Çarkı', nameEn: 'The Çark Water Wheel', hp: 4, moves: ['charge', 'throw', 'sweep'], speed: 1.05, tier: 2, w: 26, h: 26, taunt: 'Dev su çarkı yuvarlanarak gelir: üstünden atla. Kovalarından su savurunca yön değiştir. Yere vurunca iki yana iki su dalgası yayılır: ikisinin de üstünden atla. Dönmez olunca göbeğine bas!', tauntEn: 'The giant water wheel rolls at you: jump over it. Change direction when it flings water from its buckets. When it slams the ground two waves of water run out both ways: jump both. Stomp its hub when it stops turning!' },
  usak: { name: 'Kanatlı Denizatı', nameEn: 'The Winged Seahorse', hp: 4, moves: ['dive', 'throw', 'charge'], speed: 1.05, tier: 2, w: 22, h: 26, taunt: 'Karun Hazinesi’nin altın broşu canlanmış: önce havalanır, gölgesi düşünce dalar; dalarken seni izler, indiği yer sarsılır, dalganın üstünden atla. Sonra inci savurur, gideceğin yere nişan alır. En sonda kanatlarını açıp toslar, daha çabuk gelir. Kanatları düşüp soluklanınca başına bas!', tauntEn: 'The golden brooch of the Karun Treasure has come to life: first it takes off and dives when its shadow falls; it follows you while diving and the ground shakes where it lands, so jump over the wave. Then it flings pearls, aiming where you are heading. Last it spreads its wings and charges, coming sooner. Stomp its head when its wings droop and it stops for breath!' },
  nigde: { name: 'Demirkazık Yaban Keçisi', nameEn: 'The Demirkazık Wild Goat', hp: 5, moves: ['charge', 'hop', 'throw'], speed: 1.1, tier: 3, w: 26, h: 26, taunt: 'Aladağlar’ın dev yaban keçisi Demirkazık’tan inmiş: önce boynuzlarını indirip toslar, duvara çarpınca dönüp bir kez daha gelir: üstünden atla. Sonra kayadan kayaya sıçrar, her inişte yer sarsılır, şok dalgasının üstünden atla. En sonda yamaçtan taş yuvarlar, hem durduğun hem gideceğin yere. Dili dışarıda soluklanınca sırtına bas!', tauntEn: 'The giant wild goat of the Aladağlar has come down from Demirkazık: first it lowers its horns and charges, and after hitting the wall it turns and comes once more: jump over it. Then it leaps from rock to rock and every landing shakes the ground: jump the shockwave. Last it rolls stones down the slope at where you stand and where you are heading. Stomp its back when it pants with its tongue out!' },
  siirt: { name: 'Büryan Kuyusu', nameEn: 'The Büryan Pit', hp: 5, moves: ['burrow', 'throw', 'hop'], speed: 1.1, tier: 3, w: 22, h: 26, taunt: 'Büryancının köz dolu kuyu fırını uyanmış: önce bir yerde sahte tüter, sonra yanındaki toprak titrer ve oradan fırlayıp iki yana köz savurur. Titreyen yerden kaç. Sonra ağzından köz atar, hem durduğun hem gideceğin yere; yüksek gelenin altından koş, alçağın üstünden atla. En sonda sıçrar, her inişte şok dalgası yollar: üstünden atla. Közü sönüp soluklanınca kapağına bas!', tauntEn: 'The büryan maker’s ember-filled pit oven has woken: first it smokes in one spot, then the ground beside it trembles and it bursts out there, flinging embers both ways. Run from the trembling ground. Then it spits embers at where you stand and where you are heading; run under the high ones, jump over the low ones. Last it leaps and every landing sends a shockwave: jump over it. Stomp its lid when its embers die down and it stops for breath!' },
  kirklareli: { name: 'Dupnisa Sarkıtı', nameEn: 'The Dupnisa Stalactite', hp: 3, moves: ['dive', 'rain', 'hop'], speed: 0.9, tier: 1, w: 24, h: 28, taunt: 'Dupnisa’nın dev sarkıtı tavandan kopmuş: önce gölgesi yere düşer, sonra tepeden iner, gölgeden çekil! Tavandan damla taş yağdırır: yerde parlayan halkaların arasına geç. Sonra üç kez sıçrar. Yere saplanıp ya da yorulup soluklanınca başına bas!', tauntEn: 'The giant stalactite of Dupnisa has broken off the ceiling: first its shadow falls on the ground, then it drops from above, step out of the shadow! It rains dripstones from the ceiling: stand between the glowing rings. Then it hops three times. When it gets stuck in the floor or tires and catches its breath, stomp its head!' },
  yozgat: { name: 'Kerkenes Grifonu', nameEn: 'The Kerkenes Griffin', hp: 4, moves: ['dive', 'charge', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Kerkenes’in Frig kabartmasındaki grifon, kartal kanatlı aslan, canlanmış: önce havalanır, gölgesi düşünce dalar; dalarken seni izler, indiği yer sarsılır, dalganın üstünden atla. Sonra pençelerini indirip toslar, daha çabuk gelir. En sonda surdan koparttığı taşları atar, gideceğin yere nişan alır. Kanatları düşüp soluklanınca sırtına bas!', tauntEn: 'The griffin of the Phrygian relief at Kerkenes, a lion with eagle’s wings, has come to life: first it takes off and dives when its shadow falls; it follows you while diving and the ground shakes where it lands, so jump over the wave. Then it lowers its claws and charges, coming sooner each time. Last it throws stones torn from the city wall, aiming where you are heading. Stomp its back when its wings droop and it stops for breath!' },
  karaman: { name: 'Divle Obruğu', nameEn: 'The Divle Sinkhole', hp: 4, moves: ['burrow', 'hop', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Divle’nin peynir olgunlaşan obruğu ağzını açmış: önce yerin altına dalar, toprak kabarınca oradan fırlayıp iki yana taş savurur. Kabaran yerden kaç. Sonra dört kez sıçrar, gideceğin yere iner. En sonda kaya parçası atar, gideceğin yere nişan alır: adımını değiştir. Ağzı kapanıp soluklanınca tepesine bas!', tauntEn: 'The sinkhole of Divle, where the cheese ripens, has opened its mouth: first it dives underground and bursts out where the earth bulges, flinging stones both ways. Run from the bulging ground. Then it hops four times, landing where you are heading. Last it throws chunks of rock, aiming where you are heading: change your step. Stomp its top when its mouth closes and it stops for breath!' },
  batman: { name: 'Raman Tulumbası', nameEn: 'The Raman Pumpjack', hp: 5, moves: ['hop', 'sweep', 'throw'], speed: 1.1, tier: 3, w: 28, h: 24, taunt: 'Raman Dağı’nın petrol tulumbası yerinden kalkmış: önce sıçrar, gideceğin yere iner, her inişte şok dalgası yollar: üstünden atla. Sonra çekiç kafasını yere vurur: yerden üç dalga gelir, üstünden atla. En sonda kara petrol damlası savurur, hem durduğun hem gideceğin yere; yüksek gelenin altından koş, alçağın üstünden atla. Kafası öne düşüp soluklanınca üstüne bas!', tauntEn: 'The oil pumpjack of Mount Raman has torn loose: first it leaps and lands where you are heading, every landing sending a shockwave: jump over it. Then it slams its hammer head on the ground: three waves run along it, jump over them. Last it flings black oil drops at where you stand and where you are heading; run under the high ones, jump over the low ones. Stomp it when its head droops and it stops for breath!' },
  bilecik: { name: 'Söğüt Çınarı', nameEn: 'The Söğüt Plane Tree', hp: 3, moves: ['hop', 'rain', 'throw'], speed: 0.9, tier: 1, w: 26, h: 30, taunt: 'Söğüt’ün yaşlı çınarı köklerinden uyanmış: üç kez sıçrar, indiği yeri sarsar. Dallarını silkeler, ayva yağdırır: yerde parlayan halkaların arasına geç. Sonra üç ayva fırlatır, gölgeden çekil. Yorulup yaprakları sarkınca tepesine bas!', tauntEn: 'The old plane tree of Söğüt has woken from its roots: it hops three times and shakes the ground where it lands. It shakes its branches and rains quinces: stand between the glowing rings. Then it throws three quinces, so step out of the shadows. When it tires and its leaves droop, stomp its crown!' },
  cankiri: { name: 'Tuz Golemi', nameEn: 'The Salt Golem', hp: 4, moves: ['charge', 'hop', 'throw', 'rain'], speed: 1.05, tier: 2, w: 26, h: 28, taunt: 'Tuz Mağarası’nın kristallerinden doğan golem ağır ağır toslar, her seferinde daha çabuk gelir. Sonra dört kez sıçrar, gideceğin yere iner. Tuz kristali fırlatır, gideceğin yere nişan alır: adımını değiştir. En sonda mağaranın tavanından tuz yağdırır: yerde parlayan halkaların arasına geç. Çatlayıp soluklanınca tepesine bas!', tauntEn: 'The golem born from the crystals of the Salt Cave charges heavily, sooner each time. Then it hops four times, landing where you are heading. It throws salt crystals, aiming where you are heading: change your step. Last it makes salt rain from the cave ceiling: stand between the glowing rings. Stomp its top when it cracks and stops for breath!' },
  igdir: { name: 'Ağrı Fırtınası', nameEn: 'The Ağrı Storm', hp: 5, moves: ['dive', 'throw', 'rain'], speed: 1.0, tier: 3, w: 26, h: 24, taunt: 'Ağrı’nın zirvesinden inen kar bulutu uyanmış: önce havalanır, gölgesi düşünce iki kez dalar, inişte şok dalgası yollar: üstünden atla. Sonra buz kristali savurur, hem durduğun hem gideceğin yere; yüksek gelenin altından koş, alçağın üstünden atla. En sonda gökten dolu yağdırır: yerde parlayan yerden çekil. Bulutu seyrelip soluklanınca üstüne bas!', tauntEn: 'The snow cloud that comes down from the summit of Ağrı has woken: first it rises and dives twice when its shadow falls, and the landing sends a shockwave: jump over it. Then it flings ice crystals at where you stand and where you are heading; run under the high one, jump over the low one. Last, it rains hail from the sky: step away from the glowing marks. Stomp it when the cloud thins out and it stops for breath!' },
  osmaniye: { name: 'Karatepe Aslanı', nameEn: 'The Karatepe Lion', hp: 4, moves: ['charge', 'hop', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Karatepe’nin kapısını bekleyen bazalt aslan canlanmış: önce kükreyip toslar, her seferinde daha çabuk gelir. Sonra dört kez sıçrar, gideceğin yere iner. En sonda kapıdan kopardığı bazalt taşları atar, gideceğin yere nişan alır. Yelesi düşüp soluklanınca sırtına bas!', tauntEn: 'The basalt lion guarding the gate of Karatepe has come to life: first it roars and charges, sooner each time. Then it hops four times and lands where you are heading. Last it throws basalt stones torn from the gate, aiming where you are heading. When its mane droops and it catches its breath, stomp on its back!' },
  duzce: { name: 'Efteni Turnası', nameEn: 'The Efteni Crane', hp: 3, moves: ['dive', 'hop', 'dive'], speed: 0.9, tier: 1, w: 24, h: 28, taunt: 'Efteni Gölü’nün boz turnası kanat çırpıp havalanır: gölgesi yere düşünce tepeden dalar, gölgeden çekil! Sonra uzun bacaklarıyla üç kez sıçrar. En sonda bir kez daha dalar. Gagası çamura saplanıp ya da yorulup soluklanınca sırtına bas!', tauntEn: 'The grey crane of Lake Efteni flaps and takes off: when its shadow falls on the ground it dives from above, step out of the shadow! Then it hops three times on its long legs. Last it dives once more. When its beak gets stuck in the mud or it tires and catches its breath, stomp its back!' },
  kirsehir: { name: 'Bozkır Hortumu', nameEn: 'The Steppe Whirlwind', hp: 4, moves: ['charge', 'dive', 'throw'], speed: 1.05, tier: 2, w: 24, h: 28, taunt: 'Bozkırın toz hortumu bağlama sesiyle dönmeye başladı: önce eğilip savrularak toslar, her seferinde daha çabuk gelir. Sonra havalanır, gölgesi düşünce dalar; dalarken seni izler, indiği yer sarsılır, dalganın üstünden atla. En sonda toz topu atar, gideceğin yere nişan alır: adımını değiştir. Tozu çöküp soluklanınca tepesine bas!', tauntEn: 'The dust devil of the steppe has started spinning to the sound of a bağlama: first it leans over and charges in a whirl, sooner each time. Then it rises and dives when its shadow falls; it follows you while diving and the ground shakes where it lands, so jump over the wave. Last it throws balls of dust, aiming where you are heading: change your step. Stomp its top when its dust settles and it stops for breath!' },
  mus: { name: 'Ova Kartalı', nameEn: 'The Plains Eagle', hp: 5, moves: ['dive', 'throw', 'charge'], speed: 1.1, tier: 3, w: 26, h: 24, taunt: 'Ova Kartalı, Murat Nehri boyunca süzülür. Gölgesi yere düşünce kaç, iki kez dalar, her inişte yerden şok dalgası yollar; üstünden atla. Sonra kanadından tüy savurur, hem durduğun hem gideceğin yere: yükseğin altından koş, alçağın üstünden atla. En sonda yerde koşup toslar, duvardan dönüp bir daha gelir. Kanatlarını yere serip soluklanınca üstüne bas!', tauntEn: 'The Plains Eagle glides along the Murat River. Run when its shadow falls, it dives twice and every landing sends a shockwave along the ground; jump over it. Then it flings feathers from its wings at where you stand and where you are heading: run under the high ones, jump over the low ones. Last it charges along the ground and turns at the wall to come again. Stomp it when it spreads its wings on the ground to catch its breath!' },
  kilis: { name: 'Ravanda Mancınığı', nameEn: 'The Ravanda Catapult', hp: 4, moves: ['charge', 'hop', 'volley'], speed: 1.05, tier: 2, w: 28, h: 26, taunt: 'Ravanda Kalesi’nin dev ahşap mancınığı tekerlerini çözmüş: önce gıcırdayıp toslar, her seferinde daha çabuk gelir: üstünden atla. Sonra dört kez sıçrar, gideceğin yere iner. En sonda kolunu gerip üç taş gülle fırlatır: yerde parlayan halkaların arasında dur. Kolu düşüp soluklanınca tepesine bas!', tauntEn: 'The giant wooden catapult of Ravanda Castle has unlocked its wheels: first it creaks and charges, sooner each time: jump over it. Then it hops four times, landing where you are heading. Last it draws back its arm and hurls three stone balls: stand between the glowing rings. Stomp its top when its arm drops and it stops for breath!' },
  yalova: { name: 'Termal Kurnası', nameEn: 'The Termal Basin', hp: 3, moves: ['hop', 'throw', 'sweep'], speed: 0.9, tier: 1, w: 26, h: 26, taunt: 'Termal hamamının dev mermer kurnası buhar püskürterek uyanmış: üç kez sıçrar, indiği yeri sarsar. Sonra üç avuç sıcak su fırlatır, gölgeden çekil. En sonda yere çöküp iki yana sıcak su dalgası yollar: üstünden atla. Buharı tükenip soluklanınca kenarına bas!', tauntEn: 'The giant marble basin of the Termal bathhouse has woken up puffing steam: it hops three times and shakes the ground where it lands. Then it throws three handfuls of hot water, so step out of the shadows. Last it slams down and sends a hot water wave to both sides: jump over it. When its steam runs out and it catches its breath, stomp its rim!' },
  bartin: { name: 'Bartın Mavnası', nameEn: 'The Bartın Barge', hp: 3, moves: ['charge', 'sweep', 'throw'], speed: 0.85, tier: 1, w: 30, h: 22, taunt: 'Irmağın yaşlı mavnası karaya çıkmış: önce düdüğünü öttürür, sonra pruvasıyla toslar; duvara çarpınca sersemler. Sonra küreğini yere vurur: iki yana iki dalga gelir, üstünden atla. En sonda üç kereste takozu fırlatır, gölgeden çekil. Bacası tütmeyi kesip soluklanınca güvertesine bas!', tauntEn: 'The old barge of the river has come ashore: first it blows its whistle, then it rams with its bow; when it hits the wall it gets dizzy. Then it slams its oar on the ground: two waves run to both sides, jump over them. Last it throws three blocks of timber, so step out of the shadows. When its funnel stops smoking and it catches its breath, stomp its deck!' },
  kirikkale: { name: 'Dökümhane Potası', nameEn: 'The Foundry Crucible', hp: 4, moves: ['hop', 'throw', 'charge'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Dökümhanenin eriyik dolu potası kızgınlıkla kaynadı: önce dört kez sıçrar, gideceğin yere iner; inişini izle, altında kalma. Sonra kıvılcım saçar, gideceğin yere nişan alır: adımını değiştir. En sonda eğilip toslar, her seferinde daha çabuk gelir. Ateşi sönüp soluklanınca kapağına bas!', tauntEn: 'The foundry crucible, full of molten iron, has boiled over with rage: first it hops four times and lands where you are heading; watch it land and don’t get caught underneath. Then it spits sparks, aiming where you are heading: change your step. Last it tips forward and charges, sooner each time. Stomp its lid when its fire dies down and it stops for breath!' },
  sirnak: { name: 'Cudi Gemisi', nameEn: 'The Ark of Cudi', hp: 5, moves: ['hop', 'rain', 'sweep'], speed: 1.05, tier: 3, w: 30, h: 24, taunt: 'Cudi’nin doruğunda karaya oturmuş dev ahşap gemi uyanmış: önce sıçrar, gideceğin yere iner, her inişte şok dalgası yollar: üstünden atla. Sonra güvertesinden kalas yağdırır: yerde parlayan yerden çekil. En sonda teknesiyle yere vurur, iki yana tufan dalgası yollar: üstünden atla. Teknesi yan yatıp soluklanınca güvertesine bas!', tauntEn: 'The giant wooden ark that ran aground on the summit of Cudi has woken: first it hops and lands where you are heading, and every landing sends a shockwave: jump over it. Then it rains planks from its deck: step away from the glowing marks. Last it slams its hull on the ground and sends a flood wave both ways: jump over it. Stomp its deck when the hull tips over and it stops for breath!' },
  atina: { name: 'Akropolis Baykuşu', nameEn: 'The Owl of the Acropolis', hp: 4, moves: ['hop', 'dive', 'rain'], speed: 1.0, tier: 2, w: 24, h: 22, taunt: 'Eski sikkelerden fırlayan dev baykuş uyanmış: önce gideceğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. Sonra havalanıp dalarken seni izler; indiği yer sarsılır, yön değiştir. En sonda kanat çırpıp zeytin yağdırır: yerde parlayan yerden çekil. Tüyleri kabarıp soluklanınca üstüne bas!', tauntEn: 'The giant owl that flew off the old coins has woken: first it hops to where you are heading, and every landing sends a shockwave: jump over it. Then it takes off and tracks you as it dives; the ground shakes, so change direction. Last it flaps its wings and rains olives: step away from the glowing marks. Stomp it when its feathers puff up and it stops for breath!' },
  roma: { name: 'Kolezyum Aslanı', nameEn: 'The Lion of the Colosseum', hp: 4, moves: ['charge', 'hop', 'sweep'], speed: 0.85, tier: 3, w: 30, h: 24, taunt: 'Kolezyum’un yer altından kükreyen taş aslan uyanmış: önce kumda hızla toslar, duvara çarpınca geri döner: üstünden atla. Sonra gideceğin yere sıçrar, her inişte şok dalgası yollar. En sonda pençesiyle kuma vurur, iki yana kum dalgası yollar: üstünden atla. Yelesi savrulup soluklanınca sırtına bas!', tauntEn: 'The stone lion roaring from beneath the Colosseum has woken: first it charges fast across the sand and turns back off the wall: jump over it. Then it hops to where you are heading, and every landing sends a shockwave. Last it slams its paw into the sand and sends a sand wave both ways: jump over it. Stomp its back when its mane flops and it stops for breath!' },
  paris: { name: 'Notre-Dame Gargoyle’ü', nameEn: 'The Notre-Dame Gargoyle', hp: 4, moves: ['dive', 'throw', 'rain'], speed: 1.0, tier: 2, w: 26, h: 24, taunt: 'Notre-Dame’ın çatısından taş bir gargoyle uyanmış: önce havalanıp üstüne dalar; indiği yer sarsılır, yön değiştir. Sonra kavisli taş parçaları fırlatır: yükseğin altından koş, alçağın üstünden atla. En sonda yağmur oluğundan su döker: yerde parlayan yerden çekil. Kanatları düşüp soluklanınca üstüne bas!', tauntEn: 'A stone gargoyle has woken on the roof of Notre-Dame: first it takes off and dives at you; the ground shakes where it lands, so change direction. Then it hurls arcing chips of stone: run under the high ones, jump the low ones. Last it pours water from the gutter: step away from the glowing marks. Stomp it when its wings droop and it stops for breath!' },
  amsterdam: { name: 'Kanal Balıkçılı', nameEn: 'The Canal Heron', hp: 4, moves: ['charge', 'dive', 'volley'], speed: 1.0, tier: 2, w: 24, h: 26, taunt: 'Kanal kıyısında bekleyen dev gri balıkçıl uyanmış: önce uzun bacaklarıyla kıyı boyunca koşar, duvara çarpınca geri döner: üstünden atla. Sonra havalanıp dalar; indiği yer sarsılır, yön değiştir. En sonda gagasından üç ringa fırlatır: yerdeki halkaların arasında dur. Boynu bükülüp soluklanınca sırtına bas!', tauntEn: 'The giant grey heron waiting by the canal has woken: first it runs along the quay on its long legs and turns back off the wall: jump over it. Then it takes off and dives; the ground shakes where it lands, so change direction. Last it flings three herrings from its beak: stand between the rings on the ground. Stomp its back when its neck droops and it stops for breath!' },
  prag: { name: 'Prag Golemi', nameEn: 'The Golem of Prague', hp: 4, moves: ['hop', 'burrow', 'sweep'], speed: 0.85, tier: 3, w: 30, h: 30, taunt: 'Eski şehrin çatı katında uyuyan kil dev uyanmış: önce gideceğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. Sonra kaldırım taşlarının altına dalar; bir yer kabarır ama asıl çıkışı ikinci işarettir, oradan uzak dur. En sonda yumruğuyla yere vurur, iki yana dalga yollar: üstünden atla. Alnındaki harf sönüp soluklanınca omzuna bas!', tauntEn: 'The clay giant asleep in the old town’s attic has woken: first it hops to where you are heading, and every landing sends a shockwave: jump over it. Then it dives under the cobbles; one spot bulges, but the real exit is the second mark, so stay clear of it. Last it pounds the ground and sends a wave both ways: jump over it. Stomp its shoulder when the letter on its brow fades and it stops for breath!' },
  viyana: { name: 'Çift Başlı Kartal', nameEn: 'The Double-Headed Eagle', hp: 5, moves: ['dive', 'rain', 'sweep'], speed: 0.9, tier: 3, w: 30, h: 26, taunt: 'Saray kapısının armasından altın bir kartal uyanmış, iki başıyla iki yana bakıyor: önce havalanıp üstüne dalar; indiği yer sarsılır, yön değiştir. Sonra kanat çırpıp vals notası yağdırır: yerde parlayan yerden çekil. En sonda kanadıyla yere vurur, iki yana dalga yollar: üstünden atla. İki başı birden eğilip soluklanınca sırtına bas!', tauntEn: 'A golden eagle has woken from the crest on the palace gate, its two heads looking both ways: first it takes off and dives at you; the ground shakes where it lands, so change direction. Then it flaps and rains waltz notes: step away from the glowing marks. Last it beats the ground with a wing and sends a wave both ways: jump over it. Stomp its back when both heads bow and it stops for breath!' },
  barselona: { name: 'Mozaik Ejder', nameEn: 'The Mosaic Dragon', hp: 4, moves: ['charge', 'volley', 'hop'], speed: 1.0, tier: 2, w: 28, h: 22, taunt: 'Park Güell’in merdivenindeki çini pullu ejder uyanmış: önce mozaik basamaklar boyunca kayarak toslar, duvara çarpınca geri döner: üstünden atla. Sonra ağzından üç renkli çini fırlatır: yerdeki halkaların arasında dur. En sonda gideceğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. Pulları sönüp soluklanınca sırtına bas!', tauntEn: 'The tile-scaled dragon on the stairs of Park Güell has woken: first it slides down the mosaic steps and charges, turning back when it hits the wall: jump over it. Then it spits three coloured tiles: stand between the rings on the ground. Last it hops to where you are heading, and every landing sends a shockwave: jump over it. Stomp its back when its scales dim and it stops for breath!' },
  lizbon: { name: 'Belém Gergedanı', nameEn: 'The Rhino of Belém', hp: 4, moves: ['charge', 'throw', 'sweep'], speed: 1.0, tier: 2, w: 30, h: 24, taunt: 'Belém Kulesi’nin duvarındaki taş gergedan yerinden kopmuş: önce rıhtım boyunca toslar, duvara çarpınca geri döner: üstünden atla. Sonra boynuzuyla kavisli azulejo çinisi fırlatır: yükseğin altından koş, alçağın üstünden atla. En sonda ayağını yere vurur, iki yana dalga yollar: üstünden atla. Boynuzu yere değip soluklanınca sırtına bas!', tauntEn: 'The stone rhino on the wall of Belém Tower has broken loose: first it charges along the quay, turning back when it hits the wall: jump over it. Then it flings arcing azulejo tiles with its horn: run under the high ones, jump the low ones. Last it stamps the ground and sends a wave both ways: jump over it. Stomp its back when its horn touches the ground and it stops for breath!' },
  londra: { name: 'Kule Kuzgunu', nameEn: 'The Raven of the Tower', hp: 5, moves: ['dive', 'volley', 'rain'], speed: 0.9, tier: 3, w: 26, h: 24, taunt: 'Londra Kulesi’nin en yaşlı kuzgunu uyanmış: önce havalanıp üstüne dalar; indiği yer sarsılır, yön değiştir. Sonra üç kara tüy fırlatır: yerdeki halkaların arasında dur. En sonda kanat çırpıp Londra yağmuru yağdırır: yerde parlayan yerden çekil. Tüyleri kabarıp soluklanınca sırtına bas!', tauntEn: 'The oldest raven of the Tower of London has woken: first it takes off and dives at you; the ground shakes where it lands, so change direction. Then it flings three black feathers: stand between the rings on the ground. Last it flaps and brings down London rain: step away from the glowing marks. Stomp its back when its feathers ruffle and it stops for breath!' },
  berlin: { name: 'Renkli Ayı', nameEn: 'The Painted Bear', hp: 5, moves: ['charge', 'throw', 'sweep'], speed: 0.9, tier: 3, w: 30, h: 28, taunt: 'Berlin’in boyalı ayısı uyandı: önce toslar, sonra duvar parçası fırlatır, en son yere vurur ve iki yana dalga yollar, üstünden atla. Yorulup oturunca başına bas!', tauntEn: 'Berlin’s painted bear is awake: it charges, then hurls chunks of the Wall, then slams the ground and sends a wave both ways, so jump over it. Stomp it when it sits down tired!' },
  venedik: { name: 'Cam Ahtapot', nameEn: 'The Glass Octopus', hp: 4, moves: ['hop', 'volley', 'sweep'], speed: 1.0, tier: 2, w: 28, h: 24, taunt: 'Murano fırınından çıkan cam ahtapot sıçrar, üç renkli cam boncuk atar (işaretlerin arasında dur), sonra kollarıyla suya vurur, yerden dalga gelir. Camı sönünce tepesine bas!', tauntEn: 'The glass octopus from a Murano furnace hops, throws three coloured glass beads (stand between the marks), then slaps the water and a wave runs along the ground. Stomp its head when its glass goes dull!' },
  budapeste: { name: 'Dev Yayın Balığı', nameEn: 'The Giant Catfish', hp: 5, moves: ['burrow', 'volley', 'rain'], speed: 0.9, tier: 3, w: 32, h: 20, taunt: 'Termal havuzun dibindeki dev yayın balığı dalar ve ayağının dibinden çıkar, sıcak su fışkırtır, en son buharı yağmur gibi indirir: yerde parlayan yerden çekil. Bıyıkları düşünce sırtına bas!', tauntEn: 'The giant catfish at the bottom of the thermal pool dives and bursts up under your feet, sprays hot water, then brings the steam down like rain: step away from the glowing spots. Stomp its back when its whiskers droop!' },
  newyork: { name: 'Sarı Taksi', nameEn: 'The Yellow Cab', hp: 4, moves: ['charge', 'hop', 'throw'], speed: 1.05, tier: 2, w: 30, h: 22, taunt: 'Kavşakta beklemekten sabrı tükenen sarı taksi uyanmış: önce korna çalıp toslar, her seferinde daha çabuk gelir. Sonra dört kez seker, gideceğin yere iner. En sonda bagajından bavul fırlatır, gideceğin yere nişan alır. Motoru susup soluklanınca tavanına bas!', tauntEn: 'A yellow cab that ran out of patience waiting at the crossing has woken: first it honks and charges, sooner each time. Then it bounces four times, landing where you are heading. Last it flings suitcases from its trunk, aiming where you are heading. Stomp its roof when its engine stalls and it stops for breath!' },
  meksiko: { name: 'Tüylü Yılan', nameEn: 'The Feathered Serpent', hp: 4, moves: ['charge', 'sweep', 'volley'], speed: 1.0, tier: 2, w: 30, h: 22, taunt: 'Piramidin basamaklarındaki taş yılan başı canlanmış, yeşil tüylerini kabartmış: önce kıvrılarak yer boyunca toslar, duvara çarpınca geri döner: üstünden atla. Sonra kuyruğunu yere vurur, iki yana dalga yollar: üstünden atla. En sonda ağzından üç yeşim taşı fırlatır: yerdeki halkaların arasında dur. Tüyleri sönüp soluklanınca başına bas!', tauntEn: 'The stone serpent head on the pyramid’s steps has come to life, its green feathers bristling: first it coils and charges along the ground, turning back when it hits the wall: jump over it. Then it slams its tail on the ground and sends a wave both ways: jump over it. Last it spits three jade stones: stand between the rings on the ground. Stomp its head when its feathers dim and it stops for breath!' },
  havana: { name: 'Malecón Yengeci', nameEn: 'The Malecón Crab', hp: 3, moves: ['charge', 'hop'], speed: 0.9, tier: 1, w: 28, h: 20, taunt: 'Malecón’un kıyı duvarında yaşayan dev kara yengeci kayalardan çıkmış: kıskaçlarını şaklatıp yan yan, ağır ağır toslar. Sonra sıçrar, indiği yeri sarsar. Duvara çarpıp ya da yorulup soluklanınca kabuğuna bas!', tauntEn: 'The giant land crab that lives on the Malecón’s sea wall has climbed out of the rocks: it snaps its claws and charges slowly, sideways. Then it leaps and shakes the ground where it lands. When it hits the wall or tires and catches its breath, stomp its shell!' },
  rio: { name: 'Urca Saguisi', nameEn: 'The Urca Marmoset', hp: 4, moves: ['hop', 'throw', 'dive'], speed: 1.0, tier: 2, w: 22, h: 24, taunt: 'Urca Tepesi’nin ağaçlarında yaşayan, kulakları püsküllü minik maymun sagui teleferikten inmiş; muzunu paylaşmaya hiç niyeti yok: önce dört kez seker, gideceğin yere iner. Sonra muz kabuğu fırlatır, gideceğin yere nişan alır. En sonda yukarı sıçrayıp üstüne dalar: gölgesi düşünce kenara çekil; indiği yer sarsılır, dalganın üstünden atla. Soluklanıp kuyruğunu sarkıtınca üstüne bas!', tauntEn: 'The tufted-eared marmoset that lives in the trees of Urca Hill has come down from the cable car and has no intention of sharing its banana: first it bounces four times, landing where you are heading. Then it flings banana peels, aiming where you are heading. Last it leaps up high and dives on you: step aside when its shadow falls; the ground shakes where it lands, so jump the wave. Stomp it when it stops for breath and its tail droops!' },
  buenosaires: { name: 'Dev Hornero', nameEn: 'The Giant Ovenbird', hp: 5, moves: ['hop', 'dive', 'volley'], speed: 0.95, tier: 3, w: 26, h: 24, taunt: 'Arjantin’in ulusal kuşu hornero, çamurdan fırın biçiminde yuva yapar. Dev bir hornero yuvasından çıkmış: önce gideceğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. Sonra havalanıp üstüne dalar; indiği yer sarsılır, yön değiştir. En sonda üç çamur topağı fırlatır: yerdeki halkaların arasında dur. Kanatları düşüp soluklanınca sırtına bas!', tauntEn: 'The hornero, Argentina’s national bird, builds a mud nest shaped like an oven. A giant one has come out of its nest: first it hops to where you are heading, and every landing sends a shockwave: jump over it. Then it takes off and dives at you; the ground shakes where it lands, so change direction. Last it flings three clods of mud: stand between the rings on the ground. Stomp its back when its wings droop and it stops for breath!' },
  cusco: { name: 'And Kondoru', nameEn: 'The Andean Condor', hp: 5, moves: ['dive', 'rain', 'sweep'], speed: 0.9, tier: 3, w: 30, h: 26, taunt: 'And Dağları’nın dev kondoru doruklardan inmiş, kanatları üç metreyi aşar: önce havalanıp üstüne dalar; indiği yer sarsılır, yön değiştir. Sonra kanat çırpıp dağdan taş yağdırır: yerde parlayan yerden çekil. En sonda kanadıyla yere vurur, iki yana rüzgâr dalgası yollar: üstünden atla. Boynunu büküp soluklanınca sırtına bas!', tauntEn: 'The giant condor of the Andes has come down from the peaks, its wings over three metres wide: first it takes off and dives at you; the ground shakes where it lands, so change direction. Then it flaps and rains stones from the mountain: step away from the glowing marks. Last it beats the ground with a wing and sends a gust both ways: jump over it. Stomp its back when it bows its neck and stops for breath!' },
  tokyo: { name: 'Dev Kızıl Fener', nameEn: 'The Giant Red Lantern', hp: 4, moves: ['hop', 'rain', 'sweep'], speed: 1.0, tier: 2, w: 26, h: 28, taunt: 'Shinjuku’nun küçük lokantalarının kapısında sallanan kızıl kâğıt fenerlerin en büyüğü gece yarısı canlanmış; sokağın sonunu kimseye bırakmaz: önce sıçraya sıçraya gideceğin yere iner, yolundan çekil. Sonra içindeki alevden havai fişek patlatır, kıvılcımlar yağar: yerde parlayan yerden çekil. En sonda dibiyle yere vurur, iki yana dalga yollar: üstünden atla. Alevi titreyip kâğıdı sönünce tepesine bas!', tauntEn: 'The biggest of the red paper lanterns that sway at the doors of Shinjuku’s little restaurants has come alive at midnight; it lets no one reach the end of the street: first it bounds along and lands where you are heading, so get out of its way. Then it bursts fireworks from the flame inside and sparks rain down: step away from the glowing spots on the ground. Last it slams its base on the ground and sends a wave both ways: jump over it. When its flame flickers and the paper goes dim, stomp on its top!' },
  kyoto: { name: 'Tapınak Tilkisi', nameEn: 'The Shrine Fox', hp: 3, moves: ['charge', 'throw', 'hop'], speed: 0.9, tier: 1, w: 26, h: 24, taunt: 'Yaramaz bir tilki Fushimi Inari’nin taş tilkilerinden birinin kılığına girmiş; ağzında pirinç ambarının anahtarı, kimseyi geçirmez: önce kuyruğunu kabartıp üstüne koşar, duvara çarpınca sersemler. Sonra üç mavi tilki ateşi savurur: düşecekleri yerden uzak dur. En sonda gideceğin yere sıçrar. Kulakları düşüp soluklanınca sırtına bas!', tauntEn: 'A mischievous fox has disguised itself as one of the stone foxes of Fushimi Inari; with the key to the rice granary in its mouth, it lets no one pass: first it fluffs up its tail and runs at you, and it is dazed when it hits the wall. Then it flings three blue foxfires: stay clear of where they will land. Last it leaps to where you are heading. When its ears droop and it stops for breath, stomp its back!' },
  seul: { name: 'Taş Haechi', nameEn: 'The Stone Haechi', hp: 4, moves: ['charge', 'rain', 'hop'], speed: 1.0, tier: 2, w: 28, h: 24, taunt: 'Gwanghwamun’un önünde bekleyen taş haechi uyanmış; sarayı yangından koruyan bu efsanevi yaratık kapıyı kimseye bırakmaz: önce tek boynuzunu indirip toslar, duvara çarpınca sersemler. Sonra kükrer, saray damlarından kiremit yağar: yerde parlayan yerlerden çekil. En son gideceğin yere sıçrar. Soluklanıp yelesini sarkıtınca üstüne bas!', tauntEn: 'The stone haechi that waits in front of Gwanghwamun has woken up; this legendary beast that guards the palace from fire lets no one through the gate: first it lowers its single horn and charges, and it is dazed when it hits the wall. Then it roars and roof tiles rain down from the palace roofs: step away from the glowing spots on the ground. Last it leaps to where you are heading. Stomp it when it stops for breath and its mane droops!' },
  pekin: { name: 'Ejder Uçurtma', nameEn: 'The Dragon Kite', hp: 5, moves: ['dive', 'rain', 'volley'], speed: 0.95, tier: 3, w: 30, h: 24, taunt: 'Tiananmen’in göğünde uçan dev ejder uçurtma ipini koparmış, kâğıt pulları rüzgârda hışırdıyor: önce havalanıp üstüne dalar; indiği yer sarsılır, yön değiştir. Sonra kuyruğundan Bahar Bayramı’nın kırmızı kâğıt fişeklerini yağdırır: yerde parlayan yerden çekil. En sonda ağzından üç kırmızı fener savurur: yerdeki halkaların arasında dur. Bıyıkları sarkıp soluklanınca sırtına bas!', tauntEn: 'The giant dragon kite flying over Tiananmen has snapped its string, its paper scales rustling in the wind: first it takes off and dives at you; the ground shakes where it lands, so change direction. Then it rains red paper firecrackers from its tail: step away from the glowing marks. Last it flings three red lanterns from its mouth: stand between the rings on the ground. Stomp its back when its whiskers droop and it stops for breath!' },
  bangkok: { name: 'Yeşil Yakşa', nameEn: 'The Green Yaksha', hp: 4, moves: ['charge', 'volley', 'sweep'], speed: 1.0, tier: 2, w: 28, h: 30, taunt: 'Wat Phra Kaew’in kapısını bekleyen yeşil yüzlü dev yakşa heykeli uyanmış, elinde koca bir topuz: önce topuzunu omzuna alıp toslar, duvara çarpınca geri döner: üstünden atla. Sonra gövdesini kaplayan porselen kırıklarından üç parça fırlatır: yerdeki halkaların arasında dur. En sonda topuzunu yere vurur, iki yana dalga yollar: üstünden atla. Sivri tacı yana kayıp soluklanınca omzuna bas!', tauntEn: 'The green-faced giant yaksha statue guarding the gate of Wat Phra Kaew has woken, a huge club in its hand: first it shoulders its club and charges, turning back off the wall: jump over it. Then it hurls three shards of the porcelain that covers its body: stand between the rings on the ground. Last it slams its club on the ground and sends a wave both ways: jump over it. Stomp its shoulder when its pointed crown slips sideways and it stops for breath!' },
  semerkant: { name: 'Registan Kaplanı', nameEn: 'The Tiger of the Registan', hp: 5, moves: ['charge', 'rain', 'volley'], speed: 1.0, tier: 3, w: 30, h: 22, taunt: 'Şirdar Medresesi’nin taç kapısındaki çini kaplan, sırtındaki güneşle birlikte uyanmış: önce meydanın kumunda hızla toslar, duvara çarpınca dönüp bir daha gelir: üstünden atla. Sonra kükreyip cepheden çini yağdırır: yerde parlayan yerden çekil. En sonda sırtındaki güneşten üç kıvılcım savurur: yerdeki halkaların arasında dur. Dilini çıkarıp soluklanınca sırtına bas!', tauntEn: 'The tiled tiger on the portal of the Sher-Dor Madrasa has woken up along with the sun on its back: first it charges fast across the sand of the square, and after hitting the wall it turns and comes again: jump over it. Then it roars and rains tiles from the facade: step away from the glowing marks. Last it flings three sparks from the sun on its back: stand between the rings on the ground. Stomp its back when its tongue lolls out and it stops for breath!' },
  sanfrancisco: { name: 'Dev Tramvay Zili', nameEn: 'The Giant Cable Car Bell', hp: 5, moves: ['hop', 'sweep', 'volley'], speed: 1.0, tier: 3, w: 26, h: 28, taunt: 'Union Square’deki zil yarışmasından kaçan dev bronz tramvay zili uyanmış: önce gideceğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. Dev Tramvay Zili sallanınca yerden dalga gelir, üstünden atla; üç dalga art arda gelir. En sonda üç pirinç tramvay jetonu fırlatır: yerdeki halkaların arasında dur. Tokmağı susup soluklanınca tepesine bas!', tauntEn: 'The giant bronze cable car bell that ran away from the Union Square bell-ringing contest has woken: first it hops to where you are heading, and every landing sends a shockwave: jump over it. When the Giant Cable Car Bell swings, a wave runs along the ground: jump over it; three waves come in a row. Last it flings three brass cable car tokens: stand between the rings on the ground. When its clapper goes quiet and it stops for breath, stomp on its top!' },
  jaipur: { name: 'Şahane Tavus', nameEn: 'The Royal Peacock', hp: 4, moves: ['hop', 'volley', 'throw'], speed: 1.0, tier: 2, w: 28, h: 26, taunt: 'Hawa Mahal’in damında dans eden şahane tavus uyanmış: önce gideceğin yere sıçrar, yolundan çekil. Şahane Tavus kuyruğunu açınca yerde üç parıltı belirir: tüyler oraya düşer, aralarında dur. En sonda gagasıyla kavisli tüy savurur, gideceğin yere nişan alır: düşeceği yerden uzak dur. Tüy savurup soluklanınca üstüne bas!', tauntEn: 'The royal peacock dancing on the roof of Hawa Mahal has woken: first it hops to where you are heading, so get out of its way. When the Royal Peacock fans its tail, three glints appear on the ground: the feathers land there, so stand between them. Last it flicks arcing feathers with its beak, aiming where you are heading: stay clear of where they land. When it stops to catch its breath after a volley, stomp on it!' },
  hongkong: { name: 'Buhar Sepeti', nameEn: 'The Steam Basket', hp: 3, moves: ['hop', 'volley', 'sweep'], speed: 1.0, tier: 3, w: 28, h: 24, taunt: 'Mong Kok’taki dim sum lokantasından kaçan dev bambu buhar sepeti uyanmış: önce gideceğin yere sıçrar, yolundan çekil. Buhar Sepeti kapağını kaldırınca yerde üç işaret belirir: üç sıcak çörek oraya düşer, işaretlerin arasında dur. En sonda buharla kabarıp yere çarpar, iki yana yerden buhar dalgası yollar: üstünden atla. Kapağı kapanıp soluklanınca üstüne bas!', tauntEn: 'The giant bamboo steam basket that ran away from a Mong Kok dim sum house has woken: first it hops to where you are heading, so get out of its way. When the Steam Basket lifts its lid, three marks appear on the ground: three hot buns land there, so stand between the marks. Last it puffs up with steam and slams the ground, sending a steam wave both ways: jump over it. When its lid shuts and it stops for breath, stomp on it!' },
  chicago: { name: 'Ayna Fasulye', nameEn: 'The Mirror Bean', hp: 5, moves: ['hop', 'rain', 'sweep'], speed: 1.0, tier: 3, w: 30, h: 22, taunt: 'Millennium Park’taki dev ayna fasulye gölden esen rüzgârla uyanmış: önce gideceğin yere sıçrar, yolundan çekil. Ayna Fasulye parlayınca yerde ışık sütunları belirir: gökdelen camından yansıyan buz parçaları oraya düşer, parlayan yerden çekil. En sonda yere yuvarlanıp çarpar, iki yana yerden dalga yollar: üstünden atla. Parlaklığı sönüp soluklanınca tepesine bas!', tauntEn: 'The giant mirror bean in Millennium Park has woken in the wind off the lake: first it hops to where you are heading, so get out of its way. When the Mirror Bean flashes, columns of light appear on the ground: ice shards reflected off the skyscraper glass fall there, so step away from the glow. Last it rolls and slams the ground, sending a wave both ways: jump over it. When its shine fades and it stops for breath, stomp on its top!' },
  reykjavik: { name: 'Strokkur Gayzeri', nameEn: 'The Strokkur Geyser', hp: 5, moves: ['burrow', 'rain', 'sweep'], speed: 1.2, tier: 3, w: 26, h: 26, taunt: 'Haukadalur’un Strokkur gayzeri meydanın altından uyanmış: önce yerden kabarır, sahte bir kabarma da yapar; çıktığı yerden iki yana kaynar su savurur. Sonra yerde parlayan sütunlar belirir: kaynar su damlaları oraya düşer, parlayan yerden çekil. En sonda yere çöker, iki yana yerden buhar dalgası yollar: üstünden atla. Basıncı boşalıp soluklanınca tepesine bas!', tauntEn: 'The Strokkur geyser of Haukadalur has woken under the square: first it swells up out of the ground, faking one mound and bursting from another, and flings boiling water both ways where it comes out. Then columns glow on the ground: drops of boiling water fall there, so step away from the glow. Last it sinks and sends a wave of steam along the ground both ways: jump over it. When its pressure is spent and it stops for breath, stomp on its top!' },
  neworleans: { name: 'Pirinç Suzafon', nameEn: 'The Brass Sousaphone', hp: 5, moves: ['hop', 'rain', 'sweep'], speed: 0.95, tier: 3, w: 30, h: 22, taunt: 'Bourbon Sokağı’nın dev pirinç suzafonu caz gecesinde uyanmış: önce gideceğin yere sıçrar, yolundan çekil. Suzafon borusunu doldurunca yerde halkalar belirir: borudan düşen notalar oraya yağar, halkaların arasına çekil. En sonda ayağını yere vurur, iki yana yerden dalga gider: üstünden atla. Nefesi tükenip soluklanınca tepesine bas!', tauntEn: 'The giant brass sousaphone of Bourbon Street has woken on a jazz night: first it hops to where you are heading, so get out of its way. When it fills its bell, rings appear on the ground: notes fall from the horn there, so step between the rings. Last it stomps, sending a wave along the floor both ways: jump over it. When it runs out of breath, stomp on its top!' },
  singapur: { name: 'Merlion', nameEn: 'The Merlion', hp: 5, moves: ['burrow', 'rain', 'sweep'], speed: 0.9, tier: 3, w: 30, h: 28, taunt: 'Marina Körfezi’nin kıyısındaki aslan başlı, balık kuyruklu Merlion taşından inmiş, ağzından su fışkırıyor: önce suya dalar; bir yer kabarır ama asıl çıkışı ikinci işarettir, oradan uzak dur. Sonra ağzından gökyüzüne su fışkırtır, damlalar düşer: yerde parlayan yerden çekil. En sonda balık kuyruğunu yere çarpar, iki yana dalga yollar: üstünden atla. Ağzındaki su kesilip soluklanınca sırtına bas!', tauntEn: 'The Merlion on the Marina Bay shore, lion head and fish tail, has stepped down from its stone, water spouting from its mouth: first it dives into the water; one spot bulges, but the real exit is the second mark, so stay clear of it. Then it shoots water skyward and the drops fall: step away from the glowing marks. Last it slaps its fish tail on the ground and sends a wave both ways: jump over it. Stomp its back when the water in its mouth stops and it stops for breath!' },
  edinburgh: { name: 'Saat Bir Topu', nameEn: 'The One O’Clock Gun', hp: 5, moves: ['throw', 'volley', 'sweep'], speed: 0.95, tier: 3, w: 28, h: 24, taunt: 'Kale kayalığındaki Saat Bir Topu pazar dışında her gün ateşlenir; bugün kendi başına uyandı. Önce namlusundan tek mermi fırlatır: yere düşeceği yer belli, kenara çekil. Sonra üç kavisli gülle aynı anda yağar, yerdeki işaretlerin arasında dur. En sonda lafeti yere vurur, iki yana sarsıntı dalgası gider: üstünden atla. Barutu bitip dumanı tüttüğünde sırtına bas!', tauntEn: 'The One O’Clock Gun on the castle rock fires every day at one; today it woke on its own. First it lobs a single shell and the landing spot is marked: step aside. Then three arcing shells fall at once: stand between the marks on the ground. Last it slams its carriage down and a shockwave runs both ways: jump over it. When its powder is spent and it smokes, stomp its back!' },
  honolulu: { name: 'Dev Tiki', nameEn: 'The Giant Tiki', hp: 5, moves: ['hop', 'volley', 'sweep'], speed: 0.85, tier: 3, w: 30, h: 30, taunt: 'Waikiki’nin ardındaki ormanda tiki heykeli kıpırdadı: dev ahşap bir bekçi. Önce iki sıçrayışla üstüne gelir. Sonra gözlerinden üç Hindistan cevizi yükseğe fırlar, yerdeki işaretlerin arasında dur. En sonda kocaman ayağını yere vurur, iki yana dalga gider: üstünden atla. Yüzündeki boya solunca yorulur: sırtına bas!', tauntEn: 'In the forest behind Waikiki a tiki statue has stirred: a giant wooden guardian. First it lunges at you in two hops. Then three coconuts arc high from its eyes: stand between the marks on the ground. Last it stamps its huge foot and a wave runs both ways: jump over it. When the paint on its face fades it tires: stomp its back!' },
  kathmandu: { name: 'Yeti', nameEn: 'The Yeti', hp: 5, moves: ['charge', 'rain', 'sweep'], speed: 0.95, tier: 3, w: 28, h: 32, taunt: 'Himalayalar’dan inen Yeti, Katmandu’nun damlarına dek gelmiş: önce kafasını eğip üstüne koşar, kenara çekil. Sonra elini yukarı kaldırır, yerde parlayan yerlere gökten kar kütlesi düşer: işaretten çekil. En sonda iki yumruğunu yere indirir, iki yana kar dalgası gider: üstünden atla. Nefes nefese kalıp çömelince sırtına bas!', tauntEn: 'The Yeti has come down from the Himalayas to the rooftops of Kathmandu: first it lowers its head and charges, step aside. Then it raises a hand and snow masses fall on the glowing marks: step off the marks. Last it drives both fists down and a wave of snow runs both ways: jump over it. When it crouches, out of breath, stomp its back!' },
  petra: { name: 'Kum Akrebi', nameEn: 'The Sand Scorpion', hp: 5, moves: ['burrow', 'volley', 'charge'], speed: 0.9, tier: 3, w: 30, h: 20, taunt: 'Petra’nın kızıl kayalarında yaşayan dev Kum Akrebi Hazine’nin önündeki kumdan çıkıyor: önce kuma dalar; bir yer kabarır ama asıl çıkışı ikinci işarettir, oradan uzak dur. Sonra kuyruğundan üç kum topu kavisle fırlar, yerdeki işaretlerin arasında dur. En sonda kıskaçlarını açıp üstüne koşar: kenara çekil. Kuyruğu yere düşüp soluklandığında sırtına bas!', tauntEn: 'The giant Sand Scorpion of Petra’s red rocks rises from the sand in front of the Treasury: first it dives into the sand; one spot bulges but the real exit is the second mark, so stay clear of it. Then three sand balls arc from its tail: stand between the marks on the ground. Last it opens its claws and charges: step aside. When its tail drops and it pauses for breath, stomp its back!' },
  kopenhag: { name: 'Kurşun Asker', nameEn: 'The Tin Soldier', hp: 4, moves: ['hop', 'volley', 'summon'], fury: 'shield', speed: 0.9, tier: 3, w: 22, h: 34, taunt: 'Tivoli’nin raflarından inen Kurşun Asker tek bacağıyla nöbete çıkmış: önce iki sıçrayışla üstüne gelir, inişlerinden uzak dur. Sonra tüfeğinden üç oyuncak gülle kavisle fırlar, yerdeki işaretlerin arasında dur. En sonda oyuncak askerler uzak uçtan sıra hâlinde yürür: üstlerinden atla. Yarı canda öfkelenir: kılıcıyla kalkan açınca uzak uçta yanan plakaya bas: kalkan kırılır, yanına düşer, üstüne bas. Soluklanınca sırtına bas!', tauntEn: 'The Tin Soldier has stepped down from the shelves of Tivoli to stand guard on his one leg: first he comes at you in two hops, so stay clear of where he lands. Then three toy cannonballs arc from his rifle: stand between the marks on the ground. Last toy soldiers march across from the far end in a line: jump over them. At half health he rages: when his sword raises a shield, step on the plate that lights at the far end: the shield breaks and he drops beside it, so stomp him. When he catches his breath, stomp on his back!' },
  dubrovnik: { name: 'Çeşme Maskaronu', nameEn: 'The Fountain Mascaron', hp: 3, moves: ['throw', 'rain', 'quake'], fury: 'summon', speed: 0.9, tier: 3, w: 28, h: 30, taunt: 'Onofrio Çeşmesi’nin taş yüzlerinden biri Stradun’a inmiş, ağzından su fışkırıyor: önce iki su topunu kavisle fırlatır, düşecekleri yer yerde belli: yüksek olanın altından koş, alçak olanın üstünden atla. Sonra yerde parlayan sütunlara çeşme suyu yağar: işaretten çekil. En sonda yer çatlar ve sur taşları dikenlenir: sahanlığa çık ya da boşlukta dur. Yarı canda öfkelenir ve küçük taş yüzler sıra hâlinde yuvarlanır: üstlerinden atla. Suyu bitip soluklanınca tepesine bas!', tauntEn: 'One of the stone faces of the Onofrio Fountain has come down to the Stradun, water gushing from its mouth: first it lobs two water balls in arcs and the landing spots are marked on the ground: run under the high one, jump over the low one. Then fountain water falls on the glowing columns on the ground: step off the marks. Last the ground cracks and the wall stones turn to spikes: climb the ledge or stand in the gaps. At half health it rages and small stone faces roll across in a line: jump over them. When its water runs out and it pants, stomp on its top!' },
  sevilla: { name: 'Dev Mantar', nameEn: 'The Giant Mushroom', hp: 4, moves: ['burrow', 'volley', 'summon'], fury: 'quake', speed: 0.9, tier: 3, w: 30, h: 30, taunt: 'Metropol Parasol’ün ahşap mantar çatısından süzülen Dev Mantar meydanın toprağına gömülmüş: önce bir yer kabarır ama asıl çıkışı ikinci işarettir, oradan uzak dur. Sonra şapkasını silkeler, üç spor topu yüksek bir kavisle fırlar: yerdeki halkaların arasında dur. En sonda yavru mantarlar uzak uçtan sıra hâlinde yürür: üstlerinden atla. Yarı canda öfkelenir, yer çatlar ve dikenlenir: sahanlığa çık ya da boşlukta dur. Soluklanınca şapkası düşer: tepesine bas!', tauntEn: 'The Giant Mushroom has drifted down from the wooden canopy of the Metropol Parasol and buried itself in the square: first a spot swells but its real exit is the second mark, so stay away from it. Then it shakes its cap and three spore balls arc high into the air: stand between the rings on the ground. Last baby mushrooms march across from the far end in a line: jump over them. At half health it rages, the ground cracks and turns to spikes: climb the ledge or stand in the gaps. When it pants its cap droops: stomp on its top!' },
  krakov: { name: 'Wawel Ejderi', nameEn: 'The Wawel Dragon', hp: 5, moves: ['charge', 'sweep', 'shield'], fury: 'teleport', speed: 0.95, tier: 3, w: 30, h: 26, taunt: 'Wawel Tepesi’nin altındaki Ejder İni’nden Smok Wawelski çıkmış, kükremesi kuleleri titretiyor: önce kafasını eğip üstüne koşar, kenara çekil. Sonra kuyruğunu yere çarpar, iki yana dalga gider: üstünden atla. En sonda pullarından bir kalkan kurup havalanır: uzak uçta yanan plakaya bas; kalkan kırılınca plakanın yanına çöker, yağmur sütunlarından çekil. Yarı canda öfkelenir, inine dalıp başka yerden çıkar: halkadan çekil, dalgayı atla. Soluğu tükenince sırtına bas!', tauntEn: 'Smok Wawelski has crept out of the Dragon’s Den beneath Wawel Hill, and its roar rattles the towers: first it lowers its head and charges, so step aside. Then it slams its tail down and a wave runs out to both sides: jump over it. Last it raises a shield of scales and hovers: step on the plate that lights at the far end; once the shield breaks the dragon slumps beside it, so leave the rain columns. At half health it rages, dives into its den and rises somewhere else: leave the ring, then hop the wave. When its breath is spent, stomp on its back!' },
  quebec: { name: 'Karnaval Kardan Adamı', nameEn: 'The Carnival Snowman', hp: 4, moves: ['hop', 'rain', 'charge'], fury: 'summon', speed: 1.0, tier: 3, w: 28, h: 32, taunt: 'Kış karnavalının dev kardan adamı Dufferin Terası’nda canlanmış, kırmızı kuşağı rüzgârda uçuşuyor: önce gideceğin yere sıçrar, inişlerinden uzak dur. Sonra kolunu kaldırınca yerde parlayan yerlere Frontenac’ın çatısından kar kütleleri düşer: işaretten çekil. En sonda kendini yuvarlayıp üstüne koşar, kenara çekil. Yarı canda öfkelenir: mini kardan adamlar sıra hâlinde yürür, üstlerinden atla. Karı dağılıp soluklanınca tepesine bas!', tauntEn: 'The giant snowman of the winter carnival has come alive on Dufferin Terrace, his red sash flying in the wind: first he hops to where you are heading, so stay clear of his landings. Then he raises an arm and snow masses fall from the Frontenac roof onto the glowing marks: step off the marks. Last he rolls himself up and charges, so step aside. When his snow falls apart and he stops to catch his breath, stomp on his head! At half health he rages and mini snowmen march across in a line: jump over them.' },
  cartagena: { name: 'Kale İguanası', nameEn: 'The Fortress Iguana', hp: 5, moves: ['charge', 'throw', 'quake'], fury: 'shield', speed: 0.95, tier: 3, w: 30, h: 20, taunt: 'San Felipe Kalesi’nin tünellerinde güneşlenen dev iguana surdan inmiş: önce kafasını eğip üstüne koşar, kenara çekil. Sonra ağzından tek bir mango çekirdeği fırlatır, yere düşeceği yer belli. En sonda kuyruğunu yere vurur, sur taşları çatlar ve dikenlenir: sahanlığa çık ya da boşlukta dur. Yarı canda öfkelenir, taş kalkanını kaldırır: uzak uçta yanan plakaya bas, kalkan kırılınca yanına düşer, üstüne bas!', tauntEn: 'The giant iguana that suns itself in the tunnels of San Felipe Castle has come down from the wall: first it lowers its head and charges, so step aside. Then it spits a single mango pit, and the landing spot is marked. Last it slams its tail, the wall stones crack and turn to spikes: climb the ledge or stand in the gaps. At half health it rages and raises a stone shield: step on the plate that lights at the far end, then stomp it when it drops beside it!' },
  valparaiso: { name: 'Liman Pelikanı', nameEn: 'The Harbour Pelican', hp: 4, moves: ['dive', 'volley', 'teleport'], fury: 'quake', speed: 1.0, tier: 3, w: 30, h: 26, taunt: 'Valparaíso limanının vinç direğine tünemiş Liman Pelikanı konteynerlerin arasından süzülüyor: gölgesi düşünce kenara çekil, gagası yere saplanır. Sonra gagasından üç balık kavisle fırlar: yerdeki işaretlerin arasında dur. Sonra gövdesi parıldar ve kaybolur: ışınlanacağı halkadan çekil, dalgayı atla. Yarı canda öfkelenir: yer çatlayınca sahanlığa çık ya da iskele tahtalarının arasındaki boşlukta dur. Gagası yere saplanıp soluklanınca sırtına bas!', tauntEn: 'The Harbour Pelican perched on a crane mast of Valparaíso port glides between the containers: step aside when its shadow falls, its beak sticks in the ground. Then three fish arc from its beak: stand between the marks on the ground. Then its body glimmers and vanishes: leave the ring it will land on, then hop the wave. At half health it rages: when the ground cracks, climb the ledge or stand in the gaps between the wharf planks. When its beak is stuck and it catches its breath, stomp its back!' },
  hanoi: { name: 'Dev Kaplumbağa Kuklası', nameEn: 'The Giant Turtle Puppet', hp: 3, moves: ['dive', 'volley', 'shield'], fury: 'summon', speed: 0.9, tier: 3, w: 30, h: 22, taunt: 'Su Kuklası Tiyatrosu’nun dev kaplumbağa kuklası sudan çıkmış, yaldızlı kabuğu güneşte parlıyor: önce havaya fırlayıp üstüne dalar, gölgesi yere düşer, çekil. Sonra kabuğundan üç lotus tomurcuğu yüksek kavisle fırlar, yerdeki işaretlerin arasında dur. Kabuğunu kapatıp kalkan kurunca uzak uçta yanan plakaya bas; kalkan kırılınca yanına düşer, üstüne bas! Yarı canda öfkelenir: yavru kaplumbağalar sıra hâlinde yürür, üstlerinden atla.', tauntEn: 'The giant turtle puppet of the Water Puppet Theatre has risen from the water, its gilded shell shining in the sun: first it leaps and dives onto you, its shadow lands first, so step away. Then three lotus buds arc high from its shell: stand between the marks on the ground. When it shuts its shell and raises a shield, step on the plate that lights at the far end; stomp it once it drops beside it! At half health it rages: baby turtles march across in a line, jump over them.' },
  isfahan: { name: 'Çini Simurg', nameEn: 'The Tile Simurgh', hp: 5, moves: ['dive', 'rain', 'teleport'], fury: 'shield', speed: 0.95, tier: 3, w: 28, h: 26, taunt: 'Nakş-ı Cihan’ın kubbe çinilerinden doğan efsanevi kuş Simurg meydana inmiş: önce yerde gölgesi büyür, kenara çekil, gagası yere saplanır. Sonra kubbeden çini parçaları yağar, parlayan yerlerden çekil. Çini ışığında kaybolup başka yerde belirir: işaretli halkadan çekil, dalgayı atla. Yarı canda öfkelenir: kubbe kalkanını açınca uzak uçta yanan plakaya bas; kalkan kırılınca yanına düşer, üstüne bas!', tauntEn: 'The legendary Simurgh, born from the dome tiles of Naqsh-e Jahan, has landed in the square: first its shadow grows on the ground, step aside as its beak strikes. Then tile shards rain from the dome, step off the glowing marks. It vanishes in tile light and reappears elsewhere: leave the marked ring, then hop the wave. At half health it rages: when its dome shield rises, step on the plate that lights at the far end; stomp it once it drops beside it!' },
  dubai: { name: 'Çöl Şahini', nameEn: 'The Desert Falcon', hp: 4, moves: ['dive', 'throw', 'sweep'], fury: 'teleport', speed: 0.85, tier: 3, w: 28, h: 26, taunt: 'Dubai’nin çöl şahini Burj Khalifa’nın eteğindeki çeşme meydanına konmuş: önce yerde parlayan gölgenin üstüne atılır, gölgeden çekil; sonra tüy fırlatır, alçak olanın üstünden atla, yüksek olanın altından koş. Kanat çırpınca iki yana yerden kum dalgası gider: üstünden atla. Yarı canda öfkelenir, kum burgacına dalıp başka yerden çıkar: halkadan çekil, dalgayı atla. Soluk soluğa çömelince sırtına bas!', tauntEn: 'The desert falcon of Dubai has landed on the fountain plaza at the foot of the Burj Khalifa: first it swoops onto the glowing shadow, step away from it; then it hurls feathers, jump the low ones and run under the high ones. When it beats its wings a wave of sand runs both ways: jump over it. At half health it rages, dives into a sand whirl and pops out elsewhere: leave the ring, then hop the wave. When it crouches, out of breath, stomp its back!' },
  floransa: { name: 'Yarım Kalmış Dev', nameEn: 'The Unfinished Giant', hp: 4, moves: ['crush', 'swipe'], fury: 'teleport', speed: 0.9, tier: 3, w: 28, h: 32, taunt: 'Carrara ocağından gelen mermer bir dev, atölyenin köşesinde yarım yontulmuş kalmıştı; Duomo’nun çanı çalınca uyandı: önce yükselip kendi yerine çöker, iki yana çatlak şeritleri açılır: yanındaki ve şeritler arasındaki boşlukta dur ya da atla. Sonra uzun kolunu iki yana sırayla savurur: kırmızı bölgeden çekil ya da üstünden atla. Son savuruşu iki yana birden gelir: üstünden atla. Yarı canda öfkelenir, ışıkta parıldayıp kaybolur ve başka yerden çıkar: işaretli halkadan çekil, dalgayı atla. Soluklanınca sırtına bas!', tauntEn: 'A marble giant from the Carrara quarry, left unfinished in a corner of the workshop, has woken as the Duomo bell tolled: first it rises and slams its own spot, and cracks open in stripes on both sides: stand in the gap beside it or between the stripes, or jump. Then it swings its long arm to both sides in turn: step out of the red zone or jump over it. Its last swing hits both sides at once: jump over it. At half health it rages, glints in the light and vanishes, then reappears elsewhere: leave the marked ring and hop the wave. When it pauses for breath, stomp its back!' },
  salzburg: { name: 'Org Boğası', nameEn: 'The Organ Bull', hp: 4, moves: ['swipe', 'lunge'], fury: 'quake', speed: 0.95, tier: 3, w: 30, h: 24, taunt: 'Kale burcundaki org boğası uyanmış, sırtındaki pirinç borular gümbürdüyor: önce boynuzunu iki yana savurur, kırmızı bölgeden çekil ya da üstünden atla. Son savuruşu iki yana birden gelir: üstünden atla. Sonra yere çömelip halkaya atılır, halkadan çekil; atlayışının altından da geçebilirsin. Yorulunca üstüne bas! Yarı canda öfkelenir: yer çatlar, boşlukta dur ya da sahanlığa çık.', tauntEn: 'The barrel-organ bull of the fortress bastion has woken, the brass pipes on its back rumbling: first it swings its horns to both sides, so leave the red zone or hop over it. Its last swing hits both sides at once: jump over it. Then it crouches and pounces on a ring: leave the ring, or run under its low arc. Stomp it once it tires! At half health it rages: the ground cracks, so stand in the gaps or climb the ledge.' },
  bergen: { name: 'Fiyort Krakeni', nameEn: 'The Fjord Kraken', hp: 4, moves: ['pull', 'swipe', 'dive'], fury: 'crush', speed: 0.9, tier: 3, w: 32, h: 26, taunt: 'Bergen limanının dibinden Fiyort Krakeni yükselmiş, kollarının ucunda Bryggen’in ıslak tahtaları gıcırdıyor: önce derin bir nefes çeker, rüzgâr çizgileri ona akar; koşarak uzaklaş ya da yüksek tahtaya çık, dash’le de kurtulursun. Çekişin sonunda iki yanını ısırır: kırmızı bölgeden çekil ya da atla. Sonra bir kolunu geriye gerip tahtaları süpürür, kırmızı bölgeden çekil ya da üstünden atla; arkasından öbür yana da savurur. Son savuruşu iki yana birden gelir: üstünden atla. Sonra suya dalıp üstüne çıkar, gölgesi yere düşer, kenara çekil. Yarı canda öfkelenir: iskeleye kendini çarpar, çatlaklar iki yana açılır; çatlakların arasında dur ya da zıpla. Kolları sarkıp soluklanınca üstüne bas!', tauntEn: 'The Fjord Kraken has risen from the bottom of Bergen harbour, and the wet planks of Bryggen creak at the tips of its arms: first it draws a deep breath and wind streaks run toward it; run away, climb a high plank, or dash out of it. When the pull ends it bites both sides: leave the red zone or jump. Then it draws one arm back and sweeps the planks: step out of the red zone or jump it, and it swings the other way too. Its last swing hits both sides at once: jump over it. Then it dives and rises onto you, its shadow lands first, so step aside. At half health it rages and slams itself into the quay, and cracks open to both sides: stand in the gaps or jump. When its arms droop and it catches its breath, stomp it!' },
  porto: { name: 'Mahzen Fıçı Devi', nameEn: 'The Cellar Cask Giant', hp: 4, moves: ['lunge', 'crush', 'charge'], fury: 'summon', speed: 0.95, tier: 3, w: 30, h: 30, taunt: 'Gaia’daki şarap mahzeninin en yaşlı meşe fıçısı demir çemberleriyle canlanmış, rıhtıma yuvarlanıp gelmiş: önce çömelir, yerde bir halka belirir; halkadan çekil ya da atlayışının altından koş. Sonra yükselip kendi yerine çöker, iki yana çatlaklar açılır: çatlakların arasındaki boşlukta dur ya da zıpla. En sonda kafasını eğip üstüne yuvarlanır: kenara çekil. Yarı canda öfkelenir: mini fıçılar sıra hâlinde yuvarlanır, üstlerinden atla. Çemberleri gevşeyip soluklanınca tepesine bas!', tauntEn: 'The oldest oak cask of the Gaia wine cellars has come alive in its iron hoops and rolled down to the quay: first it crouches and a ring appears on the ground; leave the ring or run under its leap. Then it rears up and slams down, and cracks open to both sides: stand in the gaps between them or jump. Last it lowers its head and rolls at you: step aside. At half health it flares up and mini casks roll across in a line: jump over them. When its hoops loosen and it pants, stomp its top!' },
  montevideo: { name: 'Plata Balinası', nameEn: 'The Plata Whale', hp: 4, moves: ['swipe', 'pull'], fury: 'teleport', speed: 0.9, tier: 3, w: 34, h: 22, taunt: 'Río de la Plata’dan gelen dev bir balina Rambla’nın dalgakıranına çıkmış, gövdesi kıyıyı kaplıyor: önce kuyruğunu iki yana sırayla savurur, yerdeki kırmızı bölgeden çekil ya da üstünden atla. Son savuruşu iki yana birden gelir: üstünden atla. Sonra derin bir nefes çeker, her şeyi ağzına doğru sürükler: koşarak uzaklaş ya da dash at. Çekişin sonunda iki yanını ısırır: kırmızı bölgeden çekil ya da atla. Yarı canda öfkelenir, dalıp suyun altından başka yerden çıkar: halkadan çekil, dalgayı atla. Soluk soluğa kalınca sırtına bas!', tauntEn: 'A giant right whale from the Río de la Plata has hauled itself onto the Rambla breakwater, its body filling the shore: first it swings its tail to both sides in turn, so leave the red zone or jump over it. Its last swing hits both sides at once: jump over it. Then it draws a deep breath and drags everything toward its mouth: run away or dash through. When the pull ends it bites both sides: leave the red zone or jump. At half health it rages, dives and surfaces somewhere else: leave the ring, then hop the wave. When it is out of breath, stomp on its back!' },
  oaxaca: { name: 'Oyma Alebrije', nameEn: 'The Carved Alebrije', hp: 4, moves: ['lunge', 'swipe', 'dive'], fury: 'summon', speed: 0.95, tier: 3, w: 30, h: 26, taunt: 'San Martín Tilcajete’nin atölyesinden kopal ağacından oyulmuş dev bir alebrije inmiş, kanatları nokta nokta boyalı, kuyruğu bir ok gibi uzun: önce yere çömelir, yerde bir halka belirir; halkadan çekil ya da atlayışının altından koş. Sonra kuyruğunu iki yana sırayla savurur, kırmızı bölgeden çekil ya da üstünden atla. Son savuruşu iki yana birden gelir: üstünden atla. Sonra havalanıp üstüne dalar, gölgesi yere düşer: kenara çekil. Yorulunca üstüne bas! Yarı canda öfkelenir: küçük alebrijeler sıra hâlinde yürür, üstlerinden atla.', tauntEn: 'A giant alebrije carved from copal wood has stepped out of a San Martín Tilcajete workshop, its wings dotted with paint, its tail long as an arrow: first it crouches and a ring appears on the floor, so leave the ring or run under its low leap. Then it swings its tail to both sides: leave the red zone or hop over it. Its last swing hits both sides at once: jump over it. Then it takes off and dives, its shadow falling on the floor: step aside. Stomp it once it tires! At half health it rages and little alebrijes march across in a line: jump over them.' },
  vancouver: { name: 'Kereste Ayısı', nameEn: 'The Timber Bear', hp: 4, moves: ['crush', 'lunge', 'swipe'], fury: 'summon', speed: 0.95, tier: 3, w: 30, h: 28, taunt: 'Dağlardan inen dev boz ayı, nehirdeki kereste yığınının üstüne çıkmış: önce arka ayaklarının üstünde doğrulup yere çöker, iki yana çatlak şeritleri açılır: yanındaki ve şeritler arasındaki boşlukta dur ya da atla. Sonra çömelir, yerdeki halkaya atılır: halkadan çekil ya da atlayışının altından geç. Pençesini iki yana sırayla savurur: kırmızı bölgeden çekil ya da üstünden atla. Son savuruşu iki yana birden gelir: üstünden atla. Yarı canda öfkelenir: yavrular sıra hâlinde yürür, üstlerinden atla. Soluklanınca sırtına bas!', tauntEn: 'A huge grizzly from the mountains has climbed onto the log boom in the river: first it rears up and slams its own spot, and cracks open in stripes on both sides: stand in the gap beside it or between the stripes, or jump. Then it crouches and pounces on a ring: leave the ring, or run under its low arc. It swipes its paw to both sides in turn: step out of the red zone or jump over it. Its last swing hits both sides at once: jump over it. At half health it rages and cubs march across in a line: jump over them. When it pauses for breath, stomp its back!' },
  sanghay: { name: 'Bahçe Duvarı Ejderi', nameEn: 'The Garden Wall Dragon', hp: 4, moves: ['pull', 'swipe'], fury: 'lunge', speed: 0.9, tier: 3, w: 34, h: 24, taunt: 'Yu Bahçesi’nin ejderha duvarının kiremit pullu ejderi Bund’un neon ışığında canlanmış, gövdesi yeşil yeşil parlıyor: önce derin bir nefes çeker, rüzgâr çizgileri ona akar; koşarak uzaklaş, yüksek bir yere çık ya da dash’le kurtul. Çekişin sonunda iki yanını ısırır: kırmızı bölgeden çekil ya da atla. Sonra kuyruğunu iki yana sırayla savurur, yerdeki kırmızı bölgeden çekil ya da üstünden atla. Son savuruşu iki yana birden gelir: üstünden atla. Yarı canda öfkelenir: çömelip halkaya atılır, halkadan çekil; atlayışının altından da geçebilirsin. Pulları sönüp soluklanınca sırtına bas!', tauntEn: 'The tile-scaled dragon of the Yu Garden dragon wall has come alive in the neon light of the Bund, its grey roof tiles glowing green: first it draws a deep breath and wind streaks run toward it; run away, climb somewhere high, or dash out. When the pull ends it bites both sides: leave the red zone or jump. Then it swings its tail to both sides in turn: step out of the red zone or jump over it. Its last swing hits both sides at once: jump over it. At half health it rages: it crouches and pounces on a ring, so leave the ring, or run under its low arc. When its scales dim and it catches its breath, stomp its back!' },
  varanasi: { name: 'Uçurtma Hırsızı Makak', nameEn: 'The Kite-Thief Macaque', hp: 4, moves: ['lunge', 'swipe'], fury: 'summon', speed: 1.0, tier: 3, w: 26, h: 22, taunt: 'Gat basamaklarındaki makak sürüsünün gözü kara elebaşı uçurtma çalmaya gelmiş. Çömelince yerdeki halkadan çekil. Uzun kolunu iki yana savurur: kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. Yarı canda öfkelenir, yavru makaklar sıra hâlinde koşar: üstlerinden atla. Yorulunca tepesine bas!', tauntEn: 'The boldest macaque on the ghat steps has come to steal kites. When it crouches, leave the ring on the ground. It swings its long arm to each side: leave the red zone or jump; the last swing hits both sides. At half health it rages and young macaques run across in a line: jump over them. Stomp it once it tires!' },
  taipei: { name: 'Altın Sönümleyici', nameEn: 'The Golden Damper', hp: 4, moves: ['crush', 'pull'], fury: 'swipe', speed: 0.9, tier: 3, w: 30, h: 30, taunt: 'Taipei 101’in altın küresi halatlarından kurtulmuş, tayfunla sallanıyor. Yükselip çökünce iki yanında çatlaklar açılır: aralarındaki boşlukta dur. Derin nefes çekince ters yöne koş ya da dash at; sonunda iki yanını ısırır: kırmızı bölgeden çekil. Yarı canda öfkelenir, halatlarını sırayla iki yana savurur; sonuncusu iki yana birdendir: üstünden atla. Halatları gevşeyince tepesine bas!', tauntEn: 'The golden sphere of Taipei 101 has slipped its cables and sways with the typhoon. When it rises and slams down, cracks open on both sides: stand in the gaps between them. When it draws a deep breath, run the other way or dash; at the end it bites on both sides: leave the red zone. At half health it rages and whips its cables to each side in turn; the last whip hits both sides: jump over it. Stomp its top when the cables go slack!' },
  stokholm: { name: 'Kalyon Aslanı', nameEn: 'The Galleon Lion', hp: 4, moves: ['lunge', 'squeeze', 'swipe'], fury: 'pull', speed: 0.95, tier: 3, w: 30, h: 26, taunt: 'Kalyonun burnundaki yaldızlı aslan canlanmış. Çömelince halkadan çekil. İki uçtan sırayla ışık perdesi yürütür: alçağın üstünden atla, yükseğin altından geç. Pençesini savurunca kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. Yarı canda öfkelenir: seni içine çeker, ters yöne koş. Yorulunca üstüne bas!', tauntEn: 'The gilded lion from the galleon’s prow has come alive. When it crouches, leave the ring. It sends curtains of light from both ends in turn: jump the low one, pass under the high one. When it swings its paw, leave the red zone or jump; the last swing hits both sides. At half health it rages and pulls you in: run the other way. Stomp it once it tires!' },
  bruksel: { name: 'Çelik Atom', nameEn: 'The Steel Atom', hp: 4, moves: ['crush', 'decoy'], fury: 'quake', speed: 0.9, tier: 3, w: 28, h: 28, taunt: 'Dokuz parlak küre yerinden kopmuş. Yükselip çökünce iki yanında çatlaklar açılır: aralarındaki boşlukta dur. Sonra üç eşe ayrılır: işaretli yerlerden çekil, inince yalnız gölgesi olana bas; sahtesi dağılır. Yarı canda öfkelenir, zemini çatlatır: sahanlığa çık ya da boşlukta dur!', tauntEn: 'Nine shining spheres have broken loose. When it rises and slams down, cracks open on both sides: stand in the gaps. Then it splits into three: leave the marked spots, and once they land stomp only the one with a shadow; a fake just pops. At half health it rages and cracks the ground: climb the ledge or stand in the gaps!' },
  zurih: { name: 'Patlayan Kardan Adam', nameEn: 'The Bursting Snowman', hp: 4, moves: ['lunge', 'rain'], fury: 'decoy', speed: 0.95, tier: 3, w: 26, h: 30, taunt: 'Zürihlilerin baharı getirmek için yaktığı kardan adam Böögg kaçmış, içinde maytaplar çatırdıyor. Çömelince halkadan çekil. Kıvılcım yağdırınca parlayan sütunların arasında dur. Yarı canda öfkelenip üçe ayrılır: inince yalnız gölgesi olana bas, sahtesi dağılır. Fitili sönünce tepesine bas!', tauntEn: 'The Böögg, the snowman Zurich burns to bring in the spring, has escaped, firecrackers sputtering inside. When it crouches, leave the ring. When it rains sparks, stand between the glowing columns. At half health it rages and splits into three: once they land stomp only the one with a shadow, a fake just pops. Stomp its top when the fuse goes out!' },
  kito: { name: 'Taş Gargoyl İguanası', nameEn: 'The Stone Gargoyle Iguana', hp: 4, moves: ['swipe', 'squeeze'], fury: 'teleport', speed: 0.95, tier: 3, w: 30, h: 22, taunt: 'Bazilikanın saçağından inen taş iguana kuyruğunu sırayla iki yana savurur: kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. Sonra iki uçtan ışık perdesi yürür: alçağın üstünden atla, yükseğin altından geç. Yarı canda öfkelenip ışınlanır: halkadan çekil, dalgayı atla. Yorulunca üstüne bas!', tauntEn: 'The stone iguana climbs down from the basilica’s eaves and lashes its tail to each side in turn: leave the red zone or jump; the last lash hits both sides. Then curtains of light march in from both ends: jump the low one, pass under the high one. At half health it rages and teleports: leave the ring, then jump the wave. Stomp it once it tires!' },
  toronto: { name: 'Gece Rakunu', nameEn: 'The Night Raccoon', hp: 4, moves: ['lunge', 'decoy', 'throw'], fury: 'summon', speed: 0.9, tier: 3, w: 26, h: 22, taunt: 'Çöp kutularının maskeli ustası! Çömelince halkadan çekil. Üçe ayrılınca işaretli yerlerden çekil, inince yalnız gölgesi olana bas; sahtesi dağılır. Çöpü ikişer savurur: yükseğin altından koş, alçağı atla. Yarı canda öfkelenir, yavruları sıra hâlinde yürür: üstlerinden atla. Yorulunca üstüne bas!', tauntEn: 'The masked master of the garbage bins! When it crouches, leave the ring. When it splits into three, leave the marked spots, and once they land stomp only the one with a shadow; a fake just pops. It flings trash in pairs: run under the high one, jump the low one. At half health it rages and its kits march across in a line: jump over them. Stomp it once it tires!' },
  lapaz: { name: 'Aynalı Diablada Dansçısı', nameEn: 'The Mirrored Diablada', hp: 4, moves: ['crush', 'squeeze'], fury: 'lunge', speed: 0.95, tier: 3, w: 28, h: 28, taunt: 'Aynalı maskesiyle dans eden şeytan yükselip yere çöker: iki yanında açılan çatlakların arasında dur. Aynalarından iki ışık perdesi yürütür: alçağın üstünden atla, yükseğin altından geç. Yarı canda öfkelenip sıçrar: yerdeki halkadan çekil. Dansı bitip soluklanınca üstüne bas!', tauntEn: 'The dancing devil in the mirrored mask rises and slams down: stand between the cracks that open on both sides. Its mirrors send out two curtains of light: jump the low one, pass under the high one. At half health it rages and pounces: leave the ring on the ground. Stomp it when the dance ends and it catches its breath!' },
  osaka: { name: 'Dev Balon Balığı', nameEn: 'The Giant Pufferfish', hp: 4, moves: ['pull', 'crush', 'rain'], fury: 'squeeze', speed: 0.9, tier: 3, w: 28, h: 28, taunt: 'Lokanta tabelasından kopan balon balığı feneri derin nefes alıp seni içine çeker: ters yöne koş, çekiş bitince dibinden uzak dur. Şişip çökünce çatlakların arasında dur. Diken yağdırınca parlayan sütunların arasına geç. Yarı canda öfkelenir, iki uçtan ışık perdesi yürür: alçağı atla, yükseğin altından geç. Havası kaçınca üstüne bas!', tauntEn: 'The pufferfish lantern torn from a restaurant sign draws a deep breath and pulls you in: run the other way and keep off its sides when the pull ends. When it swells up and slams down, stand between the cracks. When it rains spines, step between the glowing columns. At half health it rages and curtains of light march in: jump the low one, pass under the high one. Stomp it when it deflates!' },
  ulanbator: { name: 'Bozkır Kurdu', nameEn: 'The Steppe Wolf', hp: 4, moves: ['lunge', 'summon', 'swipe'], fury: 'decoy', speed: 0.95, tier: 3, w: 30, h: 24, taunt: 'Çömelince halkadan çekil ya da atlayışının altından koş. Uluyunca yavruları uzak uçtan sıra hâlinde yürür: üstlerinden atla. Pençesini savurunca kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. Yarı canda öfkelenip üçe ayrılır: inince yalnız gölgesi olana bas. Dili sarkınca tepesine bas!', tauntEn: 'When it crouches, leave the ring or run under its leap. When it howls, its pups march across from the far end in a line: jump over them. When it swings its claws, leave the red zone or jump; the last swing hits both sides. At half health it rages and splits into three: once they land stomp only the one with a shadow. Stomp its head when its tongue hangs out!' },
  manila: { name: 'Fenerli Tarsiyer', nameEn: 'The Lantern Tarsier', hp: 4, moves: ['teleport', 'volley', 'decoy'], fury: 'sweep', speed: 0.9, tier: 3, w: 24, h: 24, taunt: 'Bohol Adası’ndan gelen iri gözlü tarsiyer ışığa karışıp ışınlanır: halkadan çekil, dalgayı atla. Üç fener birden savurur: halkaların arasında dur. Üçe ayrılınca işaretli yerlerden çekil, inince yalnız gölgesi olana bas; sahtesi dağılır. Yarı canda öfkelenir, yerden dalgalar yollar: her birini atla. Yorulunca üstüne bas!', tauntEn: 'The big-eyed tarsier from the island of Bohol melts into light and teleports: leave the ring, then jump the wave. It flings three lanterns at once: stand between the rings. When it splits into three, leave the marked spots, and once they land stomp only the one with a shadow; a fake just pops. At half health it rages and sends waves along the ground: jump each one. Stomp it once it tires!' },
  siemreap: { name: 'Yedi Başlı Naga', nameEn: 'The Seven-Headed Naga', hp: 4, moves: ['swipe', 'squeeze', 'dive'], fury: 'rain', speed: 0.95, tier: 3, w: 32, h: 28, taunt: 'Tapınak köprüsünü koruyan yedi başlı naga yolcuyu sınar, kuyruğunu iki yana savurur: kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. İki uçtan ışık perdesi yürütür: alçağın üstünden atla, yükseğin altından geç. İki kez dalar: gölgesinden çekil, dalgayı atla. Yarı canda öfkelenir, gökten taş yağar: sütunların arasında dur. Yorulunca üstüne bas!', tauntEn: 'The seven-headed naga who guards the temple causeway tests every traveller and lashes its tail to both sides: leave the red zone or jump; the last lash hits both sides. It sends curtains of light from both ends: jump the low one, pass under the high one. It dives twice: leave its shadow and jump the wave. At half health it rages and stones rain down: stand between the columns. Stomp it once it tires!' },
  pisa: { name: 'Eğik Çan', nameEn: 'The Leaning Bell', hp: 4, moves: ['crush', 'sweep'], fury: 'squeeze', speed: 0.9, tier: 3, w: 30, h: 30, taunt: 'Kuleden kopan çan bir türlü dik duramıyor. Yükselip çökünce iki yanında açılan çatlakların arasında dur. Çınlayınca yerden ses dalgaları yayılır: her birini atla. Yarı canda öfkelenir, iki uçtan ışık perdesi yürür: alçağın üstünden atla, yükseğin altından geç. Tokmağı durunca tepesine bas!', tauntEn: 'The bell that broke loose from the tower can never stand straight. When it rises and slams down, stand between the cracks on both sides. When it rings, sound waves roll along the ground: jump each one. At half health it rages and curtains of light march in from both ends: jump the low one, pass under the high one. Stomp its top when the clapper stops!' },
  nurnberg: { name: 'Dev Fındıkkıran', nameEn: 'The Giant Nutcracker', hp: 4, moves: ['summon', 'swipe'], fury: 'crush', speed: 0.95, tier: 3, w: 26, h: 32, taunt: 'Oyuncak müzesinin fındıkkıranı kurulmuş, durduramıyorlar. Cevizleri uzak uçtan sıra hâlinde yürür: üstlerinden atla. Kılıcını savurunca kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. Yarı canda öfkelenip yere çöker: çatlakların arasında dur. Zembereği boşalınca şapkasına bas!', tauntEn: 'The toy museum’s nutcracker has been wound up and nobody can stop it. Its walnuts march across from the far end in a line: jump over them. When it swings its sabre, leave the red zone or jump; the last swing hits both sides. At half health it rages and slams down: stand between the cracks. Stomp its hat when the spring runs down!' },
  cenevre: { name: 'Çiçekli Saat', nameEn: 'The Flower Clock', hp: 4, moves: ['swipe', 'teleport'], fury: 'rain', speed: 0.95, tier: 3, w: 30, h: 28, taunt: 'Göl kıyısındaki çiçekli saat yatağından kalkmış, geç kalana kızıyor. Akrebini iki yana savurur: kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. Işınlanacağı halkadan çekil, sonra dalgayı atla. Yarı canda öfkelenip çiçek yağdırır: parlayan sütunların arasında dur. Kolları düşünce üstüne bas!', tauntEn: 'The flower clock on the lakefront has climbed out of its bed, cross with anyone who is late. It swings its hour hand to both sides: leave the red zone or jump; the last swing hits both sides. Leave the ring it will land on, then jump the wave. At half health it rages and rains blossoms: stand between the glowing columns. Stomp it when its hands droop!' },
  houston: { name: 'Boş Uzay Giysisi', nameEn: 'The Empty Spacesuit', hp: 4, moves: ['pull', 'crush'], fury: 'rain', speed: 0.9, tier: 3, w: 28, h: 32, taunt: 'İçi boş giysi yerçekimini kendi ayarlıyor. Nefes çekince ters yöne koş, çekiş bitince dibinden uzak dur. Havalanıp çökünce çatlakların arasında dur. Yarı canda öfkelenir, göktaşı yağdırır: parlayan sütunların arasına geç. Havası bitince başlığına bas!', tauntEn: 'With nobody inside, the suit sets its own gravity. When it draws you in, run the other way and keep off its sides when the pull ends. When it floats up and slams down, stand between the cracks. At half health it rages and rains meteors: step between the glowing columns. Stomp its helmet when the air runs out!' },
  uyuni: { name: 'Paslı Lokomotif', nameEn: 'The Rusty Locomotive', hp: 3, moves: ['charge', 'sweep'], fury: 'quake', speed: 0.95, tier: 3, w: 34, h: 26, taunt: 'Tren mezarlığının lokomotifi yüz yıl sonra yeniden buhar tutmuş. Üstüne gelince atla, duvardan dönünce bir daha atla. Buharı yerden dalga dalga yayılır: her birini atla. Yarı canda öfkelenir, tuz kabuğunu çatlatır: sahanlığa çık ya da boşlukta dur. Kazanı soğuyunca üstüne bas!', tauntEn: 'The locomotive of the train cemetery has raised steam again after a hundred years. Jump over it when it charges, and again when it comes back off the wall. Its steam rolls along the ground in waves: jump each one. At half health it rages and cracks the salt crust: climb the ledge or stand in the gaps. Stomp it when the boiler cools!' },
  nazca: { name: 'Çizgi Sinek Kuşu', nameEn: 'The Line Hummingbird', hp: 4, moves: ['lunge', 'decoy'], fury: 'squeeze', speed: 1.0, tier: 3, w: 28, h: 24, taunt: 'Ovadaki dev çizim yerden kalkıp kanat çırpıyor. Halka belirince çekil ya da atlayışının altından koş. Üçe ayrılınca işaretli yerlerden çekil, inince yalnız gölgesi olana bas; sahtesi dağılır. Yarı canda öfkelenir, iki uçtan ışık perdesi yürür: alçağı atla, yükseğin altından geç. Kanadı durunca üstüne bas!', tauntEn: 'The giant drawing on the plain has lifted off the ground and is beating its wings. When the ring appears, leave it or run under the leap. When it splits into three, leave the marked spots, and once they land stomp only the one with a shadow; a fake just pops. At half health it rages and curtains of light march in: jump the low one, pass under the high one. Stomp it when its wings go still!' },
  baku: { name: 'Çamur Volkanı', nameEn: 'The Mud Volcano', hp: 4, moves: ['rain', 'quake'], fury: 'crush', speed: 0.9, tier: 3, w: 32, h: 26, taunt: 'Kobustan’ın çamur volkanı kabarmış, şehre yürümüş. Tepeden çamur yağdırınca parlayan sütunların arasında dur. Yer çatlayınca sahanlığa çık ya da boşlukta dur. Yarı canda öfkelenip olduğu yere çöker: iki yanındaki çatlakların arasında bekle. Fokurdaması durunca ağzına bas!', tauntEn: 'Gobustan’s mud volcano has swelled up and walked into town. When it rains mud, stand between the glowing columns. When the ground cracks, climb the ledge or stand in the gaps. At half health it rages and slams down: wait between the cracks on both sides. Stomp its mouth when the bubbling stops!' },
  sian: { name: 'Pişmiş Toprak Nöbetçi', nameEn: 'The Terracotta Sentinel', hp: 4, moves: ['swipe', 'shield'], fury: 'summon', speed: 0.95, tier: 3, w: 26, h: 32, taunt: 'Yer altı ordusunun nöbetçisi uyanmış. Kalkanını açınca uzak uçta yanan plakaya bas; kırılınca yanına düşer, üstüne bas! Mızrağını savurunca kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. Yarı canda öfkelenir, küçük askerleri sıra hâlinde yürür: üstlerinden atla.', tauntEn: 'The sentinel of the underground army has woken. When its shield rises, step on the plate that lights at the far end; stomp it when it drops beside it! When it swings its spear, leave the red zone or jump; the last swing hits both sides. At half health it rages and its little soldiers march across in a line: jump over them.' },
  kanazawa: { name: 'Altın Varaklı Zırh', nameEn: 'The Gold-Leaf Armour', hp: 4, moves: ['teleport', 'decoy'], fury: 'swipe', speed: 0.95, tier: 3, w: 26, h: 30, taunt: 'Altın varakla kaplı boş zırh, gizli kapılardan girip çıkıyor. Işınlanacağı halkadan çekil, dalgayı atla. Üçe ayrılınca işaretli yerlerden çekil, inince yalnız gölgesi olana bas; sahtesi dağılır. Yarı canda öfkelenir, kılıcını savurur: kırmızı bölgeden çekil ya da atla; son savuruş iki yana birdendir. Varağı dökülünce miğferine bas!', tauntEn: 'The empty armour covered in gold leaf slips in and out of hidden doors. Leave the ring it will land on, then jump the wave. When it splits into three, leave the marked spots, and once they land stomp only the one with a shadow; a fake just pops. At half health it rages and swings its sword: leave the red zone or jump; the last swing hits both sides. Stomp its helmet when the leaf flakes off!' },
  dunhuang: { name: 'Geyik Serabı', nameEn: 'The Mirage Deer', hp: 4, moves: ['squeeze', 'lunge'], fury: 'decoy', speed: 0.95, tier: 3, w: 30, h: 30, taunt: 'Bir çöl serabı, mağara duvarındaki dokuz renkli geyiğin kılığına girmiş. İki uçtan ışık perdesi yürütür: alçağın üstünden atla, yükseğin altından geç. Çömelince halkadan çekil ya da atlayışının altından koş. Yarı canda öfkelenip üçe ayrılır: inince yalnız gölgesi olana bas, sahtesi dağılır. Renkleri solunca sırtına bas!', tauntEn: 'A desert mirage has taken the shape of the nine-coloured deer on the cave wall. It sends curtains of light from both ends: jump the low one, pass under the high one. When it crouches, leave the ring or run under its leap. At half health it rages and splits into three: once they land stomp only the one with a shadow, a fake just pops. Stomp its back when its colours fade!' },
  napoli: { name: 'Mozaik Köpek', nameEn: 'The Mosaic Dog', hp: 4, moves: ['snare', 'crush'], fury: 'rally', speed: 0.95, tier: 3, w: 32, h: 26, taunt: 'Eşikteki mozaik bekçi köpeği taşlarından kalkmış. İki kapan kurup üstüne sıçrar: kapanın yanında dur, halka sabitlenince kaç, kapan onu yakalar. Havaya kalkıp çökünce gölgesinden çekil, dalgayı atla. Yarı canda öfkelenir, top yollar: üstünden atla ya da dash ile geri sektir. Yorulunca üstüne bas!', tauntEn: 'The guard dog on the doorstep has climbed out of its mosaic. It sets two traps and pounces: stand beside one, run when the ring locks, and the trap catches it. When it leaps up and crashes down, leave its shadow and hop the wave. At half health it rages and sends balls: jump over them or dash to knock them back. Stomp it when it tires!' },
  dublin: { name: 'Kelt Arpı', nameEn: 'The Celtic Harp', hp: 4, moves: ['skip', 'snare'], fury: 'shadow', speed: 0.95, tier: 3, w: 26, h: 34, taunt: 'Eski arp kendi tellerini çalıyor. Telini yere serip çevirir: tel inerken ritimle zıpla. İki kapan kurup sıçrar: kapanın yanında dur, halka sabitlenince kaç. Yarı canda öfkelenir, gölgen bir saniye arkandan gelir: durma, dönerken üstünden atla. Telleri susunca üstüne bas!', tauntEn: 'The old harp is playing its own strings. It whips one along the floor: jump on the beat as it comes down. It sets two traps and pounces: stand beside one and run when the ring locks. At half health it rages and your shadow follows a second behind: never stop, and jump over it when you turn. Stomp it when the strings go quiet!' },
  valensiya: { name: 'Falla Kuklası', nameEn: 'The Falla Puppet', hp: 4, moves: ['decoy', 'throw'], fury: 'quake', speed: 1, tier: 3, w: 28, h: 34, taunt: 'Şenlikte yakılmayı bekleyen dev kukla hiç yanmak istemiyor. Üçe ayrılınca işaretli yerlerden çekil, inince yalnız gölgesi olana bas. Fişek atınca yay çizen fişeğin altından çekil. Yarı canda öfkelenir, yer çatlar: aradaki boşlukta dur ya da sahanlığa çık. Yorulunca üstüne bas!', tauntEn: 'The giant festival puppet has no wish to be burned. When it splits in three, leave the marked spots, and once they land stomp only the one with a shadow. When it lobs fireworks, step out from under their arc. At half health it rages and the ground cracks: stand in the gaps or climb a ledge. Stomp it when it tires!' },
  losangeles: { name: 'Katran Mamutu', nameEn: 'The Tar Mammoth', hp: 4, moves: ['rally', 'quake'], fury: 'snare', speed: 0.95, tier: 3, w: 36, h: 32, taunt: 'Katran çukurundan çıkan mamut hortumuyla top yollar: üstünden atla ya da dash ile geri sektir. Tepinince yer çatlar: aradaki boşlukta dur ya da sahanlığa çık. Yarı canda öfkelenir, iki katran kapanı kurup üstüne sıçrar: kapanın yanında dur, halka sabitlenince kaç. Yorulunca üstüne bas!', tauntEn: 'Out of the tar pits comes a mammoth that serves balls with its trunk: jump over them or dash to knock them back. When it stomps, the ground cracks: stand in the gaps or climb a ledge. At half health it rages, sets two tar traps and pounces: stand beside one and run when the ring locks. Stomp it when it tires!' },
  panama: { name: 'Havuz Katırı', nameEn: 'The Lock Mule', hp: 4, moves: ['pull', 'charge'], fury: 'skip', speed: 0.95, tier: 3, w: 36, h: 28, taunt: 'Gemileri havuzun ortasında halatla tutan küçük lokomotif seni de çekiyor. Çekince ters yöne koş, dash at. Farları yanınca hücum eder: üstünden atla ya da sahanlığa çık. Yarı canda öfkelenir, çelik halatını yerde çevirir: halat inerken ritimle zıpla. Motoru soğurken üstüne bas!', tauntEn: 'The little engine that holds ships steady in the locks wants to reel you in too. When it pulls, run the other way and dash. When its lamps flare it charges: jump over it or climb a ledge. At half health it rages and swings its steel cable along the floor: jump on the beat as it comes down. Stomp it while the engine cools!' },
  montreal: { name: 'Buz Kaleci', nameEn: 'The Ice Goalie', hp: 4, moves: ['rally', 'decoy'], fury: 'shadow', speed: 0.95, tier: 3, w: 30, h: 34, taunt: 'Donmuş gölün kalecisi pakı sana yollar: üstünden atla ya da dash ile geri sektir. Üçe ayrılınca işaretli yerlerden çekil, inince yalnız gölgesi olana bas. Yarı canda öfkelenir, gölgen bir saniye arkandan gelir: durma, dönerken üstünden atla. Yorulunca üstüne bas!', tauntEn: 'The goalie of the frozen pond shoots the puck at you: jump over it or dash to knock it back. When it splits in three, leave the marked spots, and once they land stomp only the one with a shadow. At half health it rages and your shadow follows a second behind: never stop, and jump over it when you turn. Stomp it when it tires!' },
  chongqing: { name: 'Fokurdayan Kazan', nameEn: 'The Bubbling Cauldron', hp: 4, moves: ['volley', 'squeeze'], fury: 'rain', speed: 0.95, tier: 3, w: 32, h: 28, taunt: 'Acı çorba kazanı fokurdayıp yerinden kalkmış. Üç yöne lokma saçar: aralarındaki boşlukta dur. İki uçtan buhar perdesi yürütür: alçağın üstünden atla, yükseğin altından geç. Yarı canda öfkelenir, yukarıdan biber yağar: yerdeki işaretlerden çekil. Altı sönünce üstüne bas!', tauntEn: 'The spicy hotpot has boiled itself right off the stove. It scatters bites three ways: stand in the gaps between them. It sends a curtain of steam from both ends: jump the low one and pass under the high one. At half health it rages and peppers rain down: step off the marks on the ground. Stomp it when the flame dies!' },
  yogyakarta: { name: 'Gölge Kuklası', nameEn: 'The Shadow Puppet', hp: 4, moves: ['shadow', 'lunge'], fury: 'skip', speed: 0.95, tier: 3, w: 26, h: 36, taunt: 'Perdeden inen deri kukla senin gölgeni oynatıyor. Gölgen bir saniye arkandan gelir: durma, dönerken üstünden atla. Çömelince üstüne sıçrar: halkadan çekil ya da atlayışının altından koş. Yarı canda öfkelenir, ipini yerde çevirir: ip inerken ritimle zıpla. Çubukları düşünce üstüne bas!', tauntEn: 'The leather puppet has stepped off the screen and now it plays your shadow. It follows a second behind you: never stop, and jump over it when you turn. When the puppet crouches it pounces: leave the ring or run under its leap. At half health it rages and swings its string along the floor: jump on the beat. Stomp it when its rods drop!' },
  tiflis: { name: 'Kükürt Sülünü', nameEn: 'The Sulphur Pheasant', hp: 4, moves: ['dive', 'squeeze'], fury: 'teleport', speed: 0.95, tier: 3, w: 30, h: 28, taunt: 'Masaldaki sülün sıcak suya düşmüş, buhar olup uçmuş. Tepene dalar: gölgesinden çekil. İki uçtan buhar perdesi yürütür: alçağın üstünden atla, yükseğin altından geç. Yarı canda öfkelenir, buharda kaybolur: ışınlanacağı halkadan çekil, dalgayı atla. Tüyleri ıslanınca üstüne bas!', tauntEn: 'The pheasant of the old tale fell into the hot spring and rose again as steam. It dives at you: get out of its shadow. It sends a curtain of steam from both ends: jump the low one and pass under the high one. At half health it rages and vanishes in the mist: leave the ring it will land on, then hop the wave. Stomp it when its feathers are soaked!' },
  kualalumpur: { name: 'Dev Gergedan Böceği', nameEn: 'The Rhinoceros Beetle', hp: 4, moves: ['lunge', 'crush'], fury: 'shield', speed: 0.95, tier: 3, w: 34, h: 28, taunt: 'Yağmur ormanının zırhlı böceği boynuzunu bilemiş. Çömelince üstüne sıçrar: halkadan çekil ya da atlayışının altından koş. Havaya kalkınca çöker: gölgesinden çekil, dalgayı atla. Yarı canda öfkelenir, kabuğunu kapatır: parlayan plakaya bas, kabuğu açılır. Yorulunca üstüne bas!', tauntEn: 'The armoured beetle of the rainforest has sharpened its horn. When it crouches it pounces: leave the ring or run under its leap. When it rises it comes crashing down: leave its shadow and hop the wave. At half health it rages and closes its shell: step on the glowing plate to open it. Stomp it when it tires!' },
  oslo: { name: 'Yosunlu Trol', nameEn: 'The Mossback Troll', hp: 4, moves: ['lunge', 'quake'], fury: 'skip', speed: 0.95, tier: 3, w: 34, h: 34, taunt: 'Ormanın yosun tutmuş trolü kar kütüğünden uyanmış. Çömelince üstüne sıçrar: halkadan çekil ya da atlayışının altından koş. Tepinince yer çatlar: aradaki boşlukta dur ya da sahanlığa çık. Yarı canda öfkelenir, kuyruğunu yerde çevirir: kuyruk inerken ritimle zıpla. Soluğu kesilince üstüne bas!', tauntEn: 'A moss-covered troll has woken under the snow. When it crouches it pounces: leave the ring or run under its leap. When it stomps, the ground cracks: stand in the gaps or climb a ledge. At half health it rages and swings its tail along the floor: jump on the beat. Stomp it when it runs out of breath!' },
  valletta: { name: 'Gözlü Kayık', nameEn: 'The Painted-Eye Boat', hp: 3, moves: ['pull', 'squeeze'], fury: 'snare', speed: 0.95, tier: 3, w: 38, h: 26, taunt: 'Pruvasında iki göz taşıyan kayık limanı bırakıp karaya çıkmış. Halatıyla çekince ters yöne koş, dash at. İki uçtan dalga duvarı yürütür: alçağın üstünden atla, yükseğin altından geç. Yarı canda öfkelenir, iki ağ serip üstüne sıçrar: ağın yanında dur, halka sabitlenince kaç. Karaya oturunca üstüne bas!', tauntEn: 'The boat with eyes on its bow has left the harbour and come ashore. When it hauls its rope, run the other way and dash. It sends a wall of waves from both ends: jump the low one and pass under the high one. At half health it rages, lays two nets and pounces: stand beside one and run when the ring locks. Stomp it when it runs aground!' },
  bern: { name: 'Çıngıraklı Soytarı', nameEn: 'The Clockwork Jester', hp: 4, moves: ['decoy', 'skip'], fury: 'teleport', speed: 0.95, tier: 3, w: 26, h: 34, taunt: 'Saat kulesinin kurmalı soytarısı çanı hep erken çalar. Üçe ayrılınca işaretli yerlerden çekil, inince yalnız gölgesi olana bas. Yelkovanını yerde çevirir: yelkovan inerken ritimle zıpla. Yarı canda öfkelenir, bir anda kaybolur: ışınlanacağı halkadan çekil, dalgayı atla. Yayı boşalınca üstüne bas!', tauntEn: 'The wind-up jester of the clock tower always rings too early. When it splits in three, leave the marked spots, and once they land stomp only the one with a shadow. It swings a clock hand along the floor: jump on the beat. At half health it rages and vanishes: leave the ring it will land on, then hop the wave. Stomp it when its spring runs down!' },
  karlovyvary: { name: 'Porselen Kupa', nameEn: 'The Porcelain Spa Cup', hp: 4, moves: ['volley', 'pull'], fury: 'squeeze', speed: 0.95, tier: 3, w: 30, h: 30, taunt: 'Kaplıcanın emzikli kupası sıcak suyla dolup taşmış. Üç yöne sıcak su sıçratır: aralarındaki boşlukta dur. Emziğinden içine çeker: ters yöne koş, dash at. Yarı canda öfkelenir, iki uçtan buhar perdesi yürütür: alçağın üstünden atla, yükseğin altından geç. Soğuyunca üstüne bas!', tauntEn: 'The spouted cup of the spa has filled up and boiled over. It splashes hot water three ways: stand in the gaps. It sucks you in through its spout: run the other way and dash. At half health it rages and sends a curtain of steam from both ends: jump the low one and pass under the high one. Stomp it when it cools!' },
  guanajuato: { name: 'Boyacı Kurbağa', nameEn: 'The Painter Frog', hp: 4, moves: ['lunge', 'throw'], fury: 'decoy', speed: 0.95, tier: 3, w: 32, h: 26, taunt: 'Renkli evleri boyayan dev kurbağanın fırçası hâlâ ıslak. Çömelince üstüne sıçrar: halkadan çekil ya da atlayışının altından koş. Boya topu atınca yay çizen topun altından çekil. Yarı canda öfkelenir, üçe ayrılır: işaretli yerlerden çekil, inince yalnız gölgesi olana bas. Boyası bitince üstüne bas!', tauntEn: 'The giant frog that paints the bright houses still has a wet brush. When it crouches it pounces: leave the ring or run under its leap. When it lobs paint, step out from under the arc. At half health it rages and splits in three: leave the marked spots, and once they land stomp only the one with a shadow. Stomp it when the paint runs out!' },
  ushuaia: { name: 'Kütük Kunduzu', nameEn: 'The Log Beaver', hp: 3, moves: ['snare', 'charge'], fury: 'quake', speed: 0.95, tier: 3, w: 34, h: 26, taunt: 'Dünyanın ucundaki ormanı kemiren koca kunduz barajını korur. Dişlerini gıcırdatınca hücum eder: üstünden atla ya da sahanlığa çık. İki dal kapanı kurup üstüne sıçrar: kapanın yanında dur, halka sabitlenince kaç, kapan onu yakalar. Yarı canda öfkelenir, kuyruğunu vurunca yer çatlar: aradaki boşlukta dur. Yorulunca üstüne bas!', tauntEn: 'The great beaver gnawing at the last forest on Earth guards its dam. When it grinds its teeth it charges: jump over it or climb a ledge. It sets two branch traps and pounces: stand beside one, run when the ring locks, and the trap catches it. At half health it rages and its tail slap cracks the ground: stand in the gaps. Stomp it when it tires!' },
  sanjose: { name: 'Boyalı Araba Tekeri', nameEn: 'The Painted Oxcart Wheel', hp: 4, moves: ['charge', 'rally'], fury: 'skip', speed: 0.95, tier: 3, w: 32, h: 32, taunt: 'Kahve taşıyan arabanın boyalı tekeri yerinden çıkmış, kendi başına yuvarlanıyor. Titreyince hücum eder: üstünden atla ya da sahanlığa çık. Kahve çuvalı yollar: üstünden atla ya da dash ile geri sektir. Yarı canda öfkelenir, dingilini yerde çevirir: dingil inerken ritimle zıpla. Devrilince üstüne bas!', tauntEn: 'The painted wheel of a coffee cart has come loose and rolls on its own. When it shudders it charges: jump over it or climb a ledge. It serves coffee sacks: jump over them or dash to knock them back. At half health it rages and swings its axle along the floor: jump on the beat. Stomp it when it topples!' },
  agra: { name: 'Kakma Fil', nameEn: 'The Marble Inlay Elephant', hp: 4, moves: ['crush', 'shadow'], fury: 'rally', speed: 0.95, tier: 3, w: 36, h: 32, taunt: 'Çiçek taşlarıyla bezenmiş mermer fil kaidesinden inmiş. Havaya kalkınca çöker: gölgesinden çekil, dalgayı atla. Gölgeni ayağa kaldırır, bir saniye arkandan gelir: durma, dönerken üstünden atla. Yarı canda öfkelenir, hortumuyla top yollar: üstünden atla ya da dash ile geri sektir. Taşları ağırlaşınca üstüne bas!', tauntEn: 'The marble elephant set with stone flowers has stepped off its plinth. When it rises it comes crashing down: leave its shadow and hop the wave. It wakes your own shadow, a second behind you: never stop, and jump over it when you turn. At half health it rages and serves balls with its trunk: jump over them or dash to knock them back. Stomp it when the marble grows heavy!' },
  harbin: { name: 'Buz Fenerli Sazan', nameEn: 'The Ice Lantern Carp', hp: 4, moves: ['lunge', 'rain'], fury: 'squeeze', speed: 0.95, tier: 3, w: 34, h: 26, taunt: 'İçinde ışık yanan buzdan sazan donmuş nehirden fırlamış. Çömelince üstüne sıçrar: halkadan çekil ya da atlayışının altından koş. Yukarıdan buz yağdırır: yerdeki işaretlerden çekil. Yarı canda öfkelenir, iki uçtan kar duvarı yürütür: alçağın üstünden atla, yükseğin altından geç. Işığı kısılınca üstüne bas!', tauntEn: 'An ice carp with a light burning inside has leapt out of the frozen river. When it coils it pounces: leave the ring or run under its leap. It makes ice rain down: step off the marks on the ground. At half health it rages and sends a wall of snow from both ends: jump the low one and pass under the high one. Stomp it when its light fades!' },
  chiangmai: { name: 'Dev Kâğıt Şemsiye', nameEn: 'The Giant Paper Umbrella', hp: 4, moves: ['rain', 'shield'], fury: 'crush', speed: 0.95, tier: 3, w: 32, h: 34, taunt: 'Köyün boyadığı en büyük şemsiye rüzgârla dans etmeye başlamış. Kapanıp korunur: parlayan plakaya bas, açılır. Yukarıdan boya damlaları yağdırır: yerdeki işaretlerden çekil. Yarı canda öfkelenir, havaya kalkıp çöker: gölgesinden çekil, dalgayı atla. Kâğıdı ıslanınca üstüne bas!', tauntEn: 'The biggest umbrella the village ever painted has begun to dance on the wind. It folds shut to protect itself: step on the glowing plate to open it. It makes paint drops rain down: step off the marks on the ground. At half health it rages, rises and crashes down: leave its shadow and hop the wave. Stomp it when its paper is soaked!' },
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
  /** AI (seed: LCG durumu; bag: oynanmış hamle indeksleri maskesi; p1/p2: son iki hamle; picks: bu dövüşte seçilen hamle sayısı; idle: oyuncunun durduğu süre) */
  seed?: number
  bag?: number
  p1?: BossMove
  p2?: BossMove
  picks?: number
  idle?: number
  /** oyuncunun `aiFar` ötesinde kesintisiz kaldığı süre (sn) */
  farT?: number
  /** dövüşün kaçıncı denemesi (ölünce artar; tohuma karışır: her denemede hamle sırası değişir ama aynı girdi aynı sırayı verir) */
  rot?: number
  /** işaret süresi çarpanı (1-1,18: işaret yalnız uzar, asla kısalmaz) */
  tellK?: number
  /** hamle başındaki x (atılma) */
  ox?: number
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
}

export const BOSS = {
  intro: 1.3,
  hurt: 0.9,
  /** toslama yolcudan uzakta biterse: ilk `chargeNear` px bedava, ötesi yorgunluğa en çok `chargeWait` sn ekler */
  chargeNear: 96,
  chargeWait: 1.2,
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
  /** kalkan açıkken boss'un havadaki yüksekliği: zıplayan oyuncu çarpmasın (dalıştan yüksek) */
  shieldHover: 135,
  shieldWarn: 0.9,
  shieldGap: 1.6,
  shieldMark: 0.7,
  shieldFall: 2400,
  plateInset: 18,
  plateReach: 14,
  /** boss'un havada plakanın yanında durduğu yer: gövde kenarı ile plaka merkezi arası (px); düşünce plakadaki oyuncunun yanına iner */
  plateBeside: 26,
  /**
   * Yürüyüş (`summon`, 21 Aralık 2026, kullanıcı: "sağda solda olunca ikisini de öldürmek saçma, başka bir şeye çevirelim"; eskiden iki uçtan
   * oyuncuya yürüyen iki yaratık): küçük yaratıklar oyuncuya uzak uçta, işaretli halkadan `summonGap` sn arayla tek sıra yerden çıkar
   * ve arenayı karşıdan karşıya düz bir çizgide yürür (oyuncuyu kovalamaz), öbür uca varınca yere gömülür. Üstlerinden atlanır (basmak
   * da ezer, oyuncu seker; zorunlu değil). Sıranın sonuncusu da gömülünce ya da ezilince boss yorulur. `summonLife` yalnız güvenlik sınırı.
   */
  summonWarn: 0.8,
  summonLife: 12,
  summonSpeed: [85, 95, 105],
  summonCount: [2, 3, 3],
  summonGap: 1.15,
  summonW: 12,
  summonH: 9,
  /**
   * Yer sarsıntısı (`quake`): işaretli zemin parçaları (`quakeW` px) `quakeWarn` sn çatlar, sonra `quakeLife` sn dikenlenir.
   * Parçalar arası ≥ 1,2 parça boşluk kalır; sahanlıktaki oyuncu etkilenmez. Kademeye göre [parça sayısı] ve [dalga sayısı].
   */
  quakeWarn: 0.95,
  quakeChain: 0.7,
  quakeLife: 0.9,
  quakeW: 56,
  quakeZones: [2, 2, 3],
  quakeWaves: [2, 2, 3],
  /** Işınlanma (`teleport`): `tpWarn` sn işaret, `tpGone` sn görünmez, iniş yeri işarette yerde belli; ikinci ışınlanma (kademe 3) `tpChain` işaretle */
  tpWarn: 0.8,
  tpGone: 0.45,
  tpHold: 0.35,
  tpChain: 0.5,
  /**
   * Mermisiz hamleler (yalnız kademe 2-3). `lunge`: `lungeWarn` sn işaret (iniş yeri yerde; son `lungeLock` sn kilitli), `lungeLeap` sn'lik
   * alçak (`lungeArc` px) atılış, gövdesi yakar; kademe 3 ikinci kez atılır (`lungeChain` işaret). `pull`: `pullWarn` sn işaret,
   * `pullTime` sn boyunca `pullReach` px içindeki oyuncu boss'a çekilir (px/sn kademeye göre, `pullRamp` sn'de dolar, yakında
   * ×`pullNear`'a dek güçlenir; havada ×`pullAir`; dash bağışık); sonra `pullBiteWarn` sn işaretli ısırık: gövdenin iki yanında
   * `pullBite` px'lik yer bölgesi `pullBiteHold` sn yakar (çekilen oyuncu çekil ya da atla).
   * `swipe`: `swipeWarn` sn işaret, `swipeReach` (kademeye göre) x `swipeH` px'lik yer bölgesi `swipeHold` sn yakar; sırayla iki yana,
   * kademeye göre 2/2/4 kez (aralarında `swipeChain` sn işaret); kademe 3'ün son savuruşu iki yana birden (`swipeBoth`): üstünden atla.
   * `crush`: `crushWarn` sn işaret, çatlak şeritleri (`crushW` px) boss'un iki yanında `crushStep` sn arayla açılır, `crushLife` sn dikenli kalır.
   */
  lungeWarn: 1.0,
  lungeLock: 0.35,
  lungeChain: 0.55,
  lungeArc: 26,
  lungeMin: 0.4,
  lungeMax: 0.8,
  lungeSpeed: 340,
  pullWarn: 0.9,
  pullTime: 2.4,
  pullReach: 130,
  pullSpeed: [34, 42, 50],
  pullAir: 0.6,
  pullRamp: 0.4,
  pullNear: 1.35,
  pullBite: 26,
  pullBiteWarn: 0.45,
  pullBiteHold: 0.25,
  swipeWarn: 0.8,
  swipeChain: [0.5, 0.5, 0.5],
  swipeHold: 0.3,
  swipeReach: [42, 46, 52],
  swipeH: 12,
  swipeCount: [2, 2, 4],
  swipeBoth: 3,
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
  /** AI: yakın/uzak sınırları (px), oyuncu bu kadar durunca "cezalandır", işaretin en çok uzama oranı */
  aiNear: 100,
  aiFar: 220,
  aiIdle: 2.2,
  /** oyuncu `aiFar` ötesinde bu kadar (sn) kalırsa "uzakta kamp yapıyor" sayılır */
  aiFarHold: 1.8,
  tellMin: 0.04,
  tellVar: 0.16,
  /** öfke evresi: hız ve hamleler arası bekleme çarpanı */
  furyPace: 1.12,
  furyRush: 1.15,
  /**
   * Yer dalgası (`sweep`): boss yere vurur, iki yana yerden dalga gider (9 px boy: zıplayan aşar, zıplama ~0,64 sn havada,
   * dalgalar arası ≥ 0,85 sn). Dalga arenayı geçerken çok az gömülür ve arena kadar yol alınca yere girip söner.
   * Kademeye göre [1, 2, 3] sırasıyla: hız, dalga sayısı, zincirdeki dalgadan önceki işaret (ilk işaret `sweepWarn`).
   */
  sweepWarn: 0.75,
  sweepSpeed: [110, 140, 155],
  sweepWaves: [2, 2, 3],
  sweepChain: [0.6, 0.5, 0.5],
  sweepH: 9,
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
  return { seed: seedFor(def, min, max, rot), bag: 0, picks: 0, idle: 0, rot, tellK: 1, since: 0, look: 0, lean: 0, px0: hx, def, x: hx, y: floor - def.h, w: def.w, h: def.h, hp: def.hp, state: 'sleep', move: def.moves[0], timer: 0, dir: -1, vx: 0, vy: 0, n: 0, tx: hx, t: 0, min, max, floor, hidden: def.moves[0] === 'burrow', home: { x: hx, y: floor - def.h }, still: 0, readX: undefined, lockedAim: undefined, cols: undefined, twinFrom: undefined, twinTo: undefined, trail: undefined, popped: 0, landT: undefined, rageT: undefined, span: undefined, shield: false, plates: 0, aux: 0, furious: false }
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
/** şu anki hamle sırası: öfke evresinde `fury` hamlesi sona eklenir */
const moveList = (b: Boss): BossMove[] => (b.furious && b.def.fury ? [...b.def.moves, b.def.fury] : b.def.moves)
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
  for (const d of [-1, 1]) host.projectiles.push({ x: d > 0 ? b.x + b.w : b.x - 8, y: b.floor - 9, w: 8, h: 7, vx: d * BOSS.waveSpeed, vy: 0, g: BOSS.waveG })
}

/** menzil isteyen hamleler (uzakta tercih), yakın dövüş hamleleri (yakında tercih), duran oyuncuyu cezalandıranlar */
const FAR_MOVES: ReadonlySet<BossMove> = new Set(['throw', 'rain', 'volley', 'pull', 'sweep', 'squeeze', 'skip', 'rally'])
const NEAR_MOVES: ReadonlySet<BossMove> = new Set(['charge', 'hop', 'lunge', 'swipe', 'crush', 'burrow', 'dive', 'decoy', 'snare'])
const NEW_MOVES: ReadonlySet<BossMove> = new Set(['lunge', 'pull', 'swipe', 'crush', 'decoy', 'squeeze', 'skip', 'shadow', 'snare', 'rally'])
const PUNISH_MOVES: ReadonlySet<BossMove> = new Set(['rain', 'quake', 'volley', 'lunge', 'teleport', 'pull', 'squeeze', 'shadow'])

/**
 * Sıradaki hamle (tohumlu, oyuncuya duyarlı). Dövüşün ilk hamlesi hep `moves[0]` (arena ona göre kurulur). Sonrası "torba":
 * listedeki her hamle bir tur boyunca bir kez oynanır (hiçbiri atlanmaz), turun içinde ağırlıkla seçilir: uzakta menzilli, yakında
 * yakın dövüş hamleleri öne çıkar; oyuncu `aiIdle` sn'den uzun durduysa cezalandıran hamleler; aynı hamle art arda üçüncü kez gelmez.
 */
function pickMove(b: Boss): BossMove {
  const list = moveList(b)
  const picks = b.picks ?? 0
  b.picks = picks + 1
  if (picks === 0 || list.length === 1) {
    // açılış hamlesi torbaya yazılır: ilk tur bitmeden tekrar gelmez
    b.bag = 1
    return list[0]
  }
  let bag = b.bag ?? 0
  const full = (1 << list.length) - 1
  if ((bag & full) === full) bag = 0
  const idle = (b.idle ?? 0) > BOSS.aiIdle
  // tasarımcının sırası: kaç can gitti (eski formül). Vuruş kaçırılırsa aynı hamle yinelenir (eskisi gibi); üçüncü art arda tekrar yok
  const want = (b.def.hp - b.hp) % list.length
  const far = (b.farT ?? 0) > BOSS.aiFarHold
  const react = far || idle
  const weights = list.map((m, i) => {
    // olağan hareketle sıra eski formüldür (vuruş kaçırılınca aynı hamle yinelenir); üçüncü tekrar engeli yalnız tepki kipinde
    if (!react) return i === want ? 1 : 0
    if (m === b.p1 && m === b.p2) return 0
    // Oyuncu uzakta kamp yapıyorsa ya da durmuşsa sıra yalnız bir tercihtir (2 kat): oynanmamış (torba) ve bağlama uyan hamle (1,5 kat) öne çıkar
    let w = i === want ? 2 : 1
    if (!(bag & (1 << i))) w *= 1.5
    if (far && FAR_MOVES.has(m)) w *= 1.5
    if (idle && PUNISH_MOVES.has(m)) w *= 1.5
    if (m === b.p1) w *= 0.5
    // kısa listede (2-3 hamle) iki yakın dövüş hamlesi art arda gelmez: biri kaçışa yer bırakır
    if (list.length <= 3 && NEAR_MOVES.has(m) && b.p1 !== undefined && NEAR_MOVES.has(b.p1)) w *= 0.5
    return w
  })
  let sum = weights.reduce((a, v) => a + v, 0)
  if (sum <= 0) {
    // torbadaki hepsi elendi (üçüncü tekrar): torba sıfırlanır, son iki hamle dışında ne varsa
    bag = 0
    list.forEach((m, i) => (weights[i] = m === b.p1 ? 0 : 1))
    sum = weights.reduce((a, v) => a + v, 0) || list.length
    if (!weights.some((v) => v > 0)) weights.fill(1)
  }
  let r = roll(b) * sum
  let pick = 0
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i]
    if (r < 0 || i === weights.length - 1) {
      pick = i
      break
    }
  }
  b.bag = bag | (1 << pick)
  return list[pick]
}

function begin(b: Boss, host: BossHost) {
  dropTwins(b, host)
  b.move = pickMove(b)
  b.p2 = b.p1
  b.p1 = b.move
  // işaret uzaması yalnız yeni hamlelerde (eski hamlelerin ritmi kayıtta ölçüldü: BOSS_TIME); eskiler olduğu gibi
  b.tellK = NEW_MOVES.has(b.move) ? 1 + BOSS.tellMin + BOSS.tellVar * roll(b) : 1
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
      b.state = 'warn'
      b.timer = BOSS.swipeWarn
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
  // işaret yalnız uzar (en çok +%18): ritim tahmin edilemez ama işaret okunur kalır. Atış ve yürüyüş hamlelerinin
  // kendi işaretleri (yürüyüşten sonra) sabit kalır
  if (b.state === 'warn' && b.move !== 'shield') b.timer *= b.tellK ?? 1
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

/** `decoy` iniş yerleri (gövde sol x): arenanın ortasında eşit aralıklı üç yer */
function decoySpots(b: Boss): number[] {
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

/** hamle bitti: yorgunluk en az `secs` sn (kapana yakalanan, topu yiyen boss) */
function daze(b: Boss, secs: number) {
  tire(b)
  b.timer = b.span = Math.max(b.timer, secs)
}

/** `swipe` savuruşunun boyu (px, kademeye göre; iki yana birden savuruş en kısa boyla: üstünden atlanır, kaçmak da yetişir) */
export function swipeReach(b: Boss): number {
  return swipeDouble(b) ? BOSS.swipeReach[0] : BOSS.swipeReach[b.def.tier - 1]
}

/** bu savuruş iki yana birden mi: kademe `swipeBoth` ve üstünün son savuruşu */
export function swipeDouble(b: Boss): boolean {
  // işarette `n` yapılan savuruş sayısıdır, saldırıda bu savuruş da sayılmıştır
  const k = b.state === 'attack' ? b.n : b.n + 1
  return b.move === 'swipe' && b.def.tier >= BOSS.swipeBoth && k >= BOSS.swipeCount[b.def.tier - 1]
}

/** `swipe` bölgesi: hamlenin o anki yönünde; çift savuruşta gövdeyle birlikte iki yan */
function swipeZone(b: Boss): { x: number; y: number; w: number; h: number } {
  const r = swipeReach(b)
  if (swipeDouble(b)) return { x: b.x - r, y: b.floor - BOSS.swipeH, w: b.w + 2 * r, h: BOSS.swipeH }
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
  return xs.map((x) => Math.min(b.max + b.w - half, Math.max(b.min + half, x)))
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
function sweepWave(b: Boss, host: BossHost) {
  const v = BOSS.sweepSpeed[b.def.tier - 1]
  const life = (b.max + b.w - b.min + 2 * T) / v
  // ortası zeminden h/2 yukarıda: `life` sn'de o kadar gömülür
  const g = BOSS.sweepH / (life * life)
  for (const d of [-1, 1]) host.projectiles.push({ x: d > 0 ? b.x + b.w : b.x - 10, y: b.floor - BOSS.sweepH, w: 10, h: BOSS.sweepH, vx: d * v, vy: 0, g, kind: 'wave' })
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
  if (b.state !== 'warn' || b.hidden) return []
  if (b.move === 'squeeze') return squeezeCurtains(b).map((c) => c.x)
  if (b.move === 'lunge') return [b.tx + b.w / 2]
  if (b.move === 'swipe') return sideCues(b, swipeReach(b), swipeDouble(b))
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
  }
  // yalnız görünüm: yere iniş ve duvara tosma anı (gövde ezilip yaylanır), öfkelenme anı
  const slam = (up && b.y >= b.floor - b.h - 0.01) || (b.move === 'charge' && was === 'attack' && b.state !== 'attack')
  b.landT = slam ? 0 : b.landT === undefined ? undefined : b.landT + dt
  if (b.rageT !== undefined) b.rageT += dt
  // zincirdeki ve yürüyüşten sonraki işaretler de uzar (hamle başındakiler `begin`de uzatıldı): okunurluk payı, asla kısalmaz
  if (b.state === 'warn' && (was === 'attack' || was === 'move')) b.timer *= b.tellK ?? 1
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
  b.farT = !p.dead && b.state !== 'sleep' && Math.abs(p.x + p.w / 2 - (b.x + b.w / 2)) > BOSS.aiFar ? (b.farT ?? 0) + dt : 0
  b.idle = !p.dead && b.state !== 'sleep' && Math.abs(p.vx) < 10 ? (b.idle ?? 0) + dt : 0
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
        b.dir = pcx > bcx() ? 1 : -1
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
        if (tier > 1) {
          // işaret sürerken hâlâ hafifçe oyuncuya kayar; dalış başlayınca yeri sabittir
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
          b.dir = pcx > bcx() ? 1 : -1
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
        b.dir = pcx > bcx() ? 1 : -1
        b.timer += dt
        if (toward || Math.abs(b.tx - b.x) < 0.5 || b.timer >= BOSS.throwMove) {
          b.n = 0
          b.state = 'warn'
          b.timer = 0.6
        }
      } else if (b.state === 'warn') {
        if (!b.lockedAim) b.dir = pcx > bcx() ? 1 : -1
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
          if (b.n >= (tier > 1 ? 4 : 3)) tire(b)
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
        b.dir = pcx > bcx() ? 1 : -1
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
        b.dir = pcx > bcx() ? 1 : -1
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
        b.dir = pcx > bcx() ? 1 : -1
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
      b.dir = pcx > bcx() ? 1 : -1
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
      for (const m of minions(host)) {
        m.vx = v
        if (dir > 0 ? m.x + m.w >= b.max + b.w : m.x <= b.min) {
          m.life = 0
          host.events.push({ type: 'thud', x: m.x + m.w / 2, y: b.floor })
        }
      }
      b.dir = pcx > bcx() ? 1 : -1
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
      } else if (b.timer <= 0 || minions(host).length === 0) {
        for (const m of minions(host)) m.life = 0
        tire(b)
      }
      break
    }
    case 'quake': {
      // işaretli zemin çatlar, sonra dikenlenir (parça başına dört dilim); sahanlıktaki ya da aradaki oyuncu etkilenmez
      b.dir = pcx > bcx() ? 1 : -1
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
          b.timer = BOSS.tpChain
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
      // içine çeker: sürükleme sim'de (`bossPull`); boss yerinde durur, oyuncuya bakar. Çekiş bitince ağzını kapar:
      // `n` 0 çekiş, 1 ısırık (işarette iki yan yerde belli, saldırıda `bossZone` yakar)
      b.dir = pcx > bcx() ? 1 : -1
      b.timer -= dt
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
      // kol/kuyruk: işarette bölge yerde belli (bossCues), saldırıda `bossZone` yakar; sırayla iki yana, kademe 3'ün sonu iki yana birden
      if (b.state === 'warn') {
        if (b.n === 0) b.dir = pcx > bcx() ? 1 : -1
        b.timer -= dt
        if (b.timer <= 0) {
          b.n++
          b.state = 'attack'
          b.timer = BOSS.swipeHold
          for (const x of sideCues(b, swipeReach(b), swipeDouble(b))) host.events.push({ type: 'bossFx', what: 'swipe', x, y: b.floor })
        }
      } else {
        b.timer -= dt
        if (b.timer <= 0) {
          if (b.n >= BOSS.swipeCount[tier - 1]) tire(b)
          else {
            b.dir = b.dir > 0 ? -1 : 1
            b.state = 'warn'
            // çift savuruştan önce tam işaret: iki yan birden kızarır, üstünden atlamak için zaman
            b.timer = b.n + 1 >= BOSS.swipeCount[tier - 1] && tier >= BOSS.swipeBoth ? BOSS.swipeWarn : BOSS.swipeChain[tier - 1]
          }
        }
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
      b.dir = pcx > bcx() ? 1 : -1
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
      b.dir = pcx > bcx() ? 1 : -1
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
        b.dir = pcx > bcx() ? 1 : -1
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
      b.y = Math.max(b.floor - BOSS.shieldHover - b.h, b.y - 220 * dt)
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
        b.dir = pcx > bcx() ? 1 : -1
        b.timer += dt
        if (Math.abs(pcx - bcx()) < BOSS.rallyRoom) b.x = clampX(b, b.x - b.dir * 80 * k * dt)
        if (Math.abs(pcx - bcx()) >= BOSS.rallyRoom || b.x <= b.min || b.x >= b.max || b.timer >= BOSS.rallyBackoff) {
          b.state = 'warn'
          b.timer = BOSS.rallyWarn
        }
        break
      }
      if (b.state === 'warn') {
        if (b.timer > BOSS.rallyLock) b.dir = pcx > bcx() ? 1 : -1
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
  if ((b.shield || b.move === 'shadow') && b.state === 'warn' && b.y > b.floor - b.h - 70) return null
  // kapan: boss oyuncunun dibine iner; nişan alırken gövdesi zararsızdır, yalnız sıçrayış ve kapanlar yakar
  if (b.move === 'snare' && b.state === 'warn') return null
  if (b.hidden || b.state === 'sleep' || b.state === 'intro' || b.state === 'hurt' || b.state === 'down') return null
  const z = bossZone(b)
  if (z && p.x + 1 < z.x + z.w && p.x + p.w - 1 > z.x && p.y + 1 < z.y + z.h && p.y + p.h - 1 > z.y) return 'kill'
  const hit = p.x + 1 < b.x + b.w && p.x + p.w - 1 > b.x && p.y + 1 < b.y + b.h && p.y + p.h - 1 > b.y
  if (!hit) return null
  if (b.state !== 'tired') {
    // çizimler yuvarlaktır, köşeleri boş: yakan gövde altta geniş, üstte dar (166 boss ölçüldü, 24 Aralık 2026; en kötü boşluk 13'ten 7 px'e)
    const inside = (x: number, y: number, w: number) => p.x + 1 < b.x + x + w && p.x + p.w - 1 > b.x + x && p.y + p.h - 1 > b.y + y
    return inside(2, b.h * 0.5, b.w - 4) || inside(b.w * 0.25, 4, b.w * 0.5) ? 'kill' : null
  }
  // yorgunken zararsız: üstüne basış ya da dash can götürür. Basış cömert sayılır: üstten geldiysen (önceki adımda
  // ayaklar tepenin üstündeydi) ya da ayakların gövdenin üst yarısında ve yükselmiyorsan
  const feet = p.y + p.h
  const fromAbove = host.prevFeet !== undefined && host.prevFeet <= b.y + 4 && p.vy > -150
  const stomp = fromAbove || (p.vy >= -30 && feet - b.y < Math.max(10, b.h * 0.5))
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
