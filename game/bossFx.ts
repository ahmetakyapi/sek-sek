/**
 * Boss atışlarının ve işaretlerinin çizimi, ekran çözünürlüğünde (5 Aralık 2026, kullanıcı: atışlar çok daha iyi olsun).
 * Eskiden mermiler ön tamponda piksel top olarak çiziliyordu; artık boyalı vektör: arkasında hızından türeyen iz, yumuşak
 * hale, dönen küçük parıltı. Düşeceği yerde büyüyen gölge, işaret anında yerde okunur hedef halkası (atış, yağmur, üçlü
 * atış) ve yer dalgasından önce iki yana açılan oklar. Hepsi saate ve konuma bağlı (kare başına rastgelelik yok), mermi başına
 * birkaç dolgu: bütçe ön tampon topuyla aynı düzeyde. Kural ve temas değişmez; yalnız çizim.
 * İkinci adım (5 Aralık 2026, görsel revizyon): mermi üç katmanda okunur: iz (yolunu izleyen, kuyruğa doğru incelen şerit),
 * hale (şehir rengi ne olursa olsun tehlike kırmızısı halka: düşmandaki kırmızı haleyle aynı dil) ve çekirdek (hacimli, dönen
 * ayrıntı). Yerdeki hedefte dıştan içe daralan halka "buraya düşecek" der; yağmur sütununda aşağı akan oklar.
 */
import { BOSS, airFor, bossRounds, bossShadow, bossZone, platePoints, skipRope, squeezeCurtains, swipeReach, swipeSlam, type Boss } from './boss'
import { cbc } from './colorBlind'
import type { Projectile } from './sim'
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D

/** şehre özgü mermi rengi [dolgu, ayrıntı]: yoksa şehrin vurgu rengi */
const SHOT: Partial<Record<CityKey, [string, string]>> = {
  // Patlayan Kardan Adam maytap kıvılcımı; Gece Rakunu ezik teneke kutu; Dev Balon Balığı dikeni; Fener Ustası Tarsiyer kâğıt feneri;
  // Yedi Başlı Naga kumtaşı parçası; Adana Biberi kor tohum
  zurih: ['#ff8a2a', '#fff0a8'],
  toronto: ['#9aa4ae', '#e0483a'],
  osaka: ['#f2e2b8', '#d8483a'],
  manila: ['#f0506a', '#ffe07a'],
  siemreap: ['#b89468', '#7a8a4a'],
  // Eğik Çan tunç ses dalgası; Dev Fındıkkıran cevizi; Çiçekli Saat sardunya çiçeği
  pisa: ['#d8a24a', '#fff0b8'],
  nurnberg: ['#b07a44', '#f2d49a'],
  cenevre: ['#ee5a78', '#ffe48a'],
  // Mosaic Dog: a ball of blue and gold tesserae; Celtic Harp: a green note with gold; Falla Puppet: firework; Lock Mule: lamp-lit steel; Sulphur Pheasant: hot spring drop
  napoli: ['#2f6ea8', '#f2c84a'],
  dublin: ['#2f8a5e', '#f2cc62'],
  valensiya: ['#e8443e', '#ffe27a'],
  panama: ['#8a94a4', '#ffc23a'],
  tiflis: ['#e8c23e', '#fff4c0'],
  // Tar Mammoth: violet-black tar bead; Ice Goalie: a chip of rink ice; Bubbling Cauldron: chilli oil drop; Shadow Puppet: lamplit leather; Rhinoceros Beetle: bark and sap
  losangeles: ['#3a2c48', '#c09ae0'],
  montreal: ['#a8dcf4', '#ffffff'],
  chongqing: ['#e4341c', '#ffc050'],
  yogyakarta: ['#5c3850', '#ffd070'],
  kualalumpur: ['#7a5234', '#d8e85c'],
  // Mossback Troll: snowball with a moss crumb; Painted-Eye Boat: sea spray with boat yellow; Clockwork Jester: brass and bell red; Spa Cup: hot spring water, steam white
  oslo: ['#f4f8ff', '#7ca84c'],
  valletta: ['#3c98cc', '#ffd84a'],
  bern: ['#ecb848', '#d8403c'],
  karlovyvary: ['#e8a06c', '#fff8ec'],
  // Painter Frog: a glob of pink wall paint
  guanajuato: ['#f0608c', '#ffe48c'],
  // Log Beaver: a cut billet, pale wood in dark bark
  ushuaia: ['#8c5440', '#f0cc94'],
  // Ice Lantern Carp: a snowball with a spark in it
  harbin: ['#dcf2fc', '#ffb450'],
  // Giant Paper Umbrella: a drop of red paint with a gold sheen
  chiangmai: ['#e0503c', '#ffd070'],
  // Eight-Armed Captain: a beach ball in coral and cream; Arch Warden: a round tenelija stone, moss on it; Long-Necked Swan: a lace bobbin's thread ball
  selanik: ['#f0645c', '#fff4dc'],
  mostar: ['#e0c494', '#6cac74'],
  brugge: ['#f8ecd8', '#d8a43c'],
  // Marble Inlay Elephant: a marble ball with a red stone flower
  agra: ['#f0e4d4', '#d04c34'],
  // Sinkhole Crocodile: well water; Fog-Gathering Flower: a heavy drop of mist; Wind-Up Roadrunner: a brass cog
  merida: ['#3cbcc0', '#d8fff0'],
  bogota: ['#a8d4d8', '#f4fcf0'],
  albuquerque: ['#e8b040', '#fff0b4'],
  // Incense Takin: a chip of slate with gold; Clockwork Nightingale: falling ruby glass; Reel Projector: a film can; Mochi Mortar: a floury green lump
  paro: ['#7c8898', '#f8cc6c'],
  siraz: ['#e0486c', '#a4f0e4'],
  mumbai: ['#a898b0', '#ffe49c'],
  nara: ['#a4cc78', '#fcfce8'],
  // Painted Oxcart Wheel: a burlap coffee sack
  sanjose: ['#c89058', '#fff0c8'],
  // Empty Spacesuit: glowing meteorite; Rusty Locomotive: salt lump with rust; Line Hummingbird: pebble and pale soil
  houston: ['#6a5a78', '#ffb05a'],
  uyuni: ['#f6eef4', '#c8583a'],
  nazca: ['#a8563a', '#fbe0a8'],
  // Mud Volcano: grey mud clot; Terracotta Sentinel: clay shard; Gold-Leaf Armor: leaf flake; Nine-Colored Deer: malachite and lapis paint
  baku: ['#74727c', '#d8d2c4'],
  sian: ['#b4603c', '#f4c084'],
  kanazawa: ['#f0c44a', '#fff4c0'],
  dunhuang: ['#2cb09a', '#f4d070'],
  adana: ['#e83a1e', '#ffd86a'],
  zonguldak: ['#2a2630', '#f2a12e'],
  // Yeti kar kütlesi (beyaz, buz mavisi iz); Kum Akrebi kum topu (kızıl kum, altın)
  kathmandu: ['#f4f8ff', '#a8d4ee'],
  // Carnival Snowman snowballs (white, carnival-red trace)
  quebec: ['#f6fbff', '#d8403a'],
  // Çini Simurg tile shards and feathers (Isfahan turquoise, lapis gold line)
  isfahan: ['#2fb4c4', '#e8c25a'],
  petra: ['#e0b070', '#9a5a2a'],
  // Altın Kaplumbağa lotus tomurcuğu fırlatır (pembe tomurcuk, altın uç)
  hanoi: ['#f08aa8', '#f6d060'],
  // Çöl Şahini tüy fırlatır (kum rengi tüy, altın uç)
  dubai: ['#d9b27a', '#fff0c8'],
  // Wawel Ejderi ateş topu (kızıl turuncu, altın iz)
  krakov: ['#ff7a2a', '#ffd86a'],
  // Çeşme Maskaronu su topu (Adriyatik mavisi, köpük); Dev Seta spor topu (ocak toz, açık krem)
  dubrovnik: ['#5cc0ec', '#e8fbff'],
  // Kurşun Asker oyuncak güllesi (kırmızı-altın top); Kale İguanası mango çekirdeği (kahve, sarı lif);
  // Liman Pelikanı balığı (gümüş mavi, beyaz)
  kopenhag: ['#d8382e', '#f6d060'],
  cartagena: ['#7a4a22', '#e8c040'],
  valparaiso: ['#a8c4d8', '#f2f6fa'],
  sevilla: ['#d8a45c', '#f6e6b8'],
  aksaray: ['#efe4cc', '#b8302e'],
  hakkari: ['#9fd8f2', '#e8f8ff'],
  // Su Çarkı kova suyu (mavi damla); Kanatlı Denizatı inci (sedef); Yaban Keçisi karlı kaya (gri, tepesi kar); Büryan Kuyusu köz
  sakarya: ['#9fd8f2', '#e8f8ff'],
  usak: ['#f8f2e6', '#c8b8a4'],
  nigde: ['#8a8494', '#f4f8ff'],
  siirt: ['#3a2420', '#ff7a2a'],
  // Raman Tulumbası: kara petrol damlası (parıltısı yağ yeşili)
  batman: ['#1e1a1c', '#8ac0a0'],
  ankara: ['#f4efe2', '#b8302e'],
  nevsehir: ['#c9a46a', '#7a5a34'],
  sivas: ['#d8f2ff', '#ffffff'],
  erzurum: ['#f4f8ff', '#bcd8f0'],
  kayseri: ['#f2d9a8', '#c8553d'],
  // Dupnisa Sarkıtı damlataş (kireç kremi, su mavisi)
  kirklareli: ['#e8dcc0', '#8ac8e0'],
  // Kerkenes Grifonu sur taşı (gri bej); Divle Obruğu volkan taşı (kızıl kahve); Raman Tulumbası ham petrol damlası (kara, mor iz)
  yozgat: ['#b8ad9c', '#6e6458'],
  karaman: ['#9a6a52', '#e0c09a'],
  // Söğüt Çınarı Osmaneli ayvası (ayva sarısı, yaprak yeşili)
  bilecik: ['#f2c94a', '#6e8e34'],
  // Ağrı Fırtınası buz kristali (buz mavisi, beyaz); Karatepe Aslanı bazalt (koyu gri, ılık taş)
  igdir: ['#c4e8ff', '#5a8ad0'],
  osmaniye: ['#57525f', '#c8b49a'],
  // Tuz Golemi tuz kristali (pembemsi tuz beyazı, parıltısı buz mavisi)
  cankiri: ['#f4e4e0', '#bfe4f2'],
  // Bozkır Hortumu toz topu (bozkır sarısı, koyu toprak); Murat Kartalı tüy (koyu kahve, altın); Ravanda Mancınığı kireç taşı gülle
  kirsehir: ['#dcb878', '#8a6236'],
  mus: ['#6a4428', '#f0c860'],
  kilis: ['#e2d6b8', '#8a7a5a'],
  // Termal Kurnası kaynar su damlası (sıcak su mavisi, buhar beyazı)
  yalova: ['#8fd4e8', '#fff8f0'],
  // Bartın Mavnası kereste takozu (çam sarısı, kabuk kahvesi)
  bartin: ['#d8a862', '#6a4626'],
  // Dökümhane Potası kıvılcımı (eriyik demir turuncusu, beyaz-sarı kor)
  kirikkale: ['#ff7a1e', '#fff0a8'],
  // Cudi Gemisi kalası ve tufan dalgası (eski meşe kahvesi, katran karası iz)
  sirnak: ['#8a5a32', '#2e221a'],
  // Akropolis Baykuşu olgun zeytin (zeytin moru, parıltısı zeytin yeşili); Kolezyum Aslanı arena kumu dalgası (okra, koyu kum)
  atina: ['#5e2e5e', '#9ab04e'],
  roma: ['#e2b468', '#9a6a34'],
  // Notre-Dame Gargoyle'ü kireçtaşı parçası ve oluk suyu (taş grisi, su mavisi); Kanal Balıkçılı ringa (gümüş, deniz mavisi);
  // Prag Golemi kil topak (kil kızılı, kuru kil kreması); Çift Başlı Kartal vals notası (yaldız, koyu altın)
  paris: ['#aca6a0', '#8ac8e8'],
  amsterdam: ['#c4d2dc', '#3e6488'],
  prag: ['#a8704a', '#ecd0a2'],
  viyana: ['#ecbe4e', '#6e4e14'],
  // Mozaik Ejder trencadís çinisi (turkuaz, Gaudí sarısı); Belém Gergedanı azulejo (sırlı beyaz, kobalt mavisi); Kule Kuzgunu
  // kara tüy ve Londra yağmuru (koyu mavi-mor, yanardöner lacivert parıltı: siyah mürekkep değil)
  barselona: ['#2fb8b0', '#f6c835'],
  lizbon: ['#f4f0e4', '#2c5cb0'],
  londra: ['#302e52', '#8a96e6'],
  // Renkli Ayı Berlin Duvarı'ndan kopmuş beton parçası (beton grisi, üstünde grafiti kırmızısı); Cam Ahtapot millefiori cam boncuk
  // (Murano kobaltı, altın-sarı çiçek kuşağı); Tuna Yayını termal havuzun sıcak suyu ve buharı (sıcak su mavisi, buhar beyazı)
  berlin: ['#b4b0a8', '#e8404a'],
  venedik: ['#2a7ad0', '#f6c040'],
  budapeste: ['#8ad0e4', '#fff2de'],
  // Sarı Taksi bagajdan bavul (deri kahvesi, pirinç kilit); Tüylü Yılan yeşim taşı (yeşim yeşili, altın kakma); Malecón Yengeci
  // atmaz, yalnız sıçrar (deniz köpüğü)
  newyork: ['#8a5a3a', '#e8c46a'],
  meksiko: ['#3ab07a', '#f2c24a'],
  havana: ['#f2ece0', '#3ab0c4'],
  // And Kondoru Sacsayhuamán'ın andezit kırığını yağdırır (taş grisi, aşınmış kenar kreması)
  cusco: ['#8a8478', '#d8d0c0'],
  // Urca Saguisi muz kabuğu fırlatır (muz sarısı, kabuk ucunun kahvesi)
  rio: ['#f2d43a', '#8a6a1a'],
  // Şirdar Kaplanı cepheden turkuaz çini yağdırır, sırtındaki güneşten altın kıvılcım savurur (çini turkuazı, sır kreması)
  semerkant: ['#2ab0bc', '#f4ecd8'],
  // Yeşil Yakşa Wat Arun'un porselen kırıklarını fırlatır (porselen kobaltı, sır beyazı)
  bangkok: ['#2f6fb4', '#f4f0e6'],
  // Inari Tilkisi kuyruğunun ucundan mavi tilki ateşi (kitsunebi) savurur (alev mavisi, akkor beyazı)
  kyoto: ['#7ad0f4', '#f0fbff'],
  // Dev Kızıl Fener Sumida havai fişeğinin kıvılcımlarını yağdırır (alev turuncusu, kıvılcım sarısı)
  tokyo: ['#ff7a2a', '#ffe68a'],
  // Ejder Uçurtma Bahar Bayramı'nın kâğıt fişeklerini ve kızıl fenerlerini yağdırır (fişek kızılı, altın püskül)
  pekin: ['#d8302a', '#f2c040'],
  // Dev Tramvay Zili pirinç tramvay jetonu fırlatır (pirinç sarısı, bronz kenar)
  sanfrancisco: ['#e0b04a', '#8a5a24'],
  // Şahane Tavus tavus tüyü savurur (tüy gözünün firuze-zümrüdü, altın halka)
  jaipur: ['#1e9a8a', '#f2c84a'],
  // Ayna Fasulye gökdelen camından yansıyan buz parçalarını yağdırır (buz mavisi, cam beyazı parıltı)
  chicago: ['#a8d4ee', '#f4fbff'],
  // Buhar Sepeti sıcak çörek ve hamur tatlısı savurur (buğulu çörek beyazı, kızarmış kabuk altını)
  hongkong: ['#fbf2e2', '#e8a64a'],
  // Öğle Topu bronz gülle atar (koyu bronz, barut turuncusu); Dev Tiki gözlerinden hindistan cevizi fırlatır (kabuk kahvesi, süt beyazı)
  edinburgh: ['#6a4a2a', '#f0a43a'],
  honolulu: ['#6a4a2e', '#f4ecd8'],
}

/** '#rrggbb' + saydamlık */
function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`
}

/** dört kollu küçük parıltı */
function sparkle(c: Ctx, x: number, y: number, r: number, rot: number, color: string) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    c.lineTo(Math.cos(a + Math.PI / 4) * r * 0.28, Math.sin(a + Math.PI / 4) * r * 0.28)
  }
  c.closePath()
  c.fill()
  c.restore()
}

/** yolunu izleyen iz: geçmiş konumlardan (hız + yerçekimi) kurulan, kuyruğa doğru incelen şerit; tek yol, tek dolgu */
function trail(c: Ctx, x: number, y: number, vx: number, vy: number, g: number, w: number, span: number, sc: number, color: string) {
  const sp = Math.hypot(vx, vy)
  if (sp < 20) return
  const N = 4
  c.fillStyle = color
  c.beginPath()
  // önce bir kenar boyunca kuyruğa, sonra öbür kenardan geri
  for (const side of [1, -1])
    for (let k = 0; k <= N; k++) {
      const i = side > 0 ? k : N - k
      const tau = (i / N) * span
      const ux = vx
      const uy = vy - g * tau
      const ul = Math.hypot(ux, uy) || 1
      const half = w * (1 - i / N) * side
      const px = (x - vx * tau - (uy / ul) * half) * sc
      const py = (y - vy * tau + 0.5 * g * tau * tau + (ux / ul) * half) * sc
      if (side > 0 && k === 0) c.moveTo(px, py)
      else c.lineTo(px, py)
    }
  c.closePath()
  c.fill()
}

/**
 * Yerde hedef halkası: nabızlı elips, dıştan içe daralan ikinci halka (buraya düşecek), ortada nokta, üstünde aşağı bakan ok
 * (renk körü için şekil de söyler). Henüz oyuncuyu izleyen halka (`chasing`) boş, kesik çizgili ve oksuzdur: dolunca kilitlenmiştir, kaçma anı odur
 * (27 Aralık 2026, elle oynanan Guanajuato: kilitlendi sanıp kaçtığı yöne halka da kaydı).
 */
function target(c: Ctx, x: number, y: number, sc: number, t: number, k: number, chasing = false) {
  if (chasing) {
    c.save()
    c.setLineDash([3 * sc, 2.4 * sc])
    c.lineDashOffset = -t * 12 * sc
    // koyu altlık kalın, hat kehribar: açık taşta kemik rengi halka kayboluyordu (elle oynanan La Paz)
    c.lineWidth = Math.max(2, sc * 2.2)
    c.strokeStyle = 'rgba(58,26,32,0.8)'
    c.beginPath()
    c.ellipse(x, y, 10 * sc, 3.2 * sc, 0, 0, Math.PI * 2)
    c.stroke()
    c.lineWidth = Math.max(1, sc * 1.1)
    c.strokeStyle = '#ffc54a'
    c.beginPath()
    c.ellipse(x, y, 10 * sc, 3.2 * sc, 0, 0, Math.PI * 2)
    c.stroke()
    c.restore()
    return
  }
  const pulse = 0.5 + 0.5 * Math.sin(t * 14)
  const red = cbc('#e5484d')
  const r = (8 + 2 * pulse) * sc
  c.fillStyle = rgba(red, 0.16 + 0.12 * k)
  c.beginPath()
  c.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2)
  c.fill()
  // dış halka koyu altlıkla: açık zeminde de koyu zeminde de okunur
  // en dışta ince açık hat: koyu ya da kırmızı zeminde (camhane, tuğla) halka kaybolmaz
  c.beginPath()
  c.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2)
  c.strokeStyle = rgba('#fff4dc', 0.85)
  c.lineWidth = Math.max(3, sc * 2.4)
  c.stroke()
  c.strokeStyle = 'rgba(58,26,32,0.6)'
  c.lineWidth = Math.max(2, sc * 1.6)
  c.stroke()
  c.strokeStyle = rgba(red, 0.6 + 0.35 * k)
  c.lineWidth = Math.max(1, sc * 0.9)
  c.stroke()
  // daralan halka: saatle dışarıdan merkeze iner
  const u = (t * 1.7) % 1
  const rr = r * (1.9 - 1.5 * u)
  c.strokeStyle = rgba(red, 0.55 * u)
  c.lineWidth = Math.max(1, sc * 0.6)
  c.beginPath()
  c.ellipse(x, y, rr, rr * 0.32, 0, 0, Math.PI * 2)
  c.stroke()
  c.fillStyle = rgba('#fff4dc', 0.7 + 0.3 * k)
  c.beginPath()
  c.ellipse(x, y, 1.6 * sc, 0.7 * sc, 0, 0, Math.PI * 2)
  c.fill()
  // aşağı bakan ok: yukarıdan iner gibi hafifçe oynar
  const ay = y - (9 + 2 * Math.sin(t * 9)) * sc
  c.fillStyle = rgba('#fff4dc', 0.92)
  c.strokeStyle = rgba('#3a1a20', 0.85)
  c.lineWidth = Math.max(1, sc * 0.6)
  c.beginPath()
  c.moveTo(x, ay + 3.4 * sc)
  c.lineTo(x - 3.2 * sc, ay - 0.6 * sc)
  c.lineTo(x - 1.2 * sc, ay - 0.6 * sc)
  c.lineTo(x - 1.2 * sc, ay - 3 * sc)
  c.lineTo(x + 1.2 * sc, ay - 3 * sc)
  c.lineTo(x + 1.2 * sc, ay - 0.6 * sc)
  c.lineTo(x + 3.2 * sc, ay - 0.6 * sc)
  c.closePath()
  c.fill()
  c.stroke()
}

/**
 * Kıskaç perdesi (`squeeze`): merkez x, zemin y (ekran pikseli). İki perde renksiz de ayrılır: alçak, yerden dişli kısa duvar ve yukarı
 * oklar (atla); yüksek, havada asılı uzun perde, altı boş, üstü çizili yukarı ok (zıplama, yerde kal). `a` görünürlük; `order` işaretteki sıra rakamı (0: yok).
 */
function curtainAt(c: Ctx, x: number, fy: number, sc: number, t: number, low: boolean, dir: number, a: number, order = 0) {
  const hw = (BOSS.curtainW / 2) * sc
  const red = cbc('#e5484d')
  const top = fy - (low ? BOSS.curtainLow : BOSS.curtainTop) * sc
  const bottom = low ? fy : fy - BOSS.curtainDuck * sc
  const glow = low ? '#ffcf6a' : '#a99bff'
  const core = low ? '#fff3cf' : '#efeaff'
  // ardında kalan ışık izi (yürüdüğü yönün tersine)
  for (let i = 1; i <= 3; i++) {
    c.fillStyle = rgba(glow, (0.2 * a) / i)
    c.fillRect(x - hw - dir * i * 4 * sc, top, hw * 2, bottom - top)
  }
  c.fillStyle = rgba(glow, 0.75 * a)
  c.strokeStyle = rgba(red, 0.95 * a)
  c.lineWidth = Math.max(1.5, sc * 1.1)
  c.beginPath()
  if (low) {
    // tepesi üç alev dişi
    c.moveTo(x - hw, fy)
    c.lineTo(x - hw, top + 2 * sc)
    for (let i = 0; i < 3; i++) {
      const bx = x - hw + (i * 2 * hw) / 3
      c.lineTo(bx + hw / 3, top - (0.6 + 0.8 * Math.sin(t * 14 + i * 2)) * sc)
      c.lineTo(bx + (2 * hw) / 3, top + 2 * sc)
    }
    c.lineTo(x + hw, fy)
  } else {
    // eteği aşağı sarkan püskül
    c.moveTo(x - hw, top)
    c.lineTo(x - hw, bottom - 3 * sc)
    c.quadraticCurveTo(x - hw / 2, bottom + (0.5 + 0.6 * Math.sin(t * 9)) * sc, x, bottom - 2 * sc)
    c.quadraticCurveTo(x + hw / 2, bottom + (0.5 + 0.6 * Math.sin(t * 9 + 2)) * sc, x + hw, bottom - 3 * sc)
    c.lineTo(x + hw, top)
  }
  c.closePath()
  c.fill()
  c.stroke()
  c.fillStyle = rgba(core, 0.85 * a)
  c.fillRect(x - hw * 0.3, top + 2 * sc, hw * 0.6, bottom - top - 5 * sc)
  // ne yapılacağı: alçakta yukarı oklar (atla); yüksekte üstü çizili yukarı ok (zıplama), altındaki geçidin iki kenarı ışıklı.
  // Eskiden yüksekte aşağı ok vardı, "eğil" sanılıyordu; oyunda eğilme yok (22 Aralık 2026, kullanıcı)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const twice = (path: () => void, color: string, wide: number) => {
    c.strokeStyle = rgba('#3a1a20', 0.85 * a)
    c.lineWidth = Math.max(2, sc * (wide + 1))
    path()
    c.stroke()
    c.strokeStyle = rgba(color, 0.95 * a)
    c.lineWidth = Math.max(1, sc * wide)
    path()
    c.stroke()
  }
  if (low) {
    const ay = top - (9 + 1.5 * Math.sin(t * 8)) * sc
    twice(() => {
      c.beginPath()
      for (const o of [0, 4]) {
        c.moveTo(x - 3 * sc, ay - o * sc)
        c.lineTo(x, ay - (o + 3) * sc)
        c.lineTo(x + 3 * sc, ay - o * sc)
      }
    }, '#fff4dc', 1)
  } else {
    const by = bottom - 13 * sc
    const r = 7.5 * sc
    c.fillStyle = rgba('#fff4dc', 0.95 * a)
    c.beginPath()
    c.arc(x, by, r, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = rgba('#3a1a20', 0.95 * a)
    c.lineWidth = Math.max(1.5, sc * 1.5)
    c.beginPath()
    c.moveTo(x, by + 4 * sc)
    c.lineTo(x, by - 4 * sc)
    c.moveTo(x - 3 * sc, by - 1 * sc)
    c.lineTo(x, by - 4 * sc)
    c.lineTo(x + 3 * sc, by - 1 * sc)
    c.stroke()
    c.strokeStyle = rgba(red, a)
    c.lineWidth = Math.max(1.5, sc * 1.6)
    c.beginPath()
    c.arc(x, by, r, 0, Math.PI * 2)
    c.moveTo(x - r * 0.7, by + r * 0.7)
    c.lineTo(x + r * 0.7, by - r * 0.7)
    c.stroke()
    // güvenli geçit: yerden perdenin eteğine dek iki köşeli ayraç
    const g = 9 * sc
    twice(() => {
      c.beginPath()
      for (const s of [-1, 1]) {
        c.moveTo(x + s * (g - 3 * sc), bottom + 4 * sc)
        c.lineTo(x + s * g, bottom + 4 * sc)
        c.lineTo(x + s * g, fy - sc)
        c.lineTo(x + s * (g - 3 * sc), fy - sc)
      }
    }, '#9fe8b0', 0.9)
  }
  // çıkış sırası: rakamlı rozet, ilk çıkan altın. Eskiden yerde bir ve iki küçük nokta vardı, iki perde birlikte kalkar sanılıyordu (Chongqing, elle oynandı)
  if (order) {
    const bx = x + dir * 17 * sc
    const oy = fy - 37 * sc
    c.fillStyle = rgba(order === 1 ? '#ffd45a' : '#fff4dc', a)
    c.strokeStyle = rgba('#3a1a20', 0.95 * a)
    c.lineWidth = Math.max(1.5, sc * 1.1)
    c.beginPath()
    c.arc(bx, oy, 6.5 * sc, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    c.fillStyle = rgba('#3a1a20', a)
    c.font = `800 ${9.5 * sc}px system-ui, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(String(order), bx, oy + 0.6 * sc)
  }
}

/** `skip` halatının bir yanı: elden kazığa, ortası `apex` yüksekliğine sarkan (yerde yatınca zemine kırpılan) yay */
function ropePath(c: Ctx, hx: number, hy: number, ex: number, ey: number, apex: number, fy: number, t: number, sc: number) {
  c.beginPath()
  for (let i = 0; i <= 18; i++) {
    // uçlarda sık, ortada seyrek: dik dönüş yumuşak çizilir
    const u = (1 - Math.cos((Math.PI * i) / 18)) / 2
    const belly = Math.pow(Math.sin(Math.PI * u), 0.55)
    const y = (hy + (ey - hy) * u) * (1 - belly) + apex * belly + Math.sin(t * 19 + i * 0.9) * 0.5 * sc * belly
    const x = hx + (ex - hx) * u
    if (i) c.lineTo(x, Math.min(fy, y))
    else c.moveTo(x, Math.min(fy, y))
  }
}

/**
 * Halat (`skip`): iki uçta kazık, boss'un elinden iki yana dönen kalın örgü halat. Yukarı kalkarken arkada ve soluk (zararsız),
 * inerken önde, kalın ve kırmızı hatlı; zemin bandı halat yaklaştıkça dolar, üstündeki yukarı oklar "zıpla" der (renksiz de okunur).
 */
function skipAt(c: Ctx, b: Boss, X: (x: number) => number, Y: (y: number) => number, sc: number, t: number, front: boolean) {
  const r = skipRope(b)
  if (!r) return
  const red = cbc('#e5484d')
  const warn = b.state === 'warn'
  const fy = Y(b.floor - 1)
  const lift = warn ? Math.min(1, (1 - b.timer / BOSS.skipWarn) * 1.6) : 1
  const heat = r.down ? Math.pow(1 - r.up, 1.6) : 0
  const l = b.min + 3
  const h = b.max + b.w - 3
  c.lineCap = 'round'
  if (!front) {
    // kazıklar: ucu halkalı kısa direk
    for (const x of [l, h]) {
      c.fillStyle = '#7a5636'
      c.strokeStyle = '#3a2418'
      c.lineWidth = Math.max(1, sc * 0.7)
      c.beginPath()
      c.roundRect(X(x) - 2 * sc, Y(b.floor - 19), 4 * sc, 19 * sc, 1.4 * sc)
      c.fill()
      c.stroke()
      c.fillStyle = 'rgba(255,232,190,0.45)'
      c.fillRect(X(x) - 1.3 * sc, Y(b.floor - 17), 1 * sc, 14 * sc)
      c.strokeStyle = '#f0c860'
      c.lineWidth = Math.max(1.5, sc * 1.1)
      c.beginPath()
      c.arc(X(x), Y(b.floor - 19), 2.4 * sc, 0, Math.PI * 2)
      c.stroke()
    }
    // yanacak zemin bandı: baştan başa, halat indikçe dolar
    const band = warn ? 0 : 0.08 + 0.5 * heat
    c.fillStyle = rgba(red, band)
    c.fillRect(X(b.min), Y(b.floor - BOSS.skipH), (b.max + b.w - b.min) * sc, BOSS.skipH * sc)
    c.fillStyle = rgba('#fff0c8', warn ? 0.35 : 0.15 + 0.6 * heat)
    c.fillRect(X(b.min), Y(b.floor - BOSS.skipH), (b.max + b.w - b.min) * sc, Math.max(1, 0.8 * sc))
    if (warn || heat > 0.12) {
      // yukarı oklar: şimdi zıpla
      const a = warn ? 0.55 : Math.min(1, 0.35 + heat)
      const rise = warn ? 2 * Math.sin(t * 9) : 6 * heat
      for (const [w, col] of [[2.4, '#3a1a20'], [1.2, '#fff4dc']] as const) {
        c.strokeStyle = rgba(col, a)
        c.lineWidth = Math.max(1, sc * w)
        c.beginPath()
        for (let x = b.min + 24; x < b.max + b.w - 12; x += 44) {
          if (Math.abs(x - (b.x + b.w / 2)) < b.w / 2 + 8) continue
          const y = Y(b.floor - 14 - rise)
          c.moveTo(X(x - 3.4), y)
          c.lineTo(X(x), y - 3.4 * sc)
          c.lineTo(X(x + 3.4), y)
        }
        c.stroke()
      }
    }
  }
  // iniyorsa önde, kalkıyorsa arkada
  if (front !== (warn || r.down)) return
  c.save()
  // işarette soluk ve kırmızısız: henüz yakmaz
  if (warn) c.globalAlpha *= 0.45 + 0.35 * lift
  const apex = Y(b.floor - 74 * r.up * lift - (1 - lift) * 14)
  const hy = Y(b.y + b.h * 0.42)
  const near = r.down ? 1 + 0.5 * heat : warn ? 1 : 0.8
  for (const [hx, ex] of [[b.x + 2, l], [b.x + b.w - 2, h]]) {
    if (Math.abs(hx - ex) < 14) continue
    const layers: [number, string][] = [
      [5.2 * near, rgba(red, warn ? 0 : r.down ? 0.35 + 0.6 * heat : 0.12)],
      [3.5 * near, '#5a3418'],
      [2.3 * near, r.down || warn ? '#e8b868' : '#b08a58'],
    ]
    for (const [w, col] of layers) {
      c.strokeStyle = col
      c.lineWidth = Math.max(1, sc * w)
      ropePath(c, X(hx), hy, X(ex), Y(b.floor - 19), apex, fy, t, sc)
      c.stroke()
    }
    // örgü: açık kısa çizgiler halat boyunca
    c.strokeStyle = 'rgba(255,244,214,0.85)'
    c.lineWidth = Math.max(1, sc * 1 * near)
    c.setLineDash([1.6 * sc, 4 * sc])
    ropePath(c, X(hx), hy - 0.4 * sc, X(ex), Y(b.floor - 19.4), apex - 0.4 * sc, fy, t, sc)
    c.stroke()
    c.setLineDash([])
  }
  c.restore()
}

/** Kaç tur kaldığı: canların üstünde noktalar, geçen turun içi boş (canların hizasındayken görünmüyordu; elle oynanan Dublin, Valensiya) */
function roundDots(c: Ctx, b: Boss, X: (x: number) => number, Y: (y: number) => number, sc: number) {
  const r = bossRounds(b)
  if (!r) return
  const [all, left] = r
  c.strokeStyle = 'rgba(58,26,32,0.85)'
  c.lineWidth = Math.max(1, sc * 0.6)
  for (let i = 0; i < all; i++) {
    c.fillStyle = i < all - left ? 'rgba(58,26,32,0.45)' : '#fff4dc'
    c.beginPath()
    c.arc(X(b.x + b.w / 2 + (i - (all - 1) / 2) * 8), Y(b.y - 27), 2.7 * sc, 0, Math.PI * 2)
    c.fill()
    c.stroke()
  }
}

/**
 * Gölgen (`shadow`): oyuncunun izini yürüyen mor duman silüet; ardında duman, önünde gideceği yol noktalarla. İşarette yarı saydam ve
 * kesik çizgilidir, saldırıda dolu ve kırmızı hatlıdır; boss'tan gölgeye kukla ipleri iner.
 */
function shadowAt(c: Ctx, b: Boss, X: (x: number) => number, Y: (y: number) => number, sc: number, t: number) {
  const s = bossShadow(b)
  const tr = b.trail
  if (!s || !tr) return
  const red = cbc('#e5484d')
  const live = b.state === 'attack'
  const n = tr.length / 2
  // yürüyeceği yol: gölgeden oyuncuya, uca doğru solan noktalar
  for (let i = Math.ceil(s.at / 3) * 3; i < n; i += 3) {
    const u = (i - s.at) / Math.max(1, n - s.at)
    c.fillStyle = rgba(live ? red : '#e8dcff', 0.75 - 0.45 * u)
    c.beginPath()
    c.arc(X(tr[i * 2]), Y(tr[i * 2 + 1] - 6), (1.5 - 0.6 * u) * sc, 0, Math.PI * 2)
    c.fill()
  }
  const back = Math.max(0, Math.floor(s.at) - 3)
  const d = s.x >= tr[back * 2] ? 1 : -1
  const run = live && Math.abs(s.x - tr[back * 2]) > 2
  // kukla ipleri
  c.strokeStyle = 'rgba(214,196,255,0.5)'
  c.lineWidth = Math.max(1, sc * 0.5)
  c.beginPath()
  for (const o of [-4, 4]) {
    c.moveTo(X(b.x + b.w / 2 + o * 2), Y(b.y + b.h))
    c.quadraticCurveTo(X((b.x + b.w / 2 + s.x) / 2 + o), Y((b.y + b.h + s.y) / 2 + 14), X(s.x + o), Y(s.y - 9))
  }
  c.stroke()
  // ardında kalan duman
  for (let i = 1; i <= 4; i++) {
    const k = Math.max(0, Math.floor(s.at) - i * 2)
    c.fillStyle = rgba('#4a3470', (live ? 0.34 : 0.16) / i)
    c.beginPath()
    c.arc(X(tr[k * 2] + Math.sin(t * 6 + i) * 1.2), Y(tr[k * 2 + 1] - 6 - i), (6.5 - i * 0.8) * sc, 0, Math.PI * 2)
    c.fill()
  }
  c.save()
  c.translate(X(s.x), Y(s.y))
  c.scale(sc * d, sc)
  c.lineJoin = 'round'
  const g = run ? Math.sin(t * 16) : 0
  const body = () => {
    c.beginPath()
    // bacaklar, gövde, baş: tek silüet; tepesi alev gibi dağılır
    c.moveTo(-3.6 - 2 * g, 0)
    c.lineTo(-0.6 - 2 * g, 0)
    c.lineTo(0, -3.6)
    c.lineTo(1.2 + 2.4 * g, 0)
    c.lineTo(4.2 + 2.4 * g, 0)
    c.quadraticCurveTo(4.6, -5, 3.8, -8)
    c.quadraticCurveTo(6.4, -10, 5.4, -13)
    c.quadraticCurveTo(3.8, -17, 0, -16.6 - 0.8 * Math.sin(t * 9))
    c.quadraticCurveTo(-3, -19 - Math.sin(t * 7), -6.4, -17 + Math.sin(t * 8))
    c.quadraticCurveTo(-4.6, -15, -5.2, -12)
    c.quadraticCurveTo(-5.4, -9.4, -3.8, -8)
    c.quadraticCurveTo(-5, -4, -3.6 - 2 * g, 0)
    c.closePath()
  }
  body()
  if (live) {
    c.strokeStyle = rgba(red, 0.95)
    c.lineWidth = 2.6
    c.stroke()
  }
  c.fillStyle = live ? '#2c1c48' : 'rgba(60,42,96,0.45)'
  c.fill()
  c.strokeStyle = live ? '#8a6ad0' : 'rgba(232,220,255,0.85)'
  c.lineWidth = 0.8
  if (!live) c.setLineDash([2, 1.6])
  c.stroke()
  c.setLineDash([])
  // sol üstten ışık ve parlayan iki göz
  c.fillStyle = live ? 'rgba(160,130,230,0.45)' : 'rgba(232,220,255,0.25)'
  c.beginPath()
  c.ellipse(-1.6 * d, -13.4, 2.4, 1.6, -0.5 * d, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = live ? '#fff0c0' : 'rgba(255,255,255,0.6)'
  for (const ex of [1, 3.6]) {
    c.beginPath()
    c.ellipse(ex, -11.8, 0.75, 1.15, 0, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

/** Kapan (`snare`): iki dişli çene, ortada kehribar göz; `shut` 0 açık, 1 kapalı. Merkez x, zemin y (ekran pikseli) */
function trapAt(c: Ctx, x: number, fy: number, sc: number, t: number, shut: number, a: number) {
  const red = cbc('#e5484d')
  const w = (BOSS.snareW / 2) * sc
  c.save()
  c.globalAlpha *= a
  c.lineJoin = 'round'
  c.fillStyle = 'rgba(30,18,32,0.4)'
  c.beginPath()
  c.ellipse(x, fy + 0.6 * sc, w * 1.15, 1.8 * sc, 0, 0, Math.PI * 2)
  c.fill()
  for (const d of [-1, 1]) {
    c.save()
    c.translate(x, fy - 0.5 * sc)
    c.scale(d * sc, sc)
    c.rotate(-shut * 0.95)
    // çene: dışa kıvrılan yay ve üç diş
    c.beginPath()
    c.moveTo(1, 0)
    c.quadraticCurveTo(8, 0.8, 13, -3)
    c.lineTo(12.6, -8.6)
    c.lineTo(10.2, -4.4)
    c.lineTo(8.6, -8.4)
    c.lineTo(6.6, -3.4)
    c.lineTo(4.6, -6.4)
    c.lineTo(3, -2.6)
    c.lineTo(1, -2.6)
    c.closePath()
    // kapanmış kapan artık yakmaz: tehlike hattı söner
    c.strokeStyle = rgba(red, 0.9 * (1 - shut))
    c.lineWidth = 2.2
    c.stroke()
    c.fillStyle = '#6a5a6e'
    c.fill()
    c.strokeStyle = '#2a1a2c'
    c.lineWidth = 0.7
    c.stroke()
    c.strokeStyle = 'rgba(255,240,214,0.6)'
    c.lineWidth = 0.6
    c.beginPath()
    c.moveTo(3, -1.6)
    c.quadraticCurveTo(8, -0.8, 12, -3.4)
    c.stroke()
    c.restore()
  }
  const p = 0.5 + 0.5 * Math.sin(t * 6)
  c.fillStyle = rgba('#ffc860', 0.3 + 0.2 * p)
  c.beginPath()
  c.arc(x, fy - 2.6 * sc, 4 * sc, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#ffd880'
  c.strokeStyle = '#5a3418'
  c.lineWidth = Math.max(1, sc * 0.6)
  c.beginPath()
  c.arc(x, fy - 2.6 * sc, 2 * sc, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  c.restore()
}

/** Kapanın yakalama alanı (`snareReach`): iki yanda altın köşeli ayraç, arası kesik çizgi. "Boss'u buraya çek" */
function trapReach(c: Ctx, x: number, fy: number, sc: number, t: number, a: number) {
  const r = BOSS.snareReach * sc
  c.lineCap = 'round'
  for (const [w, col, k] of [[2.4, '#4a3010', 0.5], [1.1, '#ffd870', 0.95]] as const) {
    c.strokeStyle = rgba(col, k * a)
    c.lineWidth = Math.max(1, sc * w)
    c.beginPath()
    for (const d of [-1, 1]) {
      c.moveTo(x + d * (r - 4 * sc), fy - 9 * sc)
      c.lineTo(x + d * r, fy - 9 * sc)
      c.lineTo(x + d * r, fy)
      c.lineTo(x + d * (r - 4 * sc), fy)
    }
    c.stroke()
  }
  // içeri akan küçük oklar: boss'u kapana çek
  c.strokeStyle = rgba('#ffe6a0', 0.75 * a)
  c.lineWidth = Math.max(1, sc * 0.9)
  c.beginPath()
  for (const d of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const u = (t * 0.9 + i / 2) % 1
      const ax = x + d * (r - (5 + u * 16) * sc)
      c.moveTo(ax + d * 2 * sc, fy - 7 * sc)
      c.lineTo(ax, fy - 4.6 * sc)
      c.lineTo(ax + d * 2 * sc, fy - 2.2 * sc)
    }
  c.stroke()
}

/** Ralli topu: yaklaşırken şehir renginde, kırmızı hatlı ve üstünde çift ok (dash); dönerken buz mavisi, hatsız ve uzun izli */
function orbAt(c: Ctx, x: number, y: number, fy: number, sc: number, t: number, dir: number, fill: string, detail: string, back: boolean) {
  const red = cbc('#e5484d')
  const r = (BOSS.rallySize / 2 + 1) * sc
  const body = back ? '#8ae4ff' : fill
  c.fillStyle = 'rgba(30,18,36,0.35)'
  c.beginPath()
  c.ellipse(x, fy, r * 1.05, 1.5 * sc, 0, 0, Math.PI * 2)
  c.fill()
  // iz: arkaya incelen üç şerit
  for (const [o, len, a] of [[0, back ? 44 : 22, 0.5], [-3.2, back ? 30 : 14, 0.35], [3, back ? 34 : 16, 0.35]] as const) {
    c.fillStyle = rgba(back ? '#d8f8ff' : fill, a)
    c.beginPath()
    c.moveTo(x, y + (o - 1.6) * sc)
    c.lineTo(x - dir * len * sc, y + o * sc)
    c.lineTo(x, y + (o + 1.6) * sc)
    c.fill()
  }
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  if (!back) {
    c.strokeStyle = rgba(red, 0.95)
    c.lineWidth = Math.max(2.5, sc * 2.6)
    c.stroke()
  }
  c.fillStyle = body
  c.fill()
  c.strokeStyle = back ? '#1e5a78' : '#2a1a2c'
  c.lineWidth = Math.max(1, sc * 0.7)
  c.stroke()
  // hacim: sağ altta gölge, sol üstte ışık; dönen dikiş yuvarlandığını söyler
  c.fillStyle = 'rgba(40,24,60,0.26)'
  c.beginPath()
  c.arc(x, y, r * 0.94, -0.5, 2.1)
  c.quadraticCurveTo(x + r * 0.35, y + r * 0.4, x + r * 0.8, y - r * 0.45)
  c.fill()
  const a = (dir * t * (back ? 16 : 9)) % (Math.PI * 2)
  c.strokeStyle = back ? '#f4feff' : detail
  c.lineWidth = Math.max(1, sc * 1.1)
  c.beginPath()
  c.arc(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.8, a + Math.PI * 0.72, a + Math.PI * 1.28)
  c.moveTo(x - Math.cos(a) * r * 0.9 + Math.cos(a + Math.PI * 1.72) * r * 0.8, y - Math.sin(a) * r * 0.9 + Math.sin(a + Math.PI * 1.72) * r * 0.8)
  c.arc(x - Math.cos(a) * r * 0.9, y - Math.sin(a) * r * 0.9, r * 0.8, a - Math.PI * 0.28, a + Math.PI * 0.28)
  c.stroke()
  c.fillStyle = 'rgba(255,255,255,0.75)'
  c.beginPath()
  c.ellipse(x - r * 0.36, y - r * 0.42, r * 0.26, r * 0.16, -0.6, 0, Math.PI * 2)
  c.fill()
  if (back) {
    sparkle(c, x + dir * r * 1.2, y - r * 0.6, 3 * sc, t * 6, 'rgba(255,255,255,0.95)')
    return
  }
  // topa doğru bakan çift ok: dash ile karşıla
  const ay = y - r - (5 + Math.sin(t * 9)) * sc
  for (const [w, col] of [[2.6, '#1e4a60'], [1.3, '#b8f4ff']] as const) {
    c.strokeStyle = col
    c.lineWidth = Math.max(1, sc * w)
    c.beginPath()
    for (const o of [-2.2, 2.2]) {
      c.moveTo(x + (o * 1 + dir * 1.6) * sc, ay - 3 * sc)
      c.lineTo(x + (o * 1 - dir * 1.6) * sc, ay)
      c.lineTo(x + (o * 1 + dir * 1.6) * sc, ay + 3 * sc)
    }
    c.stroke()
  }
}

/**
 * Çatlayacak yer (`quake`, `crush`): dikenin çıkacağı kutu bire bir çizilir, iki ucunda sınır çizgisi ve yerde çatlaklar. Ortasına halka
 * konmaz (27 Aralık 2026, elle oynanan Ushuaia: oyuncu küçük halkayı tehlikenin tamamı sandı, dışında durup öldü).
 */
function crackZone(c: Ctx, x: number, fy: number, half: number, sc: number, t: number, k: number) {
  const hw = half * sc
  const h = 7 * sc
  const red = cbc('#e5484d')
  c.fillStyle = rgba(red, 0.34 + 0.28 * k)
  c.fillRect(x - hw, fy - h, hw * 2, h + 1.6 * sc)
  // açık çerçeve: kırmızı süsün önünde de ayrılsın (Brussels, elle oynandı: şerit saksıların içinde kayboluyordu)
  c.strokeStyle = `rgba(255,244,214,${0.7 + 0.3 * k})`
  c.lineWidth = Math.max(3.5, sc * 2.4)
  c.strokeRect(x - hw, fy - h, hw * 2, h)
  c.strokeStyle = rgba(red, 0.8 + 0.2 * k)
  c.lineWidth = Math.max(2, sc * 1.3)
  c.beginPath()
  for (const e of [x - hw, x + hw]) {
    c.moveTo(e, fy - h - 1.5 * sc)
    c.lineTo(e, fy + 1.6 * sc)
  }
  const n = Math.round(half / 5)
  for (let i = 0; i < n; i++) {
    const bx = x - hw + ((i + 0.5) / n) * hw * 2
    c.moveTo(bx, fy - 1.2 * sc)
    c.lineTo(bx + 1.8 * sc + Math.sin(t * 30 + i * 2.1) * k * sc, fy)
    c.lineTo(bx - 1.2 * sc, fy + 1.4 * sc)
  }
  c.stroke()
}

/**
 * İşaretin okunur hedefleri (`bossCues`): atışta düşeceği yer (oyuncuyla kayar), yağmurda sütun (yukarıdan inen soluk ışık
 * şeridi + yerde halka), üçlü atışta üç halka. Yer dalgasında boss'un iki yanında yere yayılan, dışa bakan oklar.
 * `cues` dünya pikseli x; (cx, cy) kamera, `sc` ölçek.
 */
export function drawBossCues(c: Ctx, b: Boss, cues: number[], cx: number, cy: number, sc: number, t: number) {
  // Sıçrama hedefi kalkışta kesinleşir. Yalnız gerçek inişi göster.
  if (b.state === 'attack' && b.move === 'hop' && !b.hidden) {
    c.save()
    target(c, (b.tx + b.w / 2 - cx) * sc, (b.floor - 0.5 - cy) * sc, sc, t, Math.min(1, b.timer / BOSS.hopAir))
    c.restore()
    return
  }
  if (b.move === 'teleport' && b.state === 'attack' && b.hidden) {
    // ışınlanma sürerken iniş yeri yerde belli kalır
    c.save()
    target(c, (b.tx + b.w / 2 - cx) * sc, (b.floor - 0.5 - cy) * sc, sc, t, 1)
    c.restore()
    return
  }
  if (b.move === 'decoy' && b.state === 'attack') {
    // İkizler süzülürken üç iniş yeri yerde belli kalır
    c.save()
    for (const x of cues) target(c, (x - cx) * sc, (b.floor - 0.5 - cy) * sc, sc, t, 0.6)
    c.restore()
    return
  }
  if (b.move === 'volley' && b.state === 'attack') {
    c.save()
    for (const x of cues) target(c, (x - cx) * sc, (b.floor - 0.5 - cy) * sc, sc, t, 1)
    c.restore()
    return
  }
  if (b.move === 'squeeze') {
    // perdeler çıkacakları uçta belirir; ikincisi, birincisi yürürken de ucunda bekler
    const wait = BOSS.squeezeGap[b.def.tier - 1]
    const cross = (b.max + b.w - b.min - BOSS.curtainW) / BOSS.squeezeSpeed[b.def.tier - 1]
    const second = b.state === 'attack' ? b.timer - cross : wait
    if (second <= 0 || (b.state !== 'warn' && b.state !== 'attack')) return
    const k = b.state === 'warn' ? 0.6 + 0.35 * Math.min(1, Math.max(0, 1 - b.timer / 0.8)) : 0.95
    const pulse = 0.85 + 0.15 * Math.sin(t * 12)
    c.save()
    squeezeCurtains(b).forEach((q, i) => {
      if (b.state === 'attack' && i === 0) return
      curtainAt(c, (q.x - cx) * sc, (b.floor - cy) * sc, sc, t, q.low, q.dir, k * pulse * (i && b.state === 'warn' ? 0.6 : 1), i + 1)
    })
    c.restore()
    return
  }
  if (b.move === 'snare') {
    // önce kapanların yeri, sonra sıçrayışın halkası; kapanların yakalama alanı boss'u nereye çekeceğini söyler
    const fy = (b.floor - 0.5 - cy) * sc
    const k = b.state === 'warn' ? Math.min(1, Math.max(0, 1 - b.timer / BOSS.snareWarn)) : 1
    c.save()
    for (const x of b.cols ?? []) {
      const sx = (x - cx) * sc
      trapReach(c, sx, fy, sc, t, 0.95)
      if (b.n === 0) {
        target(c, sx, fy, sc, t, k)
        trapAt(c, sx, fy, sc, t, 0, 0.25 + 0.4 * k)
      }
    }
    if (b.n > 0) for (const x of cues) target(c, (x - cx) * sc, fy, sc, t, 1, b.state === 'warn' && b.timer > BOSS.snareLock)
    c.restore()
    return
  }
  if ((b.state !== 'warn' && b.move !== 'crush') || b.hidden) return
  const X = (x: number) => (x - cx) * sc
  const Y = (y: number) => (y - cy) * sc
  const fy = Y(b.floor - 0.5)
  // işaretin ilerleyişi: başta soluk, saldırıya yaklaştıkça koyulaşır (kalan süre bilinmez, saatten nabız yeter)
  const k = Math.min(1, Math.max(0, 1 - b.timer / 0.8))
  c.save()
  c.lineJoin = 'round'
  if (b.move === 'rain') {
    for (const x of cues) {
      // gökten inecek sütun: tepeden yere dek soluk sıcak şerit, kenarları ince
      const top = Y(b.floor - BOSS.rainDrop)
      c.fillStyle = rgba('#fff0c8', 0.1 + 0.1 * k)
      c.fillRect(X(x - 6), top, 12 * sc, fy - top)
      c.fillStyle = rgba(cbc('#e5484d'), 0.3 + 0.3 * k)
      c.fillRect(X(x - 6), top, 0.8 * sc, fy - top)
      c.fillRect(X(x + 5.2), top, 0.8 * sc, fy - top)
      // sütunda aşağı akan oklar: ne yönden geleceği okunur (tek yol, tek çizim)
      c.strokeStyle = rgba('#fff4dc', 0.3 + 0.3 * k)
      c.lineWidth = Math.max(1, sc * 0.8)
      c.beginPath()
      for (let i = 0; i < 4; i++) {
        const cy2 = top + ((t * 0.9 + i / 4) % 1) * (fy - top - 14 * sc)
        c.moveTo(X(x - 3), cy2)
        c.lineTo(X(x), cy2 + 3 * sc)
        c.lineTo(X(x + 3), cy2)
      }
      c.stroke()
    }
  }
  // Atışın son anında, kavsin ilk yarısı. Yüksek/alçak ayrımı renksiz de okunur.
  if (b.move === 'throw' && (b.lockedAim || (b.def.tier === 3 && b.timer <= BOSS.aimLock))) {
    const low = b.def.tier === 3 && b.n % 2 === 1
    const sx = b.x + b.w / 2
    const sy = low ? b.floor - 14 : b.y + 6
    const g = low ? BOSS.lowG : BOSS.lobG
    c.fillStyle = '#fff4c9'
    c.strokeStyle = rgba(cbc('#e5484d'), 0.8)
    c.lineWidth = Math.max(1, sc * 0.6)
    c.beginPath()
    for (const x of cues) {
      const air = airFor(b, x, low)
      for (let i = 1; i <= 6; i++) {
        const u = i / 12
        const ax = X(sx + (x - sx) * u)
        const ay = Y(sy + (b.floor - 4 - sy) * u - 0.5 * g * air * air * u * (1 - u))
        const r = (1.65 - 0.14 * i) * sc
        c.moveTo(ax + r, ay)
        c.arc(ax, ay, r, 0, Math.PI * 2)
      }
    }
    c.fill()
    c.stroke()
    // düz gelen top: hedefin üstünde yukarı ok, "zıpla" (kavisli topla aynı halkayı taşıyor, ayırt edilmiyordu)
    if (low) {
      for (const [w, col] of [[2.6, '#3a1a20'], [1.3, '#fff4dc']] as const) {
        c.strokeStyle = col
        c.lineWidth = Math.max(1, sc * w)
        c.beginPath()
        for (const x of cues)
          for (const up of [34, 39]) {
            const y = Y(b.floor - up - 1.5 * Math.sin(t * 12))
            c.moveTo(X(x - 4), y)
            c.lineTo(X(x), y - 4 * sc)
            c.lineTo(X(x + 4), y)
          }
        c.stroke()
      }
    }
  }
  // toslama yerden koşacağı yana, sıçrayış yukarı ok çıkarır: gövdenin kızarması ikisinde aynı (elle oynanan Kyoto)
  if (b.move === 'charge' || b.move === 'hop') {
    const mid = b.x + b.w / 2
    c.lineCap = 'round'
    for (const [w, col] of [[2.8, '#3a1a20'], [1.4, '#fff4dc']] as const) {
      c.lineWidth = Math.max(1, sc * w)
      for (let i = 0; i < 2; i++) {
        const u = (t * 1.5 + i / 2) % 1
        c.strokeStyle = rgba(col, Math.min(1, (1 - u) * 1.8) * (0.6 + 0.4 * k))
        c.beginPath()
        if (b.move === 'charge') {
          const ax = mid + b.dir * (b.w / 2 + 12 + u * 18)
          c.moveTo(X(ax - b.dir * 3), fy - 10 * sc)
          c.lineTo(X(ax), fy - 6.5 * sc)
          c.lineTo(X(ax - b.dir * 3), fy - 3 * sc)
        } else {
          // gövdenin iki yanında: üstü canlarla "Uyandı" etiketinin
          const y = Y(b.y + b.h * 0.6 - u * 14)
          for (const s of [-1, 1]) {
            const ax = mid + s * (b.w / 2 + 9)
            c.moveTo(X(ax - 3.5), y + 3 * sc)
            c.lineTo(X(ax), y)
            c.lineTo(X(ax + 3.5), y + 3 * sc)
          }
        }
        c.stroke()
      }
    }
  }
  if (b.move === 'quake' || b.move === 'crush') {
    for (const x of cues) crackZone(c, X(x), fy, (b.move === 'quake' ? BOSS.quakeW : BOSS.crushW) / 2, sc, t, k)
    c.restore()
    return
  }
  if (b.move === 'swipe' || b.move === 'pull') {
    // savurma ve ısırık bölgesi: yerde kırmızı şerit ve dışa bakan üç şevron (kolun/çenenin geçeceği yer)
    const hw = ((b.move === 'pull' ? BOSS.pullBite : swipeReach(b)) / 2) * sc
    const hh = BOSS.swipeH * sc
    const mid = b.x + b.w / 2
    for (const x of cues) {
      const dir = b.move === 'swipe' ? b.dir : x >= mid ? 1 : -1
      c.fillStyle = rgba(cbc('#e5484d'), 0.24 + 0.2 * k)
      c.fillRect(X(x) - hw, fy - hh, hw * 2, hh + 1.2 * sc)
      c.strokeStyle = rgba(cbc('#e5484d'), 0.55 + 0.4 * k)
      c.lineWidth = Math.max(1, sc * 0.8)
      // pembe gökte de bölgenin sınırı okunur
      c.strokeRect(X(x) - hw, fy - hh, hw * 2, hh)
      c.beginPath()
      // son vuruş yere saplanıp dalga yollar: şevronlar bölgenin dışına da akar
      const n = b.move === 'swipe' && swipeSlam(b) ? 7 : 3
      for (let i = 0; i < n; i++) {
        const ax = X(x) + dir * (-hw * 0.5 + i * hw * 0.5) + dir * ((t * 18) % 1) * sc
        c.moveTo(ax - dir * 2 * sc, fy - hh * 0.8)
        c.lineTo(ax, fy - hh * 0.45)
        c.lineTo(ax - dir * 2 * sc, fy - hh * 0.1)
      }
      c.stroke()
    }
  }

  if (b.move === 'summon') {
    // doğuş halkası: içe dönen küçük kıvılcımlar; yanında yürüyüşün yönünü gösteren üç ok (sıra o yana yürüyecek)
    for (const x of cues) {
      for (let i = 0; i < 4; i++) {
        const a = t * 5 + (i * Math.PI) / 2
        sparkle(c, X(x) + Math.cos(a) * 6 * sc, fy - 4 * sc + Math.sin(a) * 2.4 * sc, 1.8 * sc, a, rgba('#fff0c8', 0.5 + 0.4 * k))
      }
      const d = b.aux || 1
      for (let i = 0; i < 3; i++) {
        const u = (t * 1.4 + i / 3) % 1
        const ax = X(x + d * (12 + u * 40))
        c.globalAlpha = Math.min(1, (1 - u) * 1.4) * (0.6 + 0.4 * k)
        c.fillStyle = rgba('#ffe6a8', 0.95)
        c.strokeStyle = rgba('#4a3418', 0.8)
        c.lineWidth = Math.max(1, sc * 0.6)
        c.beginPath()
        c.moveTo(ax + d * 3 * sc, fy - 3 * sc)
        c.lineTo(ax - d * 1.5 * sc, fy - 6 * sc)
        c.lineTo(ax - d * 1.5 * sc, fy)
        c.closePath()
        c.fill()
        c.stroke()
      }
      c.globalAlpha = 1
    }
  }
  const chasing = b.move === 'lunge' && b.def.tier > 1 && b.timer > BOSS.lungeLock
  // savurma ve ısırıkta bölgenin kendisi çizili: ortasına halka konmaz
  if (b.move !== 'swipe' && b.move !== 'pull') for (const x of cues) target(c, X(x), fy, sc, t, k, chasing)
  if (b.move === 'sweep') {
    // yer dalgası gelecek: boss'un iki yanında yere yayılan üç ok, dışa doğru kayar
    const red = cbc('#e5484d')
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const u = (t * 1.6 + i / 3) % 1
        const ax = X(b.x + b.w / 2 + d * (b.w / 2 + 8 + u * 48))
        c.globalAlpha = Math.min(1, (1 - u) * 1.4) * (0.65 + 0.35 * k)
        c.fillStyle = rgba(red, 0.95)
        c.strokeStyle = rgba('#3a1a20', 0.8)
        c.lineWidth = Math.max(1, sc * 0.6)
        c.beginPath()
        c.moveTo(ax + d * 5.5 * sc, fy - 4 * sc)
        c.lineTo(ax - d * 2 * sc, fy - 8.5 * sc)
        c.lineTo(ax - d * 0.4 * sc, fy - 4 * sc)
        c.lineTo(ax - d * 2 * sc, fy + 0.5 * sc)
        c.closePath()
        c.fill()
        c.stroke()
      }
    }
    c.globalAlpha = 1
    // yerde iki yana uzanan çatlak ışığı: dalganın gideceği hat
    c.fillStyle = rgba('#fff0c8', 0.18 + 0.3 * k)
    c.fillRect(X(b.min), fy - 0.6 * sc, (b.max + b.w - b.min) * sc, 1.2 * sc)
    // gövdenin altında kabaran toz hattı
    c.fillStyle = rgba('#fff0d8', 0.25 + 0.25 * k)
    c.beginPath()
    c.ellipse(X(b.x + b.w / 2), fy, (b.w * 0.7 + 6 * k) * sc, 1.8 * sc, 0, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

/**
 * Boss mermileri: kavisli atış ve savrulan top, gökten düşen nesne (`kind: 'rain'`), yer dalgası ve şok dalgası (yerden
 * gidenler). Ok tuzağının oku ve havlu ön tamponda kalır (`render.ts`).
 */
export function drawBossShots(c: Ctx, shots: Projectile[], cx: number, cy: number, sc: number, t: number, city: CityKey, accent: string, snow: boolean) {
  const X = (x: number) => (x - cx) * sc
  const Y = (y: number) => (y - cy) * sc
  const [fill, detail] = SHOT[city] ?? [accent, '#fff4dc']
  const red = cbc('#e5484d')
  const tint = detail === '#ffffff' ? fill : detail
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  for (const q of shots) {
    if (q.towel || (q.w <= 6 && q.kind !== 'quake')) continue
    const px = q.x + q.w / 2
    const py = q.y + q.h / 2
    const vy = q.vy ?? 0
    const seed = (q.land ?? q.x) * 0.37
    if (q.kind === 'quake') {
      // çöken zemin: yerden fırlayan koyu çatlak dikenleri; ömrü bitmeye yakın sönük
      const base = Y(q.y + q.h)
      const fade = Math.min(1, (q.life ?? 1) / 0.25)
      c.fillStyle = rgba('#2a1a26', 0.9 * fade)
      c.strokeStyle = rgba(red, 0.85 * fade)
      c.lineWidth = Math.max(1, sc * 0.8)
      c.beginPath()
      c.moveTo(X(q.x), base)
      c.lineTo(X(q.x + q.w * 0.25), base - q.h * sc * 0.55)
      c.lineTo(X(q.x + q.w * 0.5), base - q.h * sc * (1 + 0.12 * Math.sin(t * 26 + seed)))
      c.lineTo(X(q.x + q.w * 0.75), base - q.h * sc * 0.6)
      c.lineTo(X(q.x + q.w), base)
      c.closePath()
      c.fill()
      c.stroke()
      continue
    }
    if (q.kind === 'low' || q.kind === 'high') {
      const fade = Math.min(1, (q.life ?? 1) / 0.2)
      const base = q.kind === 'low' ? q.y + q.h : q.y + q.h + BOSS.curtainDuck
      curtainAt(c, X(px), Y(base), sc, t, q.kind === 'low', Math.sign(q.vx) || 1, fade)
      continue
    }
    if (q.kind === 'trap') {
      trapAt(c, X(px), Y(q.y + q.h - 0.5), sc, t, 0, 1)
      continue
    }
    if (q.kind === 'orb' || q.kind === 'back') {
      orbAt(c, X(px), Y(py), Y(q.y + q.h + 2.5), sc, t, Math.sign(q.vx) || 1, fill, detail, q.kind === 'back')
      continue
    }
    if (q.kind === 'thrown') {
      // ezilip boss'a fırlayan yaratık: döne döne uçar, ardında üç altın iz (yolcuyu yakmaz: kırmızı hale yok)
      const d = Math.sign(q.vx) || 1
      const my = Y(q.y - 5)
      for (let i = 1; i <= 3; i++) {
        c.fillStyle = rgba('#ffd870', 0.5 - i * 0.12)
        c.beginPath()
        c.arc(X(px - d * i * 8), my, (4.4 - i) * sc, 0, Math.PI * 2)
        c.fill()
      }
      c.save()
      c.translate(X(px), my)
      c.rotate(d * t * 16)
      c.scale(sc, sc)
      c.translate(0, q.h / 2)
      drawMinion(c, city, d, t, fill, 1)
      c.restore()
      continue
    }
    if (q.kind === 'minion') {
      // Yardımcı (21 Aralık 2026, kullanıcı: "yerden çıkardığı iki yaratık"): tabelada ne çağrılıyorsa o çizilir (Kurşun Asker
      // oyuncak asker, Dev Seta yavru mantar…; `drawMinion`). Çağrıldığı an yerden yükselir (yalnız görünüm, kutu aynı), yürüdükçe
      // seker, kırmızı hale ve üstünde "bas" oku taşır
      const d = Math.sign(q.vx) || 1
      const age = BOSS.summonLife - (q.life ?? 0)
      const rise = Math.min(1, Math.max(0, age / 0.28))
      const out = 1 - (1 - rise) * (1 - rise)
      const hop = rise < 1 ? 0 : Math.abs(Math.sin(t * 9 + seed)) * 1.6
      const mx = X(px)
      const ground = Y(q.y + q.h)
      const my = ground - hop * sc
      c.fillStyle = rgba(red, 0.26 * out)
      c.beginPath()
      c.ellipse(mx, my - q.h * 0.45 * sc, q.w * 0.7 * sc, q.h * 0.8 * sc, 0, 0, Math.PI * 2)
      c.fill()
      if (rise < 1) {
        // toprak kabarır: yerde iki yana saçılan kırıntı
        c.fillStyle = rgba(snow ? '#e8f0fa' : '#8a6a4a', 0.8 * (1 - rise))
        for (let i = -2; i <= 2; i++) {
          c.beginPath()
          c.arc(mx + i * 3 * sc * (0.6 + rise), ground - (1 + Math.abs(i) * 0.5 + rise * 3 * (3 - Math.abs(i))) * sc, 0.9 * sc, 0, Math.PI * 2)
          c.fill()
        }
      }
      c.save()
      // yerin altından çıkar: zemin çizgisinin altını kırp, gövde aşağıdan yukarı kayar
      c.beginPath()
      c.rect(mx - 20 * sc, ground - 30 * sc, 40 * sc, 30 * sc)
      c.clip()
      c.translate(mx, my + (1 - out) * (q.h + 4) * sc)
      c.scale(sc, sc)
      drawMinion(c, city, d, t + seed, fill, age)
      c.restore()
      // üstünde "bas" oku: altın, koyu hatlı; yaratık boss'a fırlatılacak cephanedir
      if (rise >= 1) {
        const ay = my - (q.h + 8 + Math.sin(t * 8) * 1.4) * sc
        c.beginPath()
        for (const [ox, oy] of [[-1.5, -5], [1.5, -5], [1.5, -1], [4, -1], [0, 3.6], [-4, -1], [-1.5, -1]] as const) c.lineTo(mx + ox * sc, ay + oy * sc)
        c.closePath()
        c.fillStyle = '#ffd34d'
        c.strokeStyle = '#4a3010'
        c.lineWidth = Math.max(1, sc * 0.9)
        c.lineJoin = 'round'
        c.stroke()
        c.fill()
      }
      continue
    }
    if (q.land !== undefined && q.floor !== undefined) {
      // düşeceği yerde gölge: yaklaştıkça koyulaşır ve genişler; çevresinde içe daralan tehlike halkası
      const k = q.kind === 'rain' ? Math.max(0, Math.min(1, 1 - (q.floor - q.y - q.h) / BOSS.rainDrop)) : Math.max(0, Math.min(1, 1 - Math.abs(q.land - px) / 260))
      const hw = (7 + 4 * k) * sc
      const lx = X(q.land)
      const ly = Y(q.floor - 0.6)
      c.fillStyle = `rgba(26,16,36,${(0.22 + 0.4 * k).toFixed(3)})`
      c.beginPath()
      c.ellipse(lx, ly, hw, (1.3 + 0.8 * k) * sc, 0, 0, Math.PI * 2)
      c.fill()
      const rr = hw * (2 - 0.9 * k)
      c.strokeStyle = rgba(red, 0.3 + 0.5 * k)
      c.lineWidth = Math.max(1, sc * 0.7)
      c.beginPath()
      c.ellipse(lx, ly, rr, rr * 0.26, 0, 0, Math.PI * 2)
      c.stroke()
      c.fillStyle = rgba(accent, 0.5 + 0.5 * k)
      c.fillRect(lx - hw - 0.6 * sc, Y(q.floor - 2.4), 1.2 * sc, 2 * sc)
      c.fillRect(lx + hw - 0.6 * sc, Y(q.floor - 2.4), 1.2 * sc, 2 * sc)
    }
    if (q.kind === 'wave' || (q.g !== undefined && q.g < 60 && !q.land) || (q.g === undefined && q.h <= 7)) {
      // yerden giden dalga: zeminden kabaran, öne kıvrılan tepe; önünde köpük, ardında savrulan toz; gömüldükçe alçalır
      const ground = q.y + q.h + (q.kind === 'wave' ? 0 : 2)
      const fl = Math.round(ground / 16) * 16
      const hgt = Math.max(1.5, (fl - q.y) * (1 - 0.75 * ((q.rise ?? 0) / BOSS.waveRise)))
      const d = Math.sign(q.vx) || 1
      const base = Y(fl)
      const col = snow ? '#f4f8ff' : '#efe0c4'
      const body = snow ? '#bcd4ee' : '#f2cf8e'
      const deep = snow ? '#5a7090' : '#6a4a2a'
      const wob = Math.sin(t * 22 + seed) * 0.6
      // ardındaki toz: üç soluk top, geride küçülür
      for (let i = 1; i <= 3; i++) {
        c.fillStyle = rgba(col, 0.28 / i)
        c.beginPath()
        c.arc(X(px - d * (q.w * 0.5 + i * 4)), base - (hgt * 0.45 + i) * sc, (hgt * 0.5 - i * 0.6 + 1.5) * sc, 0, Math.PI * 2)
        c.fill()
      }
      // öne yatık tepe: arkası yayvan, önü dik
      const crest = () => {
        c.beginPath()
        c.moveTo(X(q.x - 3), base)
        c.bezierCurveTo(X(px - d * 3), base - hgt * 0.5 * sc, X(px - d * 1), base - (hgt * 1.3 + wob) * sc, X(px + d * 2), base - (hgt * 1.12 + wob) * sc)
        c.bezierCurveTo(X(px + d * (q.w * 0.5 + 1.5)), base - hgt * 0.95 * sc, X(px + d * (q.w * 0.5 + 2.5)), base - hgt * 0.3 * sc, X(px + d * (q.w * 0.5 + 2)), base)
      }
      // tehlike halesi (kırmızı kalın alt hat), sonra gövde ve kendi koyusundan ince hat
      crest()
      c.strokeStyle = rgba(red, 0.95)
      c.lineWidth = Math.max(4, sc * 3.6)
      c.stroke()
      c.closePath()
      c.fillStyle = body
      c.fill()
      c.strokeStyle = rgba(deep, 0.9)
      c.lineWidth = Math.max(1, sc * 0.7)
      c.stroke()
      // dipte koyuluk, sırtta ışık, kıvrımın ucunda köpük
      c.fillStyle = rgba(deep, 0.28)
      c.beginPath()
      c.ellipse(X(px), base - 0.8 * sc, q.w * 0.5 * sc, hgt * 0.2 * sc, 0, Math.PI, Math.PI * 2)
      c.fill()
      c.fillStyle = rgba(col, 0.9)
      c.beginPath()
      c.ellipse(X(px - d * 1.2), base - hgt * 0.78 * sc, q.w * 0.3 * sc, hgt * 0.2 * sc, -d * 0.35, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = rgba('#ffffff', 0.85)
      for (const [ox, oy, r] of [[0.42, 1.02, 1.2], [0.62, 0.66, 0.9], [0.16, 1.24, 0.7]] as const) {
        c.beginPath()
        c.arc(X(px + d * q.w * ox), base - (hgt * oy + wob * 0.5) * sc, r * sc, 0, Math.PI * 2)
        c.fill()
      }
      continue
    }
    // havadan gelen: iz, hale, çekirdek, dönen parıltı
    const rain = q.kind === 'rain'
    const r = rain ? 5 : 4
    const g = q.g ?? (rain ? BOSS.rainG : 0)
    const cxs = X(px)
    const cys = Y(py)
    c.save()
    c.translate(-cx * sc, -cy * sc)
    trail(c, px, py, q.vx, vy, g, r * 1.05, 0.12, sc, rgba(tint, 0.36))
    trail(c, px, py, q.vx, vy, g, r * 0.55, 0.08, sc, 'rgba(255,246,222,0.5)')
    c.restore()
    // hale: içte şehir rengi ışıma, dışta tehlike kırmızısı halka
    c.fillStyle = rgba(fill, 0.2)
    c.beginPath()
    c.arc(cxs, cys, (r + 3.2) * sc, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = rgba(red, 0.8)
    c.lineWidth = Math.max(1.5, sc * 1.1)
    c.beginPath()
    if (rain) {
      c.moveTo(X(px), Y(py + r + 2))
      c.quadraticCurveTo(X(px + r + 2.4), Y(py), X(px), Y(py - r - 1))
      c.quadraticCurveTo(X(px - r - 2.4), Y(py), X(px), Y(py + r + 2))
      c.closePath()
    } else c.arc(cxs, cys, (r + 1.1) * sc, 0, Math.PI * 2)
    c.stroke()
    c.fillStyle = fill
    c.strokeStyle = '#1e1626'
    c.lineWidth = Math.max(1, sc * 0.8)
    if (rain) {
      // düşen nesne: aşağı sivrilen damla/torba biçimi
      c.beginPath()
      c.moveTo(X(px), Y(py + r + 1))
      c.quadraticCurveTo(X(px + r + 1), Y(py), X(px), Y(py - r))
      c.quadraticCurveTo(X(px - r - 1), Y(py), X(px), Y(py + r + 1))
      c.closePath()
      c.fill()
      c.stroke()
      // gölge yanı (sağ) serin, ortada ayrıntı kuşağı
      c.fillStyle = 'rgba(40,24,60,0.24)'
      c.beginPath()
      c.moveTo(X(px), Y(py + r + 0.4))
      c.quadraticCurveTo(X(px + r + 0.4), Y(py), X(px + 0.6), Y(py - r + 1))
      c.quadraticCurveTo(X(px + r * 0.3), Y(py), X(px), Y(py + r + 0.4))
      c.fill()
      c.fillStyle = detail
      c.fillRect(X(px - 2.2), Y(py - 0.6), 4.4 * sc, 1.1 * sc)
    } else {
      c.beginPath()
      c.arc(cxs, cys, r * sc, 0, Math.PI * 2)
      c.fill()
      c.stroke()
      // gölgede serin hilal (sağ alt), ışıkta ince kenar (sol üst)
      c.fillStyle = 'rgba(40,24,60,0.28)'
      c.beginPath()
      c.arc(cxs, cys, (r - 0.5) * sc, -0.6, 2.2)
      c.quadraticCurveTo(X(px + r * 0.45), Y(py + r * 0.45), X(px + (r - 0.5) * Math.cos(-0.6)), Y(py + (r - 0.5) * Math.sin(-0.6)))
      c.fill()
      c.strokeStyle = 'rgba(255,250,236,0.55)'
      c.lineWidth = Math.max(1, sc * 0.5)
      c.beginPath()
      c.arc(cxs, cys, (r - 1) * sc, 3.3, 4.6)
      c.stroke()
      // ayrıntı kuşağı merminin dönüşüyle döner
      const a = t * 7 * (Math.sign(q.vx) || 1) + seed
      c.strokeStyle = detail
      c.lineWidth = Math.max(1, sc * 0.9)
      c.beginPath()
      c.moveTo(cxs - Math.cos(a) * (r - 1.6) * sc, cys - Math.sin(a) * (r - 1.6) * sc)
      c.lineTo(cxs + Math.cos(a) * (r - 1.6) * sc, cys + Math.sin(a) * (r - 1.6) * sc)
      c.stroke()
    }
    c.fillStyle = 'rgba(255,255,255,0.8)'
    c.beginPath()
    c.arc(X(px - 1.4), Y(py - 1.6), 1.1 * sc, 0, Math.PI * 2)
    c.fill()
    sparkle(c, X(px - r * 0.6), Y(py - r * 0.8), 2.4 * sc, t * 5 + seed, 'rgba(255,248,226,0.9)')
  }
  c.restore()
}

/**
 * Yeni hamlelerin ve öfke evresinin genel görünümü (boss'tan bağımsız; 18 Aralık 2026): kalkan baloncuğu ve arenanın iki
 * ucundaki plakalar (basılan plaka yanar), öfke evresinin kızıl ışığı ve kıvılcımları, ışınlanırken kaybolan boss'un yerinde
 * bırakıp gittiği halka. `behind` boss'tan önce (arkada kalan ışık), sonra çağrılırsa ön katman (kalkan) çizilir.
 */
export function drawBossAura(c: Ctx, b: Boss, cx: number, cy: number, sc: number, t: number, front: boolean) {
  if (b.state === 'sleep' || b.state === 'down' || b.hidden) return
  const X = (x: number) => (x - cx) * sc
  const Y = (y: number) => (y - cy) * sc
  const mx = X(b.x + b.w / 2)
  const my = Y(b.y + b.h / 2)
  c.save()
  // İkizler sürerken öfke ışığı yanmaz: gerçeği ele vermesin (ipucu gölgedir)
  if (!front && b.furious && !b.twinFrom) {
    // öfke: gövdenin arkasında kızıl ışık nabzı ve yükselen kıvılcımlar
    const pulse = 0.5 + 0.5 * Math.sin(t * 6)
    const r = Math.max(b.w, b.h) * (0.95 + 0.12 * pulse) * sc
    const g = c.createRadialGradient(mx, my, r * 0.2, mx, my, r)
    g.addColorStop(0, rgba(cbc('#ff6a3c'), 0.34 + 0.12 * pulse))
    g.addColorStop(1, rgba('#ff6a3c', 0))
    c.fillStyle = g
    c.beginPath()
    c.arc(mx, my, r, 0, Math.PI * 2)
    c.fill()
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.7 + i / 5) % 1
      sparkle(c, mx + Math.sin(i * 2.4 + t) * b.w * 0.5 * sc, my + (b.h * 0.4 - u * b.h * 1.5) * sc, 1.6 * sc, t * 3 + i, rgba('#ffd9a0', 0.8 * (1 - u)))
    }
  }
  if (front && b.state === 'hurt' && b.rageT !== undefined && b.rageT > 0.28 && b.rageT < 0.95) {
    // öfkelenme anı: gövdeden açılan iki kızıl halka ve dışa fırlayan çizgiler
    const u = (b.rageT - 0.28) / 0.67
    c.lineCap = 'round'
    for (const [lag, col] of [[0, cbc('#ff5a3c')], [0.22, '#ffd9a0']] as const) {
      const v = (u - lag) / (1 - lag)
      if (v <= 0) continue
      c.strokeStyle = rgba(col, 0.85 * (1 - v))
      c.lineWidth = Math.max(1, (2.6 - 1.8 * v) * sc)
      c.beginPath()
      c.ellipse(mx, my, (b.w * 0.6 + 34 * v) * sc, (b.h * 0.6 + 26 * v) * sc, 0, 0, Math.PI * 2)
      c.stroke()
    }
    c.strokeStyle = rgba(cbc('#ff5a3c'), 0.9 * (1 - u))
    c.lineWidth = Math.max(1, 1.3 * sc)
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2
      const r0 = (Math.max(b.w, b.h) * 0.75 + 16 * u) * sc
      c.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0)
      c.lineTo(mx + Math.cos(a) * (r0 + 7 * (1 - u) * sc), my + Math.sin(a) * (r0 + 7 * (1 - u) * sc))
    }
    c.stroke()
  }
  const cut = front && b.move === 'swipe' && b.state === 'attack' ? bossZone(b) : null
  if (cut) {
    // savurmanın kendisi: vuracağı şeridi baştan sona süpüren hilal; ucu parlak, ardı sönen üç iz, yerden kalkan toz.
    // Gövde kısa kalsa da kolun, kuyruğun ya da boynuzun nereye uzandığı görünür; son vuruş ucunda yere saplanır
    const u = Math.min(1, Math.max(0, 1 - b.timer / BOSS.swipeHold))
    const go = 1 - (1 - Math.min(1, u * 2.2)) ** 3
    const fade = 1 - Math.max(0, (u - 0.45) / 0.55)
    const d = b.dir
    const root = d > 0 ? cut.x : cut.x + cut.w
    const floor = cut.y + cut.h
    const slam = swipeSlam(b)
    for (let i = 2; i >= 0; i--) {
      const tip = root + d * cut.w * Math.max(0.12, go - i * 0.16)
      const top = floor - cut.h * (1.5 - i * 0.22)
      const g = c.createLinearGradient(X(root), 0, X(tip), 0)
      g.addColorStop(0, rgba('#ffd9a0', 0))
      g.addColorStop(1, rgba(i ? '#ffd9a0' : '#fff6e2', fade * (i ? 0.4 - i * 0.1 : 0.95)))
      c.fillStyle = g
      c.beginPath()
      c.moveTo(X(root), Y(top + 2))
      c.bezierCurveTo(X(root + (tip - root) * 0.6), Y(top - 3), X(tip), Y(top + 1), X(tip), Y(floor - 1))
      c.bezierCurveTo(X(tip - d * 6), Y(top + 7), X(root + (tip - root) * 0.55), Y(top + 2.5), X(root), Y(top + 2))
      c.fill()
    }
    const tx = root + d * cut.w * go
    c.fillStyle = rgba('#efe0c4', 0.6 * fade)
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.arc(X(tx - d * (4 + i * 8)), Y(floor - 2 - i * 0.6 - u * 5), (3.6 - i * 0.6) * (0.7 + u) * sc, 0, Math.PI * 2)
      c.fill()
    }
    if (slam) {
      c.strokeStyle = rgba('#fff6e2', fade)
      c.lineWidth = Math.max(1, 1.5 * sc)
      c.lineCap = 'round'
      c.beginPath()
      for (let i = -2; i <= 2; i++) {
        const a = -Math.PI / 2 + i * 0.5
        const r0 = 5 + 9 * u
        c.moveTo(X(tx + Math.cos(a) * r0), Y(floor - 1 + Math.sin(a) * r0))
        c.lineTo(X(tx + Math.cos(a) * (r0 + 8 * fade)), Y(floor - 1 + Math.sin(a) * (r0 + 8 * fade)))
      }
      c.stroke()
    }
  }
  if (!front && b.move === 'decoy' && b.state === 'warn') {
    // ayrılmadan önce gövde ışıldar: iki yana kayan soluk izler ve kıvılcımlar
    const k = Math.min(1, Math.max(0, 1 - b.timer / BOSS.decoyWarn))
    c.strokeStyle = rgba('#fff0c8', 0.25 + 0.45 * k)
    c.lineWidth = Math.max(1, sc * 0.9)
    c.beginPath()
    for (const d of [-1, 1]) {
      const ex = mx + d * (4 + 12 * k + 2 * Math.sin(t * 18)) * sc
      c.moveTo(ex + b.w * 0.5 * sc, my)
      c.ellipse(ex, my, b.w * 0.5 * sc, b.h * 0.55 * sc, 0, 0, Math.PI * 2)
    }
    c.stroke()
    for (let i = 0; i < 6; i++) {
      const a = t * 3 + (i * Math.PI) / 3
      sparkle(c, mx + Math.cos(a) * b.w * (0.7 + 0.3 * k) * sc, my + Math.sin(a) * b.h * 0.7 * sc, 2 * sc, t * 4 + i, rgba('#fff4dc', 0.5 + 0.5 * k))
    }
  }
  if (!front && b.move === 'pull' && b.n === 0 && (b.state === 'warn' || b.state === 'attack')) {
    // içine çekme: menzilin kenarları yerde işaretli, içeride boss'a doğru akan rüzgâr çizgileri (hamle sürdükçe sıklaşır)
    const k = b.state === 'attack' ? 1 : Math.min(1, Math.max(0, 1 - b.timer / BOSS.pullWarn))
    const fy = Y(b.floor - 0.5)
    c.lineCap = 'round'
    c.strokeStyle = rgba('#f4f0e6', 0.2 + 0.45 * k)
    c.lineWidth = Math.max(1, sc * 0.7)
    c.beginPath()
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const u = (t * (b.state === 'attack' ? 1.3 : 0.5) + i / 6) % 1
        const x = mx + side * BOSS.pullReach * (1 - u) * sc
        const y = fy - (3 + ((i * 7) % 24)) * sc
        const len = (3 + 7 * (1 - u)) * sc
        c.moveTo(x, y)
        c.lineTo(x - side * len, y)
      }
    }
    c.stroke()
    c.fillStyle = rgba(cbc('#e5484d'), 0.25 + 0.35 * k)
    for (const side of [-1, 1]) c.fillRect(mx + side * BOSS.pullReach * sc - 0.6 * sc, fy - 5 * sc, 1.2 * sc, 6 * sc)
  }
  if (b.move === 'skip') skipAt(c, b, X, Y, sc, t, front)
  if (front) roundDots(c, b, X, Y, sc)
  if (front && b.move === 'shadow') shadowAt(c, b, X, Y, sc, t)
  if (front && b.move === 'snare' && b.state === 'tired' && b.cols) {
    // yakalandı: kapan kapanır, zinciri boss'a dolanır
    const fy = Y(b.floor - 0.5)
    const tx = X(b.cols[0])
    const shut = Math.min(1, ((b.span ?? 0) - b.timer) / 0.12)
    const side = b.cols[0] < b.x + b.w / 2 ? -1 : 1
    for (const [w, col, dash] of [[3.4, '#2a1a2c', false], [2, '#b8a8b4', true]] as const) {
      c.strokeStyle = col
      c.lineWidth = Math.max(1, sc * w)
      c.setLineDash(dash ? [3 * sc, 1.6 * sc] : [])
      c.beginPath()
      c.moveTo(tx, fy - 3 * sc)
      c.quadraticCurveTo((tx + mx) / 2, fy + 1 * sc, mx + side * b.w * 0.5 * sc, Y(b.y + b.h * 0.72))
      c.quadraticCurveTo(mx, Y(b.y + b.h * 0.9), mx - side * b.w * 0.5 * sc, Y(b.y + b.h * 0.62))
      c.stroke()
    }
    c.setLineDash([])
    trapAt(c, tx, fy, sc, t, shut, 1)
  }
  if (!front && b.move === 'rally' && b.state === 'warn') {
    // top elde toplanır, yönü yerde oklarla belli; tutulan (hızlı) topta oklar sıklaşır
    const fast = b.aux === 1
    const k = Math.min(1, Math.max(0, 1 - b.timer / BOSS.rallyWarn))
    const red = cbc('#e5484d')
    const ox = b.dir > 0 ? b.x + b.w + 5 : b.x - 5
    c.strokeStyle = rgba(red, 0.5 + 0.45 * k)
    c.lineWidth = Math.max(1.5, sc * 1.4)
    c.fillStyle = rgba(fast ? '#a8f0ff' : '#ffe6a8', 0.4 + 0.5 * k)
    c.beginPath()
    c.arc(X(ox), Y(b.floor - 8), (2 + 4 * k) * sc, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    for (let i = 0; i < (fast ? 5 : 3); i++) {
      const u = (t * (fast ? 2.4 : 1.4) + i / (fast ? 5 : 3)) % 1
      const ax = X(ox + b.dir * (12 + u * 60))
      c.globalAlpha = Math.min(1, (1 - u) * 1.5) * (0.6 + 0.4 * k)
      c.fillStyle = rgba(red, 0.95)
      c.strokeStyle = rgba('#3a1a20', 0.8)
      c.lineWidth = Math.max(1, sc * 0.6)
      c.beginPath()
      c.moveTo(ax + b.dir * 4 * sc, Y(b.floor - 7))
      c.lineTo(ax - b.dir * 2 * sc, Y(b.floor - 11))
      c.lineTo(ax - b.dir * 2 * sc, Y(b.floor - 3))
      c.closePath()
      c.fill()
      c.stroke()
    }
    c.globalAlpha = 1
  }
  if (!front && b.move === 'teleport' && b.state === 'warn') {
    // ışınlanmadan önce gövde parıldar: halka daralır
    const k = Math.min(1, Math.max(0, 1 - b.timer / BOSS.tpWarn))
    c.strokeStyle = rgba('#d9c4ff', 0.3 + 0.5 * k)
    c.lineWidth = Math.max(1, sc * 0.8)
    c.beginPath()
    c.ellipse(mx, my, (b.w * (1.1 - 0.4 * k)) * sc, (b.h * (1.1 - 0.4 * k)) * sc, 0, 0, Math.PI * 2)
    c.stroke()
  }
  if (b.move === 'shield' && b.shield) {
    if (!front) {
      // tek plaka yerde (soluk mavi, nabız atan, üstünde aşağı ok) ve plakadan havadaki boss'a uzanan ışık bağı: "buna basarsan iner".
      // Bağ boss'un kalkanına bağlanır, kesik çizgiler plakadan yukarı akar
      const fy = Y(b.floor - 0.5)
      const [x] = platePoints(b)
      const pulse = 0.5 + 0.5 * Math.sin(t * 8)
      const px = X(x)
      const hw = (BOSS.plateReach - 2) * sc
      const top = Y(b.y + b.h)
      const bx = X(b.x + b.w / 2)
      c.strokeStyle = rgba('#9fe3ff', 0.25 + 0.25 * pulse)
      c.lineWidth = Math.max(1, sc * 0.9)
      c.setLineDash([3 * sc, 3 * sc])
      c.lineDashOffset = (t * 18 * sc) % (6 * sc)
      c.beginPath()
      c.moveTo(px, fy - 2 * sc)
      c.quadraticCurveTo(px, (fy + top) / 2, bx, top)
      c.stroke()
      c.setLineDash([])
      c.fillStyle = rgba('#7ad8ff', 0.3 + 0.25 * pulse)
      c.strokeStyle = 'rgba(30,50,80,0.85)'
      c.lineWidth = Math.max(1, sc * 0.8)
      c.beginPath()
      c.roundRect(px - hw, fy - 2.2 * sc, hw * 2, 3.2 * sc, 1.2 * sc)
      c.fill()
      c.stroke()
      const ay = fy - (9 + 2 * Math.sin(t * 7)) * sc
      c.fillStyle = rgba('#e8f8ff', 0.92)
      c.beginPath()
      c.moveTo(px, ay + 4 * sc)
      c.lineTo(px - 3 * sc, ay)
      c.lineTo(px + 3 * sc, ay)
      c.closePath()
      c.fill()
    } else {
      // kalkan baloncuğu: yarı saydam, kenarda parlak yay, içte soluk beyaz
      const r = Math.max(b.w, b.h) * 0.85 * sc
      const g = c.createRadialGradient(mx - r * 0.3, my - r * 0.35, r * 0.1, mx, my, r)
      g.addColorStop(0, 'rgba(240,250,255,0.35)')
      g.addColorStop(1, 'rgba(110,190,255,0.16)')
      c.fillStyle = g
      c.beginPath()
      c.arc(mx, my, r, 0, Math.PI * 2)
      c.fill()
      c.strokeStyle = 'rgba(210,240,255,0.8)'
      c.lineWidth = Math.max(1.5, sc * 1.1)
      c.stroke()
      c.strokeStyle = 'rgba(255,255,255,0.7)'
      c.lineWidth = Math.max(1, sc * 0.9)
      c.beginPath()
      c.arc(mx, my, r * 0.82, Math.PI * 1.15, Math.PI * 1.55)
      c.stroke()
    }
  }
  c.restore()
}

/**
 * Boss'un çağırdığı yardımcı, tabelasında söylendiği gibi (`BOSSES[şehir].taunt`): yerel birimde, taban ortası 0,0, yaklaşık
 * 12 px geniş, 9-13 px boy (çarpışma kutusu 12x9; şapka ve kulak üstüne taşar). d: baktığı yön. Bilinmeyen şehirde yumuşak yaratık.
 */
function drawMinion(c: Ctx, city: CityKey, d: number, t: number, fill: string, age: number) {
  const ink = '#2a1c26'
  const lw = 0.7
  const step = Math.sin(t * 11)
  const shape = (f: () => void, col: string, line = ink) => {
    c.beginPath()
    f()
    c.fillStyle = col
    c.fill()
    c.strokeStyle = line
    c.lineWidth = lw
    c.stroke()
  }
  const eye = (x: number, y: number, r = 1.1) => {
    c.fillStyle = '#fff8e8'
    c.beginPath()
    c.arc(x * d, y, r, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = ink
    c.beginPath()
    c.arc((x + 0.4) * d, y, r * 0.5, 0, Math.PI * 2)
    c.fill()
  }
  const legs = (col: string, x = 2.2, len = 2.6) => {
    c.strokeStyle = col
    c.lineWidth = 1.6
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(-x, -len)
    c.lineTo(-x + step * 0.9, -0.4)
    c.moveTo(x, -len)
    c.lineTo(x - step * 0.9, -0.4)
    c.stroke()
  }
  switch (city) {
    case 'kopenhag': {
      // oyuncak asker: siyah kalpak, kırmızı ceket, çapraz beyaz kayış, mavi pantolon, omzunda tüfek
      legs('#24345e', 1.6, 3.4)
      shape(() => c.roundRect(-3.2, -8.6, 6.4, 5.6, 1.2), '#d8433a')
      c.strokeStyle = '#f4efe2'
      c.lineWidth = 0.8
      c.beginPath()
      c.moveTo(-3, -8.2)
      c.lineTo(3, -3.4)
      c.moveTo(3, -8.2)
      c.lineTo(-3, -3.4)
      c.stroke()
      shape(() => c.roundRect(-2.4, -11.6, 4.8, 3.2, 1.4), '#f1c9a0')
      eye(0.9, -10.2, 0.7)
      shape(() => c.roundRect(-2.8, -16, 5.6, 4.8, [2.6, 2.6, 0.6, 0.6]), '#1d1a24', '#0c0a10')
      c.fillStyle = '#e8c35a'
      c.fillRect(-2.8, -11.8, 5.6, 0.7)
      c.strokeStyle = '#6a4a2a'
      c.lineWidth = 0.9
      c.beginPath()
      c.moveTo(-3.4 * d, -4)
      c.lineTo(-3.4 * d, -13)
      c.stroke()
      break
    }
    case 'dubrovnik': {
      // küçük taş yüz: çeşme maskaronunun yavrusu, ağzından damla
      shape(() => c.ellipse(0, -5, 5.4, 5, 0, 0, Math.PI * 2), '#c9c2b2', '#6a6458')
      c.fillStyle = 'rgba(80,70,60,0.35)'
      c.beginPath()
      c.ellipse(1.2 * d, -3.4, 3.6, 2.6, 0, 0, Math.PI)
      c.fill()
      eye(1.6, -6.4, 0.9)
      eye(-1, -6.4, 0.9)
      shape(() => c.ellipse(0.4 * d, -2.8, 1.4, 1, 0, 0, Math.PI * 2), '#3a3430', '#3a3430')
      c.fillStyle = '#7ad8ff'
      c.beginPath()
      c.arc(0.4 * d, -1 + ((t * 2) % 1) * 1.2, 0.6, 0, Math.PI * 2)
      c.fill()
      break
    }
    case 'sevilla': {
      // yavru mantar: krem sap, bal rengi şapka, açık benekler
      shape(() => c.roundRect(-2.4, -5.4, 4.8, 5.2, 1.4), '#f0e2c4', '#8a6a44')
      eye(1, -3.4, 0.8)
      shape(() => c.ellipse(0, -6, 6, 3.8, 0, Math.PI, 0), '#d99a3a', '#7a4a1a')
      c.fillStyle = '#fff2d2'
      for (const [x, y] of [[-3, -7.4], [0.6, -8.6], [3.4, -7]]) {
        c.beginPath()
        c.arc(x, y, 0.8, 0, Math.PI * 2)
        c.fill()
      }
      break
    }
    case 'quebec': {
      // mini kardan adam: iki kar topu, kırmızı kuşak ve bere
      shape(() => c.arc(0, -3.4, 3.6, 0, Math.PI * 2), '#f6f9ff', '#8aa0bc')
      shape(() => c.arc(0, -8.4, 2.8, 0, Math.PI * 2), '#f6f9ff', '#8aa0bc')
      c.fillStyle = '#d8433a'
      c.fillRect(-3, -6.2, 6, 1.2)
      eye(1, -8.8, 0.6)
      c.fillStyle = '#ee8a2a'
      c.beginPath()
      c.moveTo(1.8 * d, -8)
      c.lineTo(3.8 * d, -7.7)
      c.lineTo(1.8 * d, -7.4)
      c.fill()
      shape(() => c.ellipse(0, -10.6, 2.6, 1.6, 0, Math.PI, 0), '#d8433a', '#7a2020')
      break
    }
    case 'hanoi': {
      // yavru kaplumbağa: yeşil kabuk, altın desen, başı önde
      legs('#7aa060', 3, 1.6)
      shape(() => c.ellipse(4.6 * d, -2.6, 1.8, 1.5, 0, 0, Math.PI * 2), '#9cc07a', '#4a6a34')
      eye(5, -3, 0.5)
      shape(() => c.ellipse(0, -2.4, 5, 3.8, 0, Math.PI, 0), '#4f8a4a', '#26502a')
      c.strokeStyle = '#e8c35a'
      c.lineWidth = 0.6
      c.beginPath()
      c.moveTo(-2.4, -2.6)
      c.lineTo(-1, -5)
      c.lineTo(1, -5)
      c.lineTo(2.4, -2.6)
      c.stroke()
      break
    }
    case 'porto': {
      // mini fıçı: meşe dilimleri, iki demir çember, yuvarlanır gibi sallanır
      c.rotate(Math.sin(t * 9) * 0.12)
      shape(() => c.roundRect(-4, -9, 8, 9, 2.4), '#9a5a32', '#4a2a14')
      c.strokeStyle = '#3a3438'
      c.lineWidth = 0.9
      c.beginPath()
      c.moveTo(-4, -7)
      c.lineTo(4, -7)
      c.moveTo(-4, -2)
      c.lineTo(4, -2)
      c.stroke()
      eye(1.2, -4.6, 0.8)
      eye(-1.2, -4.6, 0.8)
      break
    }
    case 'oaxaca': {
      // küçük alebrije: pembe gövde, sarı ve turkuaz desen, kıvrık kuyruk
      legs('#3a8a9a', 2.4, 2)
      c.strokeStyle = '#e8c35a'
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(-4 * d, -4)
      c.quadraticCurveTo(-7 * d, -6 + Math.sin(t * 6), -5.4 * d, -8)
      c.stroke()
      shape(() => c.ellipse(0, -4.4, 4.6, 3, 0, 0, Math.PI * 2), '#e25a9a', '#6a1a4a')
      shape(() => c.ellipse(3.6 * d, -7, 2.4, 2.2, 0, 0, Math.PI * 2), '#e25a9a', '#6a1a4a')
      c.fillStyle = '#ffe36a'
      for (const x of [-2, 0, 2]) c.fillRect(x - 0.4, -6, 0.8, 1.6)
      c.fillStyle = '#3ad0c0'
      c.fillRect(-2.6, -3.4, 5.2, 0.8)
      eye(4.2, -7.4, 0.7)
      break
    }
    case 'aksaray': {
      // yavru deve: ince bacak, tek hörgüç, kıvrık boyun, kırmızı heybe
      legs('#8a6236', 2.4, 3.4)
      shape(() => {
        c.moveTo(-4.2, -3)
        c.quadraticCurveTo(-4.2, -6.2, -1.8, -6.4)
        c.quadraticCurveTo(0, -10, 1.8, -6.4)
        c.quadraticCurveTo(4.2, -6.2, 4.2, -3)
        c.closePath()
      }, '#d2a064', '#6a4420')
      c.fillStyle = '#c8403a'
      c.fillRect(-1.6, -6, 3.2, 2.2)
      c.strokeStyle = '#6a4420'
      c.lineWidth = 2.6
      c.beginPath()
      c.moveTo(3.4 * d, -4.4)
      c.quadraticCurveTo(6.4 * d, -4.6, 5.6 * d, -9)
      c.stroke()
      c.strokeStyle = '#d2a064'
      c.lineWidth = 1.5
      c.stroke()
      shape(() => c.ellipse(6.4 * d, -9.8, 2.3, 1.5, 0, 0, Math.PI * 2), '#d2a064', '#6a4420')
      eye(6.4, -10.3, 0.6)
      break
    }
    case 'toronto': {
      // yavru rakun: gri gövde, siyah göz maskesi, halkalı kuyruk
      legs('#4a4650', 2.2, 2.2)
      c.lineCap = 'butt'
      for (let i = 0; i < 4; i++) {
        c.strokeStyle = i % 2 ? '#3a3640' : '#a8a2a8'
        c.lineWidth = 2.4 - i * 0.2
        c.beginPath()
        c.moveTo((-3 - i * 1.4) * d, -4 - i * 0.9)
        c.lineTo((-4.5 - i * 1.4) * d, -4.9 - i * 0.9 + Math.sin(t * 6) * 0.3)
        c.stroke()
      }
      shape(() => c.ellipse(0, -3.8, 4, 3, 0, 0, Math.PI * 2), '#8e8890', '#3a3640')
      shape(() => c.arc(0.2 * d, -10.2, 1.2, 0, Math.PI * 2), '#8e8890', '#3a3640')
      shape(() => c.arc(3.4 * d, -10.2, 1.2, 0, Math.PI * 2), '#8e8890', '#3a3640')
      shape(() => c.ellipse(1.8 * d, -7.8, 3.2, 2.6, 0, 0, Math.PI * 2), '#c4bec2', '#3a3640')
      c.fillStyle = '#2e2a34'
      c.beginPath()
      c.ellipse(2.2 * d, -8.2, 2.8, 1.1, 0, 0, Math.PI * 2)
      c.fill()
      eye(1.2, -8.2, 0.7)
      eye(3.2, -8.2, 0.7)
      break
    }
    case 'sian': {
      // little clay soldier: topknot, plated tunic with pale rivets, a short spear on the shoulder
      legs('#6a3428', 1.8, 2.8)
      c.strokeStyle = '#7a4a34'
      c.lineWidth = 0.9
      c.beginPath()
      c.moveTo(-3.6 * d, -1.6)
      c.lineTo(-3.6 * d, -15)
      c.stroke()
      shape(() => {
        c.moveTo(-3.6 * d, -15)
        c.lineTo(-4.6 * d, -15)
        c.lineTo(-3.6 * d, -18)
        c.lineTo(-2.6 * d, -15)
        c.closePath()
      }, '#d8b48c', '#5a2c22')
      shape(() => {
        c.moveTo(-2.8, -8.2)
        c.lineTo(2.8, -8.2)
        c.lineTo(4.2, -2)
        c.lineTo(-4.2, -2)
        c.closePath()
      }, '#c07850', '#5a2c22')
      c.strokeStyle = 'rgba(90,40,34,0.5)'
      c.lineWidth = 0.5
      c.beginPath()
      for (const y of [-6.4, -4.4]) {
        c.moveTo(-3.6, y)
        c.lineTo(3.6, y)
      }
      c.moveTo(0, -8)
      c.lineTo(0, -2.2)
      c.stroke()
      c.fillStyle = '#f0d0a4'
      for (const [x, y] of [[-1.8, -5.4], [1.8, -5.4], [-2, -3.2], [2, -3.2]]) c.fillRect(x - 0.35, y - 0.35, 0.7, 0.7)
      shape(() => c.ellipse(0.6 * d, -13.6, 1.7, 1.5, 0, 0, Math.PI * 2), '#8a4a38', '#5a2c22')
      shape(() => c.ellipse(0, -10.6, 3, 2.9, 0, 0, Math.PI * 2), '#d49468', '#5a2c22')
      eye(0.4, -10.6, 0.8)
      eye(2, -10.6, 0.8)
      break
    }
    case 'nurnberg': {
      // yürüyen ceviz: iki yarım kabuk, dikiş çizgisi, kıvrımlı damar, küçük kırmızı bere, siyah çizmeler
      legs('#2c2632', 2, 2.4)
      c.rotate(step * 0.07)
      shape(() => c.ellipse(0, -6, 5, 4.7, 0, 0, Math.PI * 2), '#c08a50', '#56301c')
      c.fillStyle = 'rgba(80,40,40,0.24)'
      c.beginPath()
      c.ellipse(1.4, -4.2, 3.8, 2.8, 0, 0, Math.PI)
      c.fill()
      c.fillStyle = 'rgba(255,232,180,0.6)'
      c.beginPath()
      c.ellipse(-2.2, -8.4, 1.6, 0.9, -0.5, 0, Math.PI * 2)
      c.fill()
      c.strokeStyle = '#7c4c28'
      c.lineWidth = 0.7
      c.beginPath()
      c.moveTo(-1 * d, -10.6)
      c.quadraticCurveTo(-2.6 * d, -6, -1 * d, -1.4)
      c.moveTo(-3 * d, -8.6)
      c.quadraticCurveTo(-4.4 * d, -7, -3.2 * d, -5.4)
      c.moveTo(-3.4 * d, -4.4)
      c.lineTo(-2.4 * d, -3)
      c.stroke()
      eye(0.8, -6.8, 1)
      eye(3.2, -6.8, 1)
      shape(() => {
        c.moveTo(-3 * d, -9.8)
        c.quadraticCurveTo(-1.4 * d, -14.4, 3 * d, -10)
        c.closePath()
      }, '#d23c34', '#5a1420')
      c.fillStyle = '#fbf6ea'
      c.beginPath()
      c.arc(-1.4 * d, -13, 1, 0, Math.PI * 2)
      c.fill()
      break
    }
    case 'ulanbator': {
      // kurt yavrusu: sıcak kum post, dik kulak, uzun burun, kabarık kuyruk
      legs('#6e4630', 2.6, 2.6)
      shape(() => c.ellipse(-5 * d, -5.4 + Math.sin(t * 8) * 0.4, 2.8, 1.4, -0.5 * d, 0, Math.PI * 2), '#dcb47c', '#5c3828')
      shape(() => c.ellipse(-0.4 * d, -4.2, 4.2, 2.7, 0, 0, Math.PI * 2), '#dcb47c', '#5c3828')
      for (const ex of [1.4, 3.6])
        shape(() => {
          c.moveTo((ex - 1) * d, -9)
          c.lineTo(ex * d, -12.4)
          c.lineTo((ex + 1) * d, -9)
          c.closePath()
        }, '#85503a', '#5c3828')
      shape(() => c.arc(2.6 * d, -8, 2.5, 0, Math.PI * 2), '#dcb47c', '#5c3828')
      shape(() => c.ellipse(4.8 * d, -7.2, 1.9, 1.1, 0, 0, Math.PI * 2), '#fff0d4', '#5c3828')
      eye(3, -8.6, 0.6)
      c.fillStyle = ink
      c.beginPath()
      c.arc(6.5 * d, -7.5, 0.6, 0, Math.PI * 2)
      c.fill()
      break
    }
    case 'vancouver':
    case 'varanasi': {
      // yavru: Vancouver'da ayı yavrusu (kahve), Varanasi'de makak yavrusu (bej yüzlü, uzun kuyruklu)
      const monkey = city === 'varanasi'
      const fur = monkey ? '#a8875e' : '#7a5236'
      const edge = monkey ? '#5a4024' : '#3a2214'
      legs(edge, 2.2, 2.4)
      if (monkey) {
        c.strokeStyle = fur
        c.lineWidth = 1
        c.beginPath()
        c.moveTo(-3.4 * d, -3.4)
        c.quadraticCurveTo(-7 * d, -4, -6 * d, -8 + Math.sin(t * 5))
        c.stroke()
      }
      shape(() => c.ellipse(0, -4, 4, 3.2, 0, 0, Math.PI * 2), fur, edge)
      shape(() => c.arc(1.6 * d, -8.4, 3, 0, Math.PI * 2), fur, edge)
      shape(() => c.arc(-0.4 * d, -11, 1.1, 0, Math.PI * 2), fur, edge)
      shape(() => c.arc(3.2 * d, -10.8, 1.1, 0, Math.PI * 2), fur, edge)
      shape(() => c.ellipse(2.6 * d, -7.6, 1.8, 1.4, 0, 0, Math.PI * 2), monkey ? '#e8c8a4' : '#b08a64', edge)
      eye(2.4, -9, 0.6)
      c.fillStyle = ink
      c.beginPath()
      c.arc(3.8 * d, -7.8, 0.5, 0, Math.PI * 2)
      c.fill()
      break
    }
    default: {
      // yumuşak yaratık (şehre özgü çizimi yazılmamış yardımcı)
      shape(() => c.ellipse(0, -4.2, 6, 4.5, 0, 0, Math.PI * 2), fill, ink)
      c.fillStyle = 'rgba(40,24,60,0.26)'
      c.beginPath()
      c.ellipse(d, -2.2, 4.8, 2.5, 0, 0, Math.PI)
      c.fill()
      eye(2.2, -5, 1.5)
    }
  }
  // çıkarken toz yerine hafif parlama (çağrılma anı)
  if (age < 0.4) {
    c.fillStyle = rgba('#fff4dc', 0.5 * (1 - age / 0.4))
    c.beginPath()
    c.arc(0, -5, 7 * (0.6 + age), 0, Math.PI * 2)
    c.fill()
  }
}
