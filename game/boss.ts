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

export type BossMove = 'charge' | 'dive' | 'hop' | 'burrow' | 'throw'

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
  diyarbakir: { name: 'Dicle Karpuzu', nameEn: 'The Tigris Watermelon', hp: 4, moves: ['charge', 'hop', 'throw'], speed: 1.05, tier: 2, w: 26, h: 24, taunt: 'Yuvarlanır, seker, çekirdek savurur. Daha çabuk toslar. Dört kez sıçrar, gideceğin yere iner. Yorulup çatlayınca üstüne bas!', tauntEn: 'It rolls, bounces and spits seeds. It charges sooner. It hops four times and lands where you are heading. Stomp it when it tires and cracks!' },
  sinop: { name: 'Diyojen’in Fıçısı', nameEn: 'Diogenes’ Barrel', hp: 4, moves: ['charge', 'hop', 'burrow'], speed: 1.1, tier: 3, w: 24, h: 24, taunt: '“Gölge etme!” diye hızla yuvarlanır, gittiğin yere seker, kumdan çıkıp iki yana savurur. Duvardan sekip bir daha toslar. Her inişte şok dalgası yollar: üstünden atla. Sersemleyince üstüne bas!', tauntEn: 'It rolls in fast shouting “Out of my light!”, bounces to where you are heading, pops out of the sand and flings both ways. It bounces off the wall and charges again. Every landing sends a shockwave: jump over it. Stomp it when it is dizzy!' },
  edirne: { name: 'Kırkpınar Davulu', nameEn: 'The Kırkpınar Drum', hp: 3, moves: ['charge', 'hop'], speed: 0.85, tier: 1, w: 24, h: 24, taunt: 'Gümbür gümbür yuvarlanır, sonra üç kez zıplar. Tokmağı düşünce üstüne bas!', tauntEn: 'It rolls in with a boom, then bounces three times. Stomp it when it drops its mallet!' },
  bursa: { name: 'Karagöz’ün Gölgesi', nameEn: 'Karagöz’s Shadow', hp: 3, moves: ['burrow', 'hop'], speed: 0.9, tier: 1, w: 22, h: 26, taunt: 'Perdenin dibinden belirir, sonra hoplaya zıplaya gelir. Şaşkın şaşkın bakınınca üstüne bas!', tauntEn: 'It rises from the foot of the screen, then comes hopping. Stomp it when it looks around bewildered!' },
  antalya: { name: 'Aspendos Maskesi', nameEn: 'The Aspendos Mask', hp: 3, moves: ['dive', 'throw'], speed: 1, tier: 2, w: 24, h: 24, taunt: 'Sahnenin üstünde süzülür, dalar; sonra dört defne yaprağı savurur. Dalınca iki yana şok dalgası yollar. Gideceğin yere nişan alır. Yere düşünce üstüne bas!', tauntEn: 'It floats above the stage and dives, then flings four laurel leaves. Its dive sends a shockwave both ways. It aims where you are heading. Stomp it when it falls!' },
  sanliurfa: { name: 'Göbeklitepe Dikilitaşı', nameEn: 'The Göbeklitepe Pillar', hp: 4, moves: ['hop', 'burrow', 'throw'], speed: 1.05, tier: 2, w: 22, h: 28, taunt: 'On iki bin yıllık taş uyanmış: sıçrar, yerden çıkar, çakıl savurur. Dört kez sıçrar, gideceğin yere iner. Çıkınca iki yana savurur. Yorulunca tepesine bas!', tauntEn: 'A twelve-thousand-year-old stone has woken: it leaps, rises from the ground, flings pebbles. It hops four times and lands where you are heading. It flings both ways when it bursts out. Stomp its top when it tires!' },
  van: { name: 'Van Gölü Canavarı', nameEn: 'The Lake Van Monster', hp: 4, moves: ['dive', 'burrow', 'throw'], speed: 1.15, tier: 3, w: 26, h: 24, taunt: 'Dalarken seni izler, kıyıdan çıkıp iki yana savurur, köpüğü koştuğun yere atar. İndiği yer sarsılır: dalganın üstünden atla. İki kez dalar. Önce sahte kabarır, başka yerden çıkar. Karaya vurunca üstüne bas!', tauntEn: 'It tracks you as it dives, surfaces and flings both ways, spits foam where you are running. The ground shakes where it lands: jump the wave. It dives twice. It fakes one mound and bursts from another. Stomp it when it beaches itself!' },
  kayseri: { name: 'Kayseri Mantısı', nameEn: 'The Kayseri Mantı', hp: 4, moves: ['hop', 'charge', 'throw'], speed: 1.05, tier: 2, w: 24, h: 22, taunt: 'Zıplar, yuvarlanır, yoğurt fırlatır. Dört kez sıçrar, gideceğin yere iner. Daha çabuk toslar. Soluklanınca üstüne bas!', tauntEn: 'It hops, rolls and flings yogurt. It hops four times and lands where you are heading. It charges sooner. Stomp it when it stops for breath!' },
  hatay: { name: 'Künefe Tepsisi', nameEn: 'The Künefe Tray', hp: 4, moves: ['charge', 'throw', 'hop'], speed: 1.05, tier: 2, w: 26, h: 16, taunt: 'Kızgın tepsi döne döne gelir, şerbet sıçratır. Daha çabuk toslar. Gideceğin yere nişan alır. Soğuyunca üstüne bas!', tauntEn: 'The hot tray spins in, then splashes syrup. It charges sooner. It aims where you are heading. Stomp it once it cools!' },
  eskisehir: { name: 'Tatar Çiböreği', nameEn: 'The Tatar Çibörek', hp: 3, moves: ['charge', 'hop'], speed: 0.9, tier: 1, w: 24, h: 16, taunt: 'Kızgın yağdan fırlar, sonra zıplar. Sönünce üstüne bas!', tauntEn: 'It shoots out of the hot oil, then hops. Stomp it when it goes limp!' },
  erzurum: { name: 'Palandöken Çığı', nameEn: 'The Palandöken Avalanche', hp: 4, moves: ['charge', 'hop', 'dive'], speed: 1.2, tier: 3, w: 26, h: 26, taunt: 'Buzda hızla yuvarlanır, gittiğin yere sıçrar, çökerken seni izler; indiği yer sarsılır, dalganın üstünden atla. Duvardan sekip bir daha toslar. Her inişte şok dalgası yollar: üstünden atla. Dağılıp toparlanırken üstüne bas!', tauntEn: 'It rolls fast across the ice, leaps to where you are heading and tracks you as it crashes down; the ground shakes, so jump the wave. It bounces off the wall and charges again. Every landing sends a shockwave: jump over it. Stomp it while it pulls itself together!' },
  izmir: { name: 'Körfez Ahtapotu', nameEn: 'The Gulf Octopus', hp: 3, moves: ['burrow'], speed: 0.9, tier: 1, w: 22, h: 22, taunt: 'İskele hangi delikten kabarıyorsa oradan çıkar; mürekkebinden atla, sersemleyince bas!', tauntEn: 'It pops out where the pier bubbles; hop over its ink, stomp it when it is dizzy!' },
  ankara: { name: 'Bakanlık Dosyası', nameEn: 'The Ministry File', hp: 3, moves: ['throw'], speed: 0.95, tier: 2, w: 22, h: 24, taunt: 'Dört mühür fırlatır, sonra soluklanır. Gideceğin yere nişan alır. Mühürlerin altından yürü, soluklanınca bas!', tauntEn: 'It hurls four stamps, then catches its breath. It aims where you are heading. Walk under the stamps and stomp it then!' },
  konya: { name: 'Semazen Topacı', nameEn: 'The Whirling Top', hp: 3, moves: ['charge', 'hop'], speed: 1, tier: 2, w: 22, h: 24, taunt: 'Dönerek gelir, sonra dört kez seker, gideceğin yere iner. Daha çabuk toslar. Yorulup yalpalayınca üstüne bas!', tauntEn: 'It spins at you, then bounces four times, landing where you are heading. It charges sooner. Stomp it when it wobbles!' },
  nevsehir: { name: 'Kapadokya Balonu', nameEn: 'The Cappadocia Balloon', hp: 3, moves: ['dive', 'throw'], speed: 1, tier: 2, w: 24, h: 26, taunt: 'Tepeden iner ya da kum torbası atar. Dalınca iki yana şok dalgası yollar. Gideceğin yere nişan alır. Yere oturunca sepetine bas!', tauntEn: 'It drops from above or lobs sandbags. Its dive sends a shockwave both ways. It aims where you are heading. Stomp its basket when it lands!' },
  adana: { name: 'Adana Biberi', nameEn: 'The Adana Pepper', hp: 3, moves: ['hop'], speed: 1.05, tier: 2, w: 20, h: 24, taunt: 'Dört kez sıçrar, gideceğin yere iner: altından koş! Dili yanıp soluklanınca üstüne bas!', tauntEn: 'It leaps four times and lands where you are heading: run under it! Stomp it when it stops to cool its tongue!' },
  gaziantep: { name: 'Fıstık Faresi', nameEn: 'The Pistachio Mouse', hp: 3, moves: ['burrow', 'charge'], speed: 1.05, tier: 2, w: 22, h: 20, taunt: 'Çuvalların arasından çıkar, sonra üstüne koşar. Çıkınca iki yana savurur. Daha çabuk toslar. Sersemleyince bas!', tauntEn: 'It pops out among the sacks, then charges. It flings both ways when it bursts out. It charges sooner. Stomp it when it is dizzy!' },
  mardin: { name: 'Şahmaran', nameEn: 'Shahmaran', hp: 4, moves: ['burrow', 'throw'], speed: 1.05, tier: 2, w: 22, h: 26, taunt: 'Taşın altından yükselir, sonra dört mücevher fırlatır. Çıkınca iki yana savurur. Gideceğin yere nişan alır. Başını eğince üstüne bas!', tauntEn: 'It rises from under the stone, then tosses four jewels. It flings both ways when it bursts out. It aims where you are heading. Stomp when it bows its head!' },
  malatya: { name: 'Malatya Kayısısı', nameEn: 'The Malatya Apricot', hp: 4, moves: ['hop', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Önce seker, sonra yuvarlanır. Dört kez sıçrar, gideceğin yere iner. Daha çabuk toslar. Yorulunca sapına bas!', tauntEn: 'First it bounces, then it rolls. It hops four times and lands where you are heading. It charges sooner. Stomp its stem when it tires!' },
  corum: { name: 'Leblebi Tavası', nameEn: 'The Leblebi Pan', hp: 3, moves: ['throw', 'hop'], speed: 1.0, tier: 3, w: 26, h: 20, taunt: 'Kızgın leblebiyi koştuğun yere savurur, sonra gittiğin yere hoplar. İkişer savurur; alçak olanın üstünden atla. Her inişte şok dalgası yollar: üstünden atla. Yön değiştir; soğuyunca üstüne bas!', tauntEn: 'It flings hot chickpeas where you are running, then hops to where you are heading. It throws in pairs; jump over the low one. Every landing sends a shockwave: jump over it. Change direction; stomp it once it cools down!' },
  ordu: { name: 'Fındık Kurdu', nameEn: 'The Hazelnut Weevil', hp: 4, moves: ['burrow', 'hop'], speed: 1.15, tier: 3, w: 22, h: 22, taunt: 'Topraktan çıkıp iki yana savurur, sonra gittiğin yere dört kez sıçrar. Önce sahte kabarır, başka yerden çıkar. Her inişte şok dalgası yollar: üstünden atla. Sersemleyince bas!', tauntEn: 'It digs out and flings both ways, then leaps four times to where you are heading. It fakes one mound and bursts from another. Every landing sends a shockwave: jump over it. Stomp it when it is dizzy!' },
  trabzon: { name: 'Hamsi Kralı', nameEn: 'The Anchovy King', hp: 4, moves: ['hop', 'dive'], speed: 1.15, tier: 3, w: 26, h: 18, taunt: 'Gittiğin yere sıçrar, sonra dalarken seni izler; indiği yer sarsılır. Her inişte şok dalgası yollar: üstünden atla. İki kez dalar. Yön değiştir, dalganın üstünden atla; karaya vurunca üstüne bas!', tauntEn: 'It leaps to where you are heading, then tracks you as it dives and shakes the ground. Every landing sends a shockwave: jump over it. It dives twice. Change direction, jump the wave; stomp it when it flops ashore!' },
  sivas: { name: 'Ayaz Ata', nameEn: 'Father Frost', hp: 4, moves: ['throw', 'charge'], speed: 1.15, tier: 3, w: 22, h: 26, taunt: 'Kartopunu koştuğun yere atar, sonra buzda hızla kayar. İkişer savurur; alçak olanın üstünden atla. Duvardan sekip bir daha toslar. Yön değiştir, üstünden atla; duvara toslayınca bas!', tauntEn: 'It throws snowballs where you are running, then slides in fast. It throws in pairs; jump over the low one. It bounces off the wall and charges again. Change direction, jump over it; stomp it when it hits the wall!' },
  ardahan: { name: 'Çıldır Kuğusu', nameEn: 'The Çıldır Swan', hp: 4, moves: ['charge', 'dive'], speed: 1.2, tier: 3, w: 24, h: 24, taunt: 'Tıslayıp hızla koşar, sonra havalanır ve dalarken seni izler; indiği yer sarsılır, dalganın üstünden atla. Duvardan sekip bir daha toslar. İki kez dalar. Sersemleyince üstüne bas!', tauntEn: 'It hisses and charges fast, then takes off and tracks you as it dives; the ground shakes, so jump the wave. It bounces off the wall and charges again. It dives twice. Stomp it when it is dizzy!' },
  amasya: { name: 'Dağ Delen Kazma', nameEn: 'The Mountain-Splitting Pickaxe', hp: 4, moves: ['burrow', 'throw', 'hop'], speed: 1.15, tier: 3, w: 22, h: 26, taunt: 'Önce sahte kabarır, başka yerden çıkar; taşları ikişer savurur; dört sıçrayışı yeri sarsar, dalgasından atla. Soluklanınca üstüne bas!', tauntEn: 'It fakes one mound and bursts from another; flings stones in pairs; its four leaps shake the ground, so jump the wave. Stomp it when it stops for breath!' },
  mugla: { name: 'Poyraz Değirmeni', nameEn: 'The Northwind Mill', hp: 4, moves: ['dive', 'throw', 'charge'], speed: 1.2, tier: 3, w: 24, h: 28, taunt: 'İki kez dalar, indiği yer sarsılır; çuvalları ikişer savurur; duvardan sekip bir daha gelir. Kanatları durunca üstüne bas!', tauntEn: 'It dives twice and shakes the ground; flings sacks in pairs; bounces off the wall and charges again. Stomp it when its sails stop turning!' },
  rize: { name: 'Çay Semaveri', nameEn: 'The Tea Samovar', hp: 4, moves: ['hop', 'throw', 'charge'], speed: 1.1, tier: 2, w: 22, h: 26, taunt: 'Fokurdayıp sıçrar, sıcak çay damlası savurur, sonra üstüne yürür. Dört kez sıçrar, gideceğin yere iner. Gideceğin yere nişan alır. Buharı kesilip soluklanınca üstüne bas!', tauntEn: 'It bubbles and hops, flings hot drops of tea, then charges. It hops four times and lands where you are heading. It aims where you are heading. Stomp it when its steam runs out and it stops for breath!' },
  artvin: { name: 'Yayla Boğası', nameEn: 'The Highland Bull', hp: 4, moves: ['charge', 'hop', 'charge'], speed: 1.2, tier: 3, w: 26, h: 24, taunt: 'Toynağını yere vurup toslar, sıçrar, yine toslar. Duvardan sekip bir daha toslar. Her inişte şok dalgası yollar: üstünden atla. Boynuzu taşa saplanıp soluklanınca üstüne bas!', tauntEn: 'It paws the ground and charges, leaps, then charges again. It bounces off the wall and charges again. Every landing sends a shockwave: jump over it. Stomp it when its horns get stuck in the rock and it stops for breath!' },
  kars: { name: 'Kars Kazı', nameEn: 'The Kars Goose', hp: 4, moves: ['charge', 'dive', 'hop'], speed: 1.2, tier: 3, w: 22, h: 24, taunt: 'Kanat çırpıp toslar, havalanıp dalar, sonra sıçrar. Duvardan sekip bir daha toslar. İki kez dalar. Tüyleri kabarıp soluklanınca üstüne bas!', tauntEn: 'It flaps and charges, takes off and dives, then hops. It bounces off the wall and charges again. It dives twice. Stomp it when its feathers puff up and it stops for breath!' },
  bitlis: { name: 'Nemrut Lav Taşı', nameEn: 'The Nemrut Lava Rock', hp: 4, moves: ['burrow', 'throw', 'hop'], speed: 1.2, tier: 3, w: 22, h: 22, taunt: 'Yerin altından çıkıp kızgın taş savurur, sonra sıçrar. Önce sahte kabarır, başka yerden çıkar. İkişer savurur; alçak olanın üstünden atla. Soğuyup kararınca üstüne bas!', tauntEn: 'It bursts out of the ground, flings red-hot stones, then hops. It fakes one mound and bursts from another. It throws in pairs; jump over the low one. Stomp it when it cools and turns dark!' },
  giresun: { name: 'Ada Karabatağı', nameEn: 'The Island Cormorant', hp: 4, moves: ['dive', 'hop', 'dive'], speed: 1.1, tier: 2, w: 24, h: 22, taunt: 'Kayalıktan havalanıp dalar, sahilde sıçrar, yine dalar. Dalınca iki yana şok dalgası yollar. Dört kez sıçrar, gideceğin yere iner. Kanatları ıslanıp soluklanınca üstüne bas!', tauntEn: 'It takes off from the rocks and dives, hops along the shore, then dives again. Its dive sends a shockwave both ways. It hops four times and lands where you are heading. Stomp it when its wings get soaked and it stops for breath!' },
  tokat: { name: 'Yazma Kalıbı', nameEn: 'The Print Block', hp: 4, moves: ['hop', 'charge', 'throw'], speed: 1.2, tier: 3, w: 24, h: 24, taunt: 'Kumaşa basar gibi sıçrar, inişte yer sarsılır; sonra toslar ve boya damlası savurur. Her inişte şok dalgası yollar: üstünden atla. Duvardan sekip bir daha toslar. Boyası kuruyup soluklanınca üstüne bas!', tauntEn: 'It hops as if stamping cloth and the ground shakes when it lands; then it charges and flings drops of dye. Every landing sends a shockwave: jump over it. It bounces off the wall and charges again. Stomp it when its dye dries and it stops for breath!' },
  denizli: { name: 'Denizli Horozu', nameEn: 'The Denizli Rooster', hp: 5, moves: ['charge', 'hop', 'dive', 'throw'], speed: 1.25, tier: 3, w: 24, h: 28, taunt: 'Uzun uzun ötüp toslar, kanat çırpıp sıçrar, havadan dalar, tüy savurur; duvardan sekip yine gelir. Sesi kısılıp soluklanınca üstüne bas!', tauntEn: 'It crows long and loud and charges, flaps and hops, dives from the air and flings feathers; it bounces off the wall and comes again. Stomp it when its voice gives out and it stops for breath!' },
  zonguldak: { name: 'Kömür Devi', nameEn: 'The Coal Giant', hp: 5, moves: ['burrow', 'charge', 'throw', 'hop'], speed: 1.15, tier: 3, w: 26, h: 28, taunt: 'Kömür damarından çıkıp iki yana parça savurur, vagon gibi toslar, kömür atar, gittiğin yere sıçrar. Duvardan sekip yine gelir. Tozu çöküp soluklanınca tepesine bas!', tauntEn: 'It bursts from the coal seam and flings chunks both ways, charges like a mine cart, hurls coal and leaps to where you are heading. It bounces off the wall and comes again. Stomp its top when the dust settles and it stops for breath!' },
  balikesir: { name: 'Manyas Pelikanı', nameEn: 'The Manyas Pelican', hp: 5, moves: ['dive', 'throw', 'hop', 'dive'], speed: 1.15, tier: 3, w: 26, h: 26, taunt: 'Kuşcenneti’nin pelikanı süzülür: gölgesi düşünce iki kez dalar, inişte iki yana şok dalgası yollar; kesesinden balık savurur, hem durduğun yere hem gideceğin yere; sonra sıçrar. Kanatları ıslanıp soluklanınca sırtına bas!', tauntEn: 'The pelican of Kuşcenneti glides: when its shadow falls it dives twice and sends a shockwave both ways on landing; it flings fish from its pouch at where you stand and where you are heading; then it hops. Stomp its back when its wings get soaked and it stops for breath!' },
  adiyaman: { name: 'Nemrut’un Taş Kartalı', nameEn: 'The Stone Eagle of Nemrut', hp: 4, moves: ['dive', 'hop', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Tümülüsün taş kartalı önce havalanır, gideceğin yere dalar; sonra ağır taş bedeniyle sıçrar, inişte şok dalgası yollar: üstünden atla. En sonda kanatlarını açıp toslar. Taş yorulunca başına bas!', tauntEn: 'The stone eagle of the tumulus first takes off and dives at where you are heading; then it hops on its heavy stone body, sending a shockwave on landing: jump over it. Last, it spreads its wings and charges. Stomp its head when the stone tires!' },
  kastamonu: { name: 'Taşköprü Sarımsağı', nameEn: 'The Taşköprü Garlic', hp: 5, moves: ['burrow', 'throw', 'charge'], speed: 1.1, tier: 3, w: 24, h: 26, taunt: 'Tarladan kopan dev sarımsak toprağa dalar, ayağının altından fırlar: titreyen yerden kaç. Sonra diş diş sarımsak atar, durduğun ve gideceğin yere. En sonda yuvarlanıp toslar, duvardan sekip bir daha gelir. Kokusu bitip soluklanınca tepesine bas!', tauntEn: 'The giant garlic torn from its field dives into the soil and bursts out under your feet: run from the trembling ground. Then it throws clove after clove at where you stand and where you are heading. Last, it rolls and charges, bouncing off the wall to come again. Stomp its top when its smell runs out and it stops for breath!' },
  bingol: { name: 'Bal Hırsızı Ayı', nameEn: 'The Honey-Thief Bear', hp: 5, moves: ['throw', 'hop', 'charge'], speed: 1.1, tier: 3, w: 24, h: 24, taunt: 'Kovanı soyan boz ayı önce petek fırlatır, hem durduğun yere hem gideceğin yere; sonra ağır ağır sıçrar, her inişte yer sarsılır ve şok dalgası yollar: üstünden atla. En sonda toslar, duvardan sekip bir daha gelir. Bala doyup soluklanınca sırtına bas!', tauntEn: 'The brown bear that robbed the hive first hurls honeycomb at where you stand and where you are heading; then it hops heavily, every landing shaking the ground and sending a shockwave: jump over it. Last, it charges, bouncing off the wall to come again. Stomp its back when it has eaten its fill and stops for breath!' },
  afyon: { name: 'Hamamcı Teyze', nameEn: 'The Bathhouse Auntie', hp: 5, moves: ['charge', 'throw', 'hop', 'charge'], speed: 1.2, tier: 3, w: 24, h: 30, taunt: 'Hamamcı teyze kesesini eline almış: sabunlu mermerde kayarak toslar, duvardan sekip bir daha gelir; sabun köpüğü savurur, hem durduğun yere hem gideceğin yere; tas tas su döküp sıçrar, her inişte şok dalgası yollar. Nefesi kesilip soluklanınca tepesine bas!', tauntEn: 'The bathhouse auntie has her scrubbing mitt on: she slides into a charge across the soapy marble and bounces off the wall to come again; she flings soap suds at where you stand and where you are heading; she hops, splashing bowls of water, and every landing sends a shockwave. Stomp her top when she runs out of breath and stops to rest!' },
  elazig: { name: 'Buz Devi', nameEn: 'The Ice Giant', hp: 5, moves: ['burrow', 'charge', 'throw', 'hop'], speed: 1.2, tier: 3, w: 26, h: 30, taunt: 'Buzluk Mağarası’nın devi buzdan çıkar: önce sahte kabarır, başka yerden çıkıp iki yana buz savurur; sonra toslar, duvardan sekip yine gelir; sarkıt fırlatır, gideceğin yere de; her inişte şok dalgası yollar. Eriyip soluklanınca tepesine bas!', tauntEn: 'The giant of Buzluk Cave bursts out of the ice: it fakes one mound, bursts from another and flings ice both ways; then it charges, bouncing off the wall to come again; it hurls icicles, at where you are heading too; every landing sends a shockwave. Stomp its top when it melts and stops for breath!' },
  aydin: { name: 'Didim Medusası', nameEn: 'The Medusa of Didyma', hp: 5, moves: ['dive', 'throw', 'hop'], speed: 1.2, tier: 3, w: 26, h: 30, taunt: 'Yılan saçları titreyince gökten iki kez dalar, inişte iki yana şok dalgası yollar; yılan başlarını hem durduğun yere hem gideceğin yere fırlatır, sıçrayıp inerken yine dalga gönderir. Taşlaşıp soluklanınca tepesine bas!', tauntEn: 'When her snake hair trembles she dives twice from the air and sends a shock wave both ways on landing; she flings snake heads at where you stand and where you are heading, and sends waves again as she leaps down. Stomp her top when she turns to stone and stops for breath!' },
  mersin: { name: 'Kızkalesi Yılanı', nameEn: 'The Kızkalesi Snake', hp: 4, moves: ['burrow', 'throw', 'charge'], speed: 1.1, tier: 2, w: 24, h: 24, taunt: 'Kızkalesi’nin yılanı meyve sepetinden süzülür: kumdan çıkıp iki yana savurur, üzüm tanelerini gideceğin yere atar, sonra kayarak toslar, daha çabuk gelir. Kıvrılıp soluklanınca başına bas!', tauntEn: 'The snake of Kızkalesi slips out of the fruit basket: it bursts from the sand and flings both ways, throws grapes where you are heading, then slithers into a charge, sooner each time. Stomp its head when it coils up for breath!' },
  karabuk: { name: 'Dev Çekiç', nameEn: 'The Giant Hammer', hp: 4, moves: ['hop', 'charge', 'throw'], speed: 1.2, tier: 3, w: 24, h: 24, taunt: 'Haddehanenin kızgın çekici gibi sıçrar, inişte yer sarsılır ve şok dalgası yollar: üstünden atla. Sonra toslar, duvardan sekip bir daha gelir; en sonunda kıvılcım savurur, bir kısmı gittiğin yere gelir. Soğuyup soluklanınca üstüne bas!', tauntEn: 'It hops like the red-hot hammer of the rolling mill; every landing shakes the ground and sends a shockwave: jump over it. Then it charges, bouncing off the wall to come again, and finally flings sparks, some of them where you are heading. Stomp it when it cools and stops for breath!' },
  agri: { name: 'Ağrı Kartopu', nameEn: 'The Ağrı Snowball', hp: 5, moves: ['dive', 'charge', 'hop'], speed: 1.25, tier: 3, w: 24, h: 24, taunt: 'Yamaçtan havalanıp dalar, yuvarlanarak toslar, sonra sıçrar. Erimeye başlayıp soluklanınca üstüne bas!', tauntEn: 'It leaps off the slope and dives, rolls into a charge, then hops. Stomp it when it starts to melt and stops for breath!' },
  bayburt: { name: 'Tepegöz', nameEn: 'Tepegöz the Cyclops', hp: 5, moves: ['charge', 'hop', 'throw', 'dive', 'burrow'], speed: 1.2, tier: 3, w: 26, h: 28, taunt: 'Dede Korkut’un devi her canında başka oyun oynar ve hiçbirini bir kez yapmaz: seker, döner, yeniden dalar. Gözü dönünce üstüne bas!', tauntEn: 'Dede Korkut’s giant changes its game with every heart and never does a thing just once: it bounces back, turns, dives again. Stomp it when its eye spins!' },
  kutahya: { name: 'Lale Desenli Vazo', nameEn: 'The Tulip Vase', hp: 4, moves: ['throw', 'charge', 'hop'], speed: 1.1, tier: 2, w: 24, h: 28, taunt: 'Çini fırınından çıkan dev vazo titreyince çini kırıkları atar: durduğun yere değil, gideceğin yere nişan alır, adımını değiştir. Sonra yan yatıp yuvarlanır, toslar. En sonda dört kez sıçrar, inişte yer sarsılır: havadayken altından çekil. Duvara çarpıp ya da sıçrayıp sersemleyince ağzına bas!', tauntEn: 'The giant vase from the tile kiln shakes, then throws tile shards: it aims at where you are heading, not where you stand, so change your step. Then it tips over, rolls and charges. Last it hops four times and the ground shakes on each landing: slip out from under it while it is in the air. When it hits the wall or gets dizzy from hopping, stomp its rim!' },
  samsun: { name: 'Delta Mandası', nameEn: 'The Delta Buffalo', hp: 5, moves: ['burrow', 'charge', 'throw'], speed: 1.15, tier: 3, w: 28, h: 24, taunt: 'Kızılırmak deltasının mandası çamura dalar: önce bir yerde sahte kabarır, sonra yanındaki çamur titrer ve oradan fırlar. Titreyen yerden kaç. Sonra boynuzlarını indirip toslar, duvardan sekip bir daha gelir. En sonda çamur topu atar, durduğun ve gideceğin yere; yüksek gelenin altından koş, alçağın üstünden atla. Soluk soluğa kalınca sırtına bas!', tauntEn: 'The buffalo of the Kızılırmak delta dives into the mud: first a fake bulge, then the mud trembles nearby and it bursts out there. Run from the trembling ground. Then it lowers its horns and charges, bouncing off the wall to come again. Last it throws mud balls at where you stand and where you are heading; run under the high ones, jump over the low ones. Stomp its back when it is out of breath!' },
  isparta: { name: 'Gül Kazanı', nameEn: 'The Rose Still', hp: 4, moves: ['hop', 'throw', 'charge'], speed: 1.05, tier: 2, w: 24, h: 26, taunt: 'Gül yağının bakır kazanı fokurdar: sıçrar, gül yaprağı savurur, sonra yan yatıp yuvarlanır. Dört kez sıçrar, gideceğin yere iner. Gideceğin yere nişan alır. Daha çabuk toslar. Buharı bitip soluklanınca kapağına bas!', tauntEn: 'The copper still for rose oil bubbles over: it hops, flings rose petals, then tips over and rolls. It hops four times and lands where you are heading. It aims where you are heading. It charges sooner. Stomp its lid when its steam runs out and it stops for breath!' },
  kahramanmaras: { name: 'Dövme Dondurma', nameEn: 'The Pounded Ice Cream', hp: 4, moves: ['charge', 'throw', 'hop'], speed: 1.05, tier: 2, w: 22, h: 28, taunt: 'Dondurmacının külahından kaçan dövme dondurma uzar uzar: önce kayarak toslar, sonra dondurma topu fırlatır, en sonda zıplar. Daha çabuk toslar. Gideceğin yere nişan alır. Dört kez sıçrar, gideceğin yere iner. Erimeye başlayıp soluklanınca tepesine bas!', tauntEn: 'The pounded ice cream has escaped the vendor’s cone and stretches and stretches: first it slides into a charge, then it throws scoops, last it hops. It charges sooner. It aims where you are heading. It hops four times and lands where you are heading. Stomp its top when it starts to melt and stops for breath!' },
  manisa: { name: 'Lidya Sikkesi', nameEn: 'The Lydian Coin', hp: 4, moves: ['charge', 'throw', 'hop'], speed: 1.05, tier: 2, w: 24, h: 24, taunt: 'Dünyanın ilk sikkelerinden biri uyanmış: önce parlayıp yuvarlanarak toslar, daha çabuk gelir. Sonra küçük sikkeler fırlatır, gideceğin yere nişan alır. En sonda dört kez seker, gideceğin yere iner. Yan yatıp sallanınca aslanlı yüzüne bas!', tauntEn: 'One of the world’s first coins has woken: first it glints and rolls into a charge, sooner each time. Then it flings small coins, aiming where you are heading. Last it bounces four times, landing where you are heading. Stomp its lion face when it tips over and wobbles!' },
  bolu: { name: 'Kırat', nameEn: 'Kırat the Grey Steed', hp: 5, moves: ['charge', 'hop', 'dive'], speed: 1.2, tier: 3, w: 28, h: 26, taunt: 'Köroğlu’nun efsanevi atı kişneyip toslar, duvardan sekip bir daha gelir. Sonra gittiğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. En sonda havalanır, gölgesi düşünce iki kez dalar. Soluk soluğa kalıp başını eğince sırtına bas!', tauntEn: 'Köroğlu’s legendary steed neighs and charges, bouncing off the wall to come again. Then it leaps to where you are heading and every landing sends a shockwave: jump over it. Last it takes to the air and dives twice when its shadow falls. Stomp its back when it is out of breath and lowers its head!' },
  erzincan: { name: 'Tulum Peyniri', nameEn: 'The Tulum Cheese', hp: 5, moves: ['hop', 'throw', 'charge'], speed: 1.05, tier: 3, w: 26, h: 24, taunt: 'Keçi derisinden tulum şişip zıplar: gittiğin yere sıçrar, her inişte şok dalgası yollar, üstünden atla. Sonra peynir parçası savurur, hem durduğun hem gideceğin yere; yüksek gelenin altından koş, alçağın üstünden atla. En sonda yuvarlanıp toslar, duvardan sekip bir daha gelir. Söner gibi büzülüp soluklanınca tepesine bas!', tauntEn: 'The goatskin tulum puffs up and bounces: it leaps to where you are heading and every landing sends a shockwave, so jump over it. Then it flings chunks of cheese at where you stand and where you are heading; run under the high ones, jump over the low ones. Last it rolls into a charge, bouncing off the wall to come again. Stomp its top when it sags and stops for breath!' },
  tekirdag: { name: 'Tekirdağ Köftesi', nameEn: 'The Tekirdağ Köfte', hp: 4, moves: ['charge', 'throw', 'hop'], speed: 1.05, tier: 2, w: 24, h: 18, taunt: 'Közden fırlayan dev köfte cızırdayıp yuvarlanır, toslar; her seferinde daha çabuk gelir. Sonra kızgın biber savurur, gideceğin yere nişan alır. En sonda dört kez seker, gideceğin yere iner. Soğuyup buharı kesilince üstüne bas!', tauntEn: 'A giant köfte leaps off the coals, sizzles and rolls into a charge, sooner each time. Then it flings hot peppers, aiming where you are heading. Last it bounces four times, landing where you are heading. Stomp it when it cools and its steam stops!' },
  gumushane: { name: 'Maden Vagonu', nameEn: 'The Mine Cart', hp: 5, moves: ['charge', 'throw', 'hop'], speed: 1.05, tier: 3, w: 28, h: 22, taunt: 'Eski gümüş madeninin vagonu raydan çıkmış: gıcırdayıp toslar, duvardan sekip bir daha gelir. Sonra gümüş cevheri savurur, hem durduğun hem gideceğin yere; yüksek gelenin altından koş, alçağın üstünden atla. En sonda sıçrar, her inişte şok dalgası yollar: üstünden atla. Tekerleği dönmez olup soluklanınca üstüne bas!', tauntEn: 'The cart of the old silver mine has jumped its rails: it creaks and charges, bouncing off the wall to come again. Then it flings silver ore at where you stand and where you are heading; run under the high ones, jump over the low ones. Last it leaps and every landing sends a shockwave: jump over it. Stomp it when its wheels stop turning and it catches its breath!' },
  tunceli: { name: 'Munzur Dağ Keçisi', nameEn: 'The Munzur Wild Goat', hp: 5, moves: ['hop', 'charge', 'dive'], speed: 1.2, tier: 3, w: 26, h: 26, taunt: 'Munzur’un kayalarında doğan yaban keçisi gittiğin yere sıçrar, her inişte şok dalgası yollar: üstünden atla. Sonra boynuzlarını indirip toslar, duvardan sekip bir daha gelir. En sonda kayadan havalanır, gölgesi düşünce iki kez dalar. Soluk soluğa kalıp başını eğince sırtına bas!', tauntEn: 'The wild goat born on the rocks of Munzur leaps to where you are heading and every landing sends a shockwave: jump over it. Then it lowers its horns and charges, bouncing off the wall to come again. Last it springs from the rock and dives twice when its shadow falls. Stomp its back when it is out of breath and lowers its head!' },
  burdur: { name: 'Sagalassos Taş Aslanı', nameEn: 'The Stone Lion of Sagalassos', hp: 3, moves: ['charge', 'hop'], speed: 0.9, tier: 1, w: 26, h: 24, taunt: 'Antik çeşmenin taş aslanı yerinden kalkmış: kükreyip ağır ağır toslar. Sonra sıçrar, indiği yeri sarsar. Duvara çarpıp ya da yorulup yere çöküp soluklanınca yelesine bas!', tauntEn: 'The stone lion of the ancient fountain has left its plinth: it roars and charges slowly. Then it leaps and shakes the ground where it lands. When it hits the wall or slumps down to catch its breath, stomp its mane!' },
  aksaray: { name: 'Kervan Devesi', nameEn: 'The Caravan Camel', hp: 4, moves: ['charge', 'throw', 'hop'], speed: 1.05, tier: 2, w: 28, h: 26, taunt: 'Sultanhanı’nın kervanından kopan deve inatla toslar, her seferinde daha çabuk gelir. Sonra heybesinden tuz kesesi savurur, gideceğin yere nişan alır. En sonda dört kez seker, gideceğin yere iner. Çöküp soluklanınca hörgücüne bas!', tauntEn: 'A camel broken loose from the Sultanhanı caravan charges stubbornly, sooner each time. Then it flings salt sacks from its saddlebag, aiming where you are heading. Last it bounces four times, landing where you are heading. Stomp its hump when it kneels to catch its breath!' },
  hakkari: { name: 'Ters Lale', nameEn: 'The Upside-Down Tulip', hp: 5, moves: ['dive', 'throw', 'hop'], speed: 1.1, tier: 3, w: 24, h: 28, taunt: 'Cilo’nun yamacında açan dev ters lale uyanmış: önce havalanır, gölgesi düşünce iki kez dalar, inişte şok dalgası yollar: üstünden atla. Sonra çiçeğinden gözyaşı damlaları savurur, hem durduğun hem gideceğin yere. En sonda sıçrar, her inişte yer sarsılır. Boynunu büküp soluklanınca taç yapraklarına bas!', tauntEn: 'The giant upside-down tulip on the slopes of Cilo has woken: first it rises and dives twice when its shadow falls, sending a shockwave on landing: jump over it. Then it sheds teardrops from its bloom at where you stand and where you are heading. Last it leaps and every landing shakes the ground. Stomp its petals when it bows its head to catch its breath!' },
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
  home: { x: number; y: number }
}

/** Boss dünyadan yalnız bunları ister: oyuncu, mermi listesi, olay kuyruğu. */
export interface BossHost {
  player: Box & { vx: number; vy: number; dead: boolean; dashTime: number }
  projectiles: Projectile[]
  events: GameEvent[]
  /** oyuncunun bu adımdan önceki ayak hizası: üstten mi geldi */
  prevFeet?: number
}

export const BOSS = {
  intro: 1.3,
  hurt: 0.9,
  /** yorgunluk süreleri (saniye): oyuncunun yanaşıp basması için pay */
  tired: { charge: 1.8, dive: 1.7, hop: 1.8, burrow: 1.6, throw: 2.0 },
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

export function makeBoss(def: BossDef, x: number, floor: number, min: number, max: number): Boss {
  const hx = Math.min(max, Math.max(min, x))
  return { def, x: hx, y: floor - def.h, w: def.w, h: def.h, hp: def.hp, state: 'sleep', move: def.moves[0], timer: 0, dir: -1, vx: 0, vy: 0, n: 0, tx: hx, t: 0, min, max, floor, hidden: def.moves[0] === 'burrow', home: { x: hx, y: floor - def.h }, still: 0 }
}

export function resetBoss(b: Boss) {
  Object.assign(b, makeBoss(b.def, b.home.x, b.floor, b.min, b.max))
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
const pace = (b: Boss) => b.def.speed * (1 + 0.1 * lost(b))
/** son can öfkesi (kademe 2-3): hamleler arası bekleme kısalır; işaret ve yorgunluk kısalmaz */
/** öfke: kademe 2-3'te son iki canda (üç canlıda son canda) hamleler arası bekleme kısalır */
const rageAt = (b: Boss) => (b.def.hp - (b.def.bonus ?? 0) >= 4 ? 2 : 1)
const rush = (b: Boss) => (b.def.tier > 1 && b.hp <= rageAt(b) ? 1.25 : 1)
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

function begin(b: Boss, host: BossHost) {
  b.move = b.def.moves[(b.def.hp - b.hp) % b.def.moves.length]
  b.n = 0
  b.still = 0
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
  }
}

function tire(b: Boss) {
  b.state = 'tired'
  b.timer = BOSS.tired[b.move] / (1 + 0.06 * lost(b))
  if (b.def.tier > 1) b.timer = Math.max(BOSS.tiredMin, b.timer)
  b.span = b.timer
  b.vx = 0
  b.vy = 0
  b.y = b.floor - b.h
}

/** atış türünün uçuş süresi: yakında sabit, uzakta yatay hız sınırını aşmasın diye uzar */
function airFor(b: Boss, cx: number, low: boolean) {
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
function lob(b: Boss, host: BossHost): number {
  const p = host.player
  const here = p.x + p.w / 2
  const low = b.def.tier === 3 && b.n % 2 === 1
  const there = aim(b, host, low)
  let air: number
  if (b.def.tier === 3) {
    air = lobAt(b, host, here, low)
    // duran oyuncuda ikisi aynı yere düşerdi: tek mermi yeter
    if (Math.abs(there - here) > 12) air = Math.max(air, lobAt(b, host, there, low))
  } else air = lobAt(b, host, there, false)
  host.events.push({ type: 'shoot' })
  // uzak hedef yüzünden fazladan uçuş süresi (yakında 0)
  return air - (low ? BOSS.lowAir : BOSS.lobAir)
}

/** saldırıda (işaret ya da saldırı, görünür) */
const busy = (o: Boss | null | undefined) => !!o && !o.hidden && (o.state === 'warn' || o.state === 'attack')

/**
 * `rival`: aynı arenadaki öbür boss (Çifte Boss Rush, Co-op Boss Kapışması). Biri işaret verip saldırırken öbürü yeni hamleye
 * başlamaz, en çok `BOSS.turnWait` sn sırasını bekler (30 Kasım 2026: atışlar arenanın her yerine varınca iki boss'un mermisi
 * üst üste biniyor, kaçışsız örüntü doğuyordu). Bekleyen boss olduğu durumda kalır (yorgunsa basılır).
 */
export function updateBoss(b: Boss, host: BossHost, dt: number, rival?: Boss | null) {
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
    case 'hurt':
      b.timer -= dt
      if (b.timer <= 0 && (!busy(rival) || b.timer <= -BOSS.turnWait)) begin(b, host)
      return
    case 'tired':
      b.timer -= dt
      if (b.timer <= 0 && (!busy(rival) || b.timer <= -BOSS.turnWait)) begin(b, host)
      return
    case 'down':
      // yenildikten sonra geçen süre: çizim veda sahnesini buna göre oynatır
      b.timer += dt
      return
  }
  if (p.dead) return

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
        b.dir = pcx > bcx() ? 1 : -1
        b.timer -= dt
        if (b.timer <= 0) {
          const extra = lob(b, host)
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
  }
}

/** Oyuncuyla temas: 'hit' boss can kaybetti (oyuncu sektirilir), 'kill' oyuncu yandı, null temas yok. */
export function touchBoss(b: Boss, host: BossHost): 'hit' | 'kill' | null {
  const p = host.player
  if (b.hidden || b.state === 'sleep' || b.state === 'intro' || b.state === 'hurt' || b.state === 'down') return null
  const hit = p.x + 1 < b.x + b.w && p.x + p.w - 1 > b.x && p.y + 1 < b.y + b.h && p.y + p.h - 1 > b.y
  if (!hit) return null
  if (b.state !== 'tired') return 'kill'
  // yorgunken zararsız: üstüne basış ya da dash can götürür. Basış cömert sayılır: üstten geldiysen (önceki adımda
  // ayaklar tepenin üstündeydi) ya da ayakların gövdenin üst yarısında ve yükselmiyorsan
  const feet = p.y + p.h
  const fromAbove = host.prevFeet !== undefined && host.prevFeet <= b.y + 4 && p.vy > -150
  const stomp = fromAbove || (p.vy >= -30 && feet - b.y < Math.max(10, b.h * 0.5))
  if (!stomp && p.dashTime <= 0) return null
  b.hp--
  const x = b.x + b.w / 2
  if (b.hp <= 0) {
    b.state = 'down'
    b.timer = 0
    b.y = b.floor - b.h
    host.events.push({ type: 'bossDown', x, y: b.y })
  } else {
    b.state = 'hurt'
    b.timer = BOSS.hurt
    host.events.push({ type: 'bossHit', x, y: b.y, hp: b.hp })
    if (b.def.tier > 1 && b.hp === rageAt(b)) {
      // öfke anı: vurulup sarsıldığı sırada "Öfkelendi!" (zorlaşacağı önceden görünür; süreler değişmez)
      host.events.push({ type: 'bossRage', x, y: b.y })
    }
  }
  return 'hit'
}
