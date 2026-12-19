/**
 * Kamera: DOM'suz, saf hesap (render.ts kullanır, tests/camera.test.ts kanıtlar).
 *
 * Kural: kameranın ekrandaki her hareketi saate bağlıdır, kareye değil. 60, 120, 144 ya da 240 Hz'de aynı
 * saniyede aynı yere varır; sarsıntı her karede rastgele sayı çekmez (yüksek Hz'de titreme olur), zamanla
 * dalgalanır. Yeni kamera davranışı eklerken bu dosyaya ekle ve testi genişlet.
 */
import { FAST_RUN, NITRO, ONEWAY, PHYS, SKY_ROWS, SPIKE_UP, SWIM, WATER, type World } from './sim'
import { T } from './types'

export const CAM = {
  /** her saniye hedefe kalan mesafenin bu kadarı kalır (üstel yaklaşım: kare hızından bağımsız) */
  follow: 0.0015,
  /** dikeyde biraz daha yavaş */
  followY: 0.0015 ** 0.8,
  /** boss dövüşünde bir tık yumuşak */
  boss: 0.006,
  bossY: 0.006 ** 0.8,
  /** koşu yönüne bakış payı */
  lead: 28,
  /** hıza göre bakış payı; dash hızı sayılmaz, yoksa kamera dash'te ileri fırlayıp geri teper */
  leadVel: 0.15,
  /** aşağı bakış da yumuşakça açılır ve kapanır */
  lookKeep: 0.2,
  /** ölü bölge: karakter kadrajın ortasındaki bu genişlikte (ekran oranı) kaldıkça kamera kımıldamaz */
  window: 0.035,
  /** dash itmesi: kadraj dash yönünün tersine bu kadar (dünya pikseli) yaslanıp yumuşakça döner; rastgele titreme yok */
  kick: 0.4,
  /** olay sarsıntılarının (ölüm, boss, sert iniş) genlik çarpanı: düşük kortizol, ekran yormaz (sarsıntı ayarı varsayılan kapalı) */
  shakeGain: 0.35,
  /** sarsıntının saniyede kalan oranı (üstel sönme; 6'lık sarsıntı ~0,3 sn'de belli belirsizleşir) */
  shakeKeep: 0.00004,
  kickTime: 0.22,
  /** önünde engel (çukur, diken, su) varken bakış payı bu oranla büyür: atlanacak yer kadrajda (25 Kasım 2026: yarıya indi,
   *  engebeli yolda kadraj ileri geri salınıyordu; bakış ve aşağı bakış daha yavaş açılıp kapanır) */
  hazardLead: 0.3,
  /** engel aranan uzaklık (karo, baktığı yönde) */
  hazardScan: 7,
  /** tırmanırken (halat, duvar, baca, yükseliş) kadraj ekranın bu oranı kadar yukarı açılır */
  climbUp: 0.2,
  /** bakış payı kritik sönümlü yayla kayar (sn başına kalan oran): dönüşte hız sürekli, aşma yok; eski birinci derece 0,12 idi */
  leadSpring: 0.01,
  /** bakış payı bu süre (sn) boyunca tersine bakış sürmedikçe dönmez (joystick eşiğinde titreyen yön kadrajı savurmasın) */
  turnHold: 0.12,
  /** yükselirken ya da düşerken karakter kadrajın bu bandının dışına çıkarsa dikey takip çevikleşir ve hıza göre önden gider */
  chaseFeed: 0.15,
  /** bulmaca ögesi (ışın alıcısı) yakındayken kadraja alınır: en çok ekranın bu oranı kadar kayar */
  poiMax: 0.3,
  /** bulmaca ögesine bu uzaklıktan (karo) sonra kadraja çekilmez; yarısında tam çekilir */
  poiNear: 10,
  /** uzak yeniden doğuşta / portalda kadraj kesilir, bu süre (sn) boyunca karartıdan açılır */
  cutFade: 0.28,
} as const

/** Kameranın kare arası durumu: konum ve yumuşatılmış takip payları */
export interface CamState {
  x: number
  y: number
  /** havadayken sabit kalan basılan yükseklik */
  feet?: number
  /** yumuşatılmış bakış payı (dünya pikseli) */
  lead?: number
  /** yumuşatılmış aşağı bakış (dünya pikseli) */
  look?: number
  /** ölü bölgenin çapası: karakter ortası bu noktadan pencere kadar uzaklaşınca çapa onu izler */
  anchor?: number
  /** dikey yay takibinin hızı (dünya pikseli / sn): zıplama, iniş ve basamakta kadraj sıçramaz */
  vy?: number
  /** bakış payı yayının hızı (dünya pikseli / sn) */
  leadV?: number
  /** kararlı bakış yönü (±1) ve tersine bakışın süresi */
  dir?: 1 | -1
  dirT?: number
  /** yumuşatılmış tırmanış (0..1): halat, duvar, baca; sıçrama başında kadraj oynamaz */
  climb?: number
  /** dikey takip çevik mi (0..1, yumuşak): karakter bandın dışında */
  chase?: number
  /** bulmaca ögesinin kadraja çekme payı (dünya pikseli, yumuşatılmış) */
  poiX?: number
  poiY?: number
}

/** Üstel yaklaşım: kaç karede çağrılırsa çağrılsın aynı sürede aynı yere varır. */
export function approach(cur: number, target: number, dt: number, keep: number) {
  return cur + (target - cur) * (1 - Math.pow(keep, dt))
}

/**
 * Kritik sönümlü yay (25 Kasım 2026; dikey takip): kamera hedefe salınmadan, hızı sürekli değişerek yaklaşır. Birinci
 * dereceden yaklaşımda hedef değişince kameranın hızı bir anda sıçrıyor (inişte, basamakta, yüksek yere çıkınca kadraj
 * "tık" diye kımıldıyordu). `keep` üstel yaklaşımdaki oranla aynı anlamda: ω = 2·(−ln keep) seçilir, sabit hızda giden
 * hedefin gerisinde kalma payı birinci derecedekiyle aynıdır (2v/ω = v/λ). Adım kapalı biçimde hesaplanır (hedef adım
 * boyunca sabit): kare hızından bağımsız. [yeni konum, yeni hız] döndürür.
 */
export function spring(cur: number, vel: number, target: number, dt: number, keep: number): [number, number] {
  const w = -2 * Math.log(keep)
  const c1 = cur - target
  const c2 = vel + w * c1
  const e = Math.exp(-w * dt)
  return [target + (c1 + c2 * dt) * e, (c2 - w * (c1 + c2 * dt)) * e]
}

/**
 * Sarsıntı ötelemesi: zamana bağlı yumuşak dalga (dünya pikseli). Kare hızı değişse de aynı görünür.
 * Dalga 7-13 Hz'de (eskiden 13-24 Hz: göz yoran vızıltı). Küçük sarsıntılar karesiyle küçülür (2'nin altı belli belirsiz),
 * büyükler (ölüm, boss) aynı güçte kalır: her düğmede, her inişte ekran titremez.
 */
export function shakeOffset(t: number, amp: number): [number, number] {
  if (amp <= 0) return [0, 0]
  const a = amp * Math.min(1, amp / 3) * 0.5
  const x = Math.sin(t * 47) * 0.6 + Math.sin(t * 73 + 1.7) * 0.4
  const y = Math.sin(t * 53 + 0.6) * 0.6 + Math.sin(t * 79 + 2.9) * 0.4
  return [x * a, y * a]
}

/**
 * Dash itmesi: kalkıştan bu yana geçen süreye (sn) göre kadrajın dash yönünün tersine yaslanma oranı (0..1).
 * Hızlı yükselir, yavaşça (ease-out) sıfıra döner; tek bir yumuşak tümsek, salınım yok.
 */
export function kickOffset(age: number): number {
  if (age < 0 || age >= CAM.kickTime) return 0
  const u = age / CAM.kickTime
  return Math.min(1, u * 6) * (1 - u) * (1 - u)
}

/**
 * Dash kick as a frame offset [x, y] (world px): the frame leans against the dash direction and settles back. An upward
 * (or diagonal-up) dash never leans the frame down towards the ground (that showed more floor and read as a screen
 * shake): its vertical part is dropped and the frame goes slightly ahead instead (up), half as strong.
 */
export function kickShift(age: number, dx: number, dy: number, gain = 1): [number, number] {
  const k = kickOffset(age) * CAM.kick * gain
  return [-dx * k, dy < 0 ? dy * k * 0.5 : -dy * k]
}

/**
 * Aşağı bakış (dünya pikseli): karakterin baktığı yönde birkaç karo içinde bir düşüş varsa, ineceği yer görünsün diye
 * kadraj aşağı kayar; düşerken de aşağıya bakılır. Yüksek bir duvarın üstünde oyuncu boşluğa kör atlamaz.
 */
export function lookDown(w: World, vh: number, floorY?: number): number {
  const p = w.player
  // measured from the last standing height while the player is above it (a jump or an upward dash is not a ledge ahead)
  const feet = Math.floor((Math.max(p.y + p.h, floorY !== undefined && !p.hang && p.wallDir === 0 && !inChimney(w) ? floorY : 0) + 1) / T)
  const cx = Math.floor((p.x + p.w / 2) / T)
  let drop = 0
  // yalnız kenara yaklaşınca: uzaktaki her çukur kadrajı oynatmasın
  for (let d = 1; d <= 3; d++) {
    const tx = cx + p.facing * d
    let ty = feet
    // ilk basılacak yer (zemin, tahta ya da su: tehlike de görünmeli)
    while (ty < w.rows && !w.isSolid(tx, ty) && w.tile(tx, ty) !== ONEWAY && w.tile(tx, ty) !== WATER && w.tile(tx, ty) !== SWIM) ty++
    drop = Math.max(drop, (ty - feet) * T)
  }
  const ahead = drop > 3 * T ? drop * 0.6 : 0
  // looking down while falling only counts once the fall is below the last standing height (`floorY`): a jump or an
  // upward dash that comes back to the same ledge must not slide the frame towards the ground
  const fallBelow = floorY === undefined ? 1 : Math.max(0, Math.min(1, (p.y + p.h - floorY) / (2 * T)))
  const falling = p.vy > 0 && !p.grounded ? p.vy * 0.12 * fallBelow : 0
  return Math.min(vh * 0.25, Math.max(ahead, falling))
}

/**
 * Önündeki engel (0..1): baktığı yönde birkaç karo içinde ayak hizasında çukur, diken ya da öldüren su varsa 1'e yaklaşır
 * (yakın olan daha ağır basar). Kadraj atlanacak yeri önceden gösterir; saf hesap, yalnız haritaya ve konuma bağlı.
 */
export function hazardAhead(w: World): number {
  const p = w.player
  const feet = Math.floor((p.y + p.h + 1) / T)
  const cx = Math.floor((p.x + p.w / 2) / T)
  for (let d = 2; d <= CAM.hazardScan; d++) {
    const tx = cx + p.facing * d
    const t = w.tile(tx, feet)
    const hole = !w.isSolid(tx, feet) && t !== ONEWAY && !w.isSolid(tx, feet + 1) && !w.isSolid(tx, feet + 2)
    if (t === SPIKE_UP || t === WATER || w.tile(tx, feet - 1) === SPIKE_UP || hole) return 1 - (d - 2) / (CAM.hazardScan - 1)
  }
  return 0
}

/**
 * İniş tahmini (dünya pikseli, ayakların ineceği y) : havadayken karakterin yolu (yatay hız sabit, yerçekimi, düşüş
 * sınırı) adım adım izlenir; ilk değeceği zemin, tahta ya da su bulunur. Altında hiçbir şey yoksa (çukur) bölümün dibi.
 * Kamera bununla karakterle ineceği yeri birlikte kadraja alır: boşluğa kör atlanmaz.
 */
export function landingY(w: World): number | null {
  const p = w.player
  if (p.grounded || p.dead || p.hang || p.swim || p.wallDir !== 0) return null
  let x = p.x + p.w / 2
  let y = p.y + p.h
  let vy = p.vy
  const vx = Math.max(-PHYS.run * 1.6, Math.min(PHYS.run * 1.6, p.vx))
  const dt = 1 / 30
  for (let i = 0; i < 75; i++) {
    vy = Math.min(PHYS.fallMax, vy + PHYS.gravity * dt)
    const ny = y + vy * dt
    x += vx * dt
    if (vy > 0) {
      // bu adımda geçilen satırlar: ilk dolu yüzey
      for (let ty = Math.floor(y / T); ty <= Math.floor(ny / T); ty++) {
        const tx = Math.floor(x / T)
        if (ty >= w.rows) return w.rows * T
        const t = w.tile(tx, ty)
        if (w.isSolid(tx, ty) || t === ONEWAY || t === WATER || t === SWIM) return ty * T
      }
    }
    y = ny
    if (y >= w.rows * T) return w.rows * T
  }
  return null
}

/** Tırmanıyor mu: halatta asılı, duvara tutunmuş ya da hızla yükseliyor (yukarıdaki yol görünsün) */
export function climbing(w: World): boolean {
  const p = w.player
  // duvarda aşağı kayarken yukarı bakmaz: yalnız tutunup dururken ya da yükselirken
  return !p.dead && (p.hang === 1 || (p.wallDir !== 0 && p.vy < 40) || (!p.grounded && p.vy < -PHYS.jumpV * 0.6 && p.hang === 0 && !p.swim))
}

/** Baca: karakterin hizasında iki yanında da (3 karo içinde) dolu duvar var; yükselen karakter orada yukarıyı görmeli */
export function inChimney(w: World): boolean {
  const p = w.player
  const cy = Math.floor((p.y + p.h / 2) / T)
  const cx = Math.floor((p.x + p.w / 2) / T)
  let left = false
  let right = false
  for (let d = 1; d <= 3; d++) {
    if (w.isSolid(cx - d, cy)) left = true
    if (w.isSolid(cx + d, cy)) right = true
  }
  return left && right
}

/**
 * Ekran kesimine göre kadraj payları (saf, en-boy oranına bağlı): dikey ekranda yatay yer az, bu yüzden bakış payı
 * orantılı büyür (koşu yönü görünür); alt kısmı dokunmatik kontroller kapladığından karakter biraz yukarıda durur.
 * Geniş yatay telefonda (2,2:1) bakış payı biraz daha uzar. `anchor`: karakterin dikeyde durduğu oran.
 */
export function frameShape(vw: number, vh: number): { anchor: number; leadFrac: number; short: number; tall: number } {
  const aspect = vw / vh
  const tall = Math.max(0, Math.min(1, (1 - aspect) / 0.38))
  const wide = Math.max(0, Math.min(1, (aspect - 1.6) / 0.6))
  // kısa ve geniş (telefon yatay, ~2:1 ve üstü): yürüyüş çizgisi aşağıda (~%80), fazla satır üstte ve ileride görünür.
  // Landscape screens frame the walk line low so the ground strip stays small and the level above shows (user, 19 Dec 2026:
  // "the ground takes too much space"): desktop 0.735 (floor strip ~23% of the screen), wide phone ~0.80; portrait stays at 0.46 (touch controls below).
  const short = Math.max(0, Math.min(1, (aspect - 1.85) / 0.3))
  return { anchor: 0.735 - 0.275 * tall + 0.06 * short, leadFrac: 0.07 + 0.09 * tall + 0.015 * wide, short, tall }
}

/**
 * Normal takip: karakter ekranın ortasında, koşu yönünde biraz önde; önünde düşüş varsa biraz aşağıda.
 * Dikeyde kamera her zıplamada sallanmaz: yerde ya da duvarda iken basılan yüksekliğe (feet) bakar, havadayken
 * o yükseklikte kalır. Karakter ekranın üst ya da alt bandına yaklaşırsa yine izler (yüksek tırmanış, uzun düşüş):
 * bu durumda dikey takip çevikleşir (`cam.chase`) ve hıza göre önden gider; bacada yükselen karakter ekranın
 * tepesine yapışmaz, düşerken ineceği yer görünür kalır.
 * `calm` (azaltılmış hareket): bakış payı yarıya iner, yay yavaşlar.
 */
export function followTarget(w: World, vw: number, vh: number, cam?: CamState, dt = 0, calm = false): [number, number] {
  const p = w.player
  // dash hızı bakış payına katılmaz (kadraj dash'te ileri fırlayıp geri tepmesin)
  const cap = p.dashTime > 0 ? PHYS.run : PHYS.run * 1.15
  const vx = Math.max(-cap, Math.min(cap, p.vx))
  const shape = frameShape(vw, vh)
  // bakış payı ekrana orantılı ve dönüşte yumuşakça (yayla) kayar
  // bacada (iki yan duvar) yön sık değişir ve yan boşluk zaten dar: bakış payı küçülür, kadraj yana savrulmaz
  const lead = vw * shape.leadFrac * (calm ? 0.5 : 1) * (inChimney(w) ? 0.3 : 1)
  // yön: yalnız tersine bakış turnHold sürdüyse (ya da karakter o yöne gerçekten gidiyorsa) döner
  let dir: number = p.facing
  if (cam) {
    if (cam.dir === undefined) cam.dir = p.facing
    if (p.facing !== cam.dir) {
      cam.dirT = (cam.dirT ?? 0) + dt
      if (cam.dirT >= CAM.turnHold || Math.sign(p.vx) === p.facing && Math.abs(p.vx) > 30) {
        cam.dir = p.facing
        cam.dirT = 0
      }
    } else cam.dirT = 0
    dir = cam.dir
  }
  // önünde engel varsa bakış payı büyür (yumuşakça): atlanacak yer kadraja girer
  const wantLead = Math.max(-vw * 0.25, Math.min(vw * 0.25, (dir * lead + vx * CAM.leadVel * (lead / CAM.lead)) * (1 + CAM.hazardLead * hazardAhead(w))))
  if (cam) {
    if (cam.lead === undefined) cam.lead = wantLead
    else {
      const [l, lv] = spring(cam.lead, cam.leadV ?? 0, wantLead, dt, calm ? CAM.leadSpring * 4 : CAM.leadSpring)
      cam.lead = l
      cam.leadV = lv
    }
  }
  // tırmanış: halat ve duvar hemen, baca ve hızlı yükseliş yumuşak; sıçrama başında kadraj yukarı oynamaz
  const hold = p.hang === 1 || (p.wallDir !== 0 && p.vy < 40 && !p.dead)
  const chimney = !p.dead && p.vy < -60 && inChimney(w)
  // a plain jump or dash that stays within ~2.5 tiles of the standing height is not a climb (no upward drift, no bob)
  const risen = cam?.feet === undefined || cam.feet - (p.y + p.h) > 2.5 * T
  const climbWant = hold || chimney ? 1 : climbing(w) && risen ? 0.3 : 0
  let climb = climbWant
  if (cam) {
    cam.climb = cam.climb === undefined ? climbWant : approach(cam.climb, climbWant, dt, climbWant > cam.climb ? 0.02 : 0.3)
    climb = cam.climb
  }
  // aşağı bakış (düşüş, uçurum kenarı) ile yukarı bakış (tırmanış) tek bir yumuşak payda
  const look = lookDown(w, vh, cam?.feet) - vh * CAM.climbUp * climb
  if (cam) cam.look = cam.look === undefined ? look : approach(cam.look, look, dt, CAM.lookKeep)
  const feet = p.y + p.h
  // yüzerken ve halatta asılıyken de yüksekliğe bağlı: dalış ve tırmanış boyunca kadraj karakterle iner çıkar
  const onGround = p.grounded || p.wallDir !== 0 || p.dead || p.swim || !!p.hang
  if (cam && (onGround || cam.feet === undefined)) cam.feet = feet
  const anchor = cam?.feet ?? feet
  // under water the frame centres a little (the dive and the surface both stay in view)
  const rel = p.swim ? Math.min(shape.anchor, 0.55) : shape.anchor
  let ty = anchor - p.h / 2 - vh * rel + (cam?.look ?? look)
  // karakter ekranın üst ve alt bandı arasında kalsın; hızlı düşerken alt bant yukarı çekilir (ineceği yer görünsün)
  const pc = p.y + p.h / 2
  // The pull only applies once the fall is really below the last standing height (a jump that lands back on the same
  // ledge never drags the frame down: that was the 16 px bob on flat ground once the walk line moved low)
  const below = Math.max(0, Math.min(1, (feet - anchor - 2 * T) / (3 * T)))
  const fallAmt = p.grounded || p.swim ? 0 : Math.max(0, Math.min(1, (p.vy - 100) / 150)) * below
  // ty >= minTy: karakter ekranda en çok bu kadar aşağıda (düşerken daha yukarıda); ty <= maxTy: en çok bu kadar yukarıda
  // kısa ve geniş ekranda karakter aşağıda durur: alt bant %90'ı aşmaz, düşüşte bant yine ~%50'ye çekilir (aşağısı görünür)
  // a long fall pulls the band up to mid-screen whatever the walk line is, so the landing below stays in view
  const band = Math.min(rel + 0.17, 0.9)
  const minTy = pc - vh * (band - (band - 0.5 + 0.02 * shape.short) * fallAmt)
  // upper band: desktop 0.28 from the top (a normal jump or an upward dash stays inside it), portrait 0.19, wide phone 0.44
  const maxTy = pc - vh * Math.max(0.16, 0.28 - 0.09 * shape.tall + 0.16 * shape.short)
  const raw = ty
  ty = Math.max(minTy, Math.min(maxTy, ty))
  // düşüşte ineceği yer kadrajda: iniş ekranın alt %18'inin üstünde kalır (karakter en çok %20'ye dek yukarı itilir).
  // Basılan yükseklikten aşağıdaysa (aşağı iniş) hedef inişe göre kurulur; yukarıdaki platforma atlayış etkilenmez
  const land = p.vy > 0 ? landingY(w) : null
  if (land !== null && land > anchor + T) {
    const want = land + T * 0.5 - vh * 0.82
    ty = Math.max(ty, Math.min(pc - vh * 0.2, want))
  }
  // bandın dışına çıkan karakteri kamera çevik izler ve hızına göre önden gider (bacada tepeye yapışmaz)
  if (cam) {
    const out = Math.abs(raw - ty) > 2 ? 1 : 0
    cam.chase = cam.chase === undefined ? out : approach(cam.chase, out, dt, 0.002)
    ty += Math.max(-PHYS.jumpV, Math.min(PHYS.fallMax, p.vy)) * CAM.chaseFeed * cam.chase * (calm ? 0.5 : 1)
  }
  // ölü bölge hedefe uygulanır, kameraya değil: çapa karakter ortası pencereden çıkınca onu izler (ufak ileri geri
  // adımlar kadrajı oynatmaz). Çapa yalnız karakterin yoluna bağlıdır: her Hz'de aynı sonuç
  const pcx = p.x + p.w / 2
  let ax = pcx
  if (cam) {
    const win = vw * CAM.window
    cam.anchor = cam.anchor === undefined ? pcx : Math.max(pcx - win, Math.min(pcx + win, cam.anchor))
    ax = cam.anchor
  }
  return [ax - vw / 2 + (cam?.lead ?? wantLead), ty]
}

/**
 * Bulmaca ögesi kadrajı (yalnız yakındayken): ışın bulmacasında yanmamış alıcı ve onu besleyen lamba ile aynalar
 * (karakterin yanındakiler) kadraja girsin diye hedef en az kadar kayar. Karakter ekranın kenar bandına itilmez, kayma
 * ekranın `CAM.poiMax` oranıyla sınırlıdır ve uzaklaştıkça (poiNear karo) sönümlenir. [dx, dy] dünya pikseli.
 */
export function poiShift(w: World, tx: number, ty: number, vw: number, vh: number): [number, number] {
  const p = w.player
  if (!w.hasBeam || p.dead || w.receivers.length === 0) return [0, 0]
  const pcx = p.x + p.w / 2
  const pcy = p.y + p.h / 2
  let best = -1
  let bestD = Infinity
  for (let i = 0; i < w.receivers.length; i++) {
    if (w.lit[i]) continue
    const r = w.receivers[i]
    const d = Math.hypot((r.tx + 0.5) * T - pcx, (r.ty + 0.5) * T - pcy) / T
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  if (best < 0 || bestD > CAM.poiNear) return [0, 0]
  const weight = Math.max(0, Math.min(1, (CAM.poiNear - bestD) / (CAM.poiNear * 0.5)))
  const r = w.receivers[best]
  // alıcı ve çevresindeki (10 karo) lamba ve aynalar
  let x0 = r.tx * T
  let x1 = (r.tx + 1) * T
  let y0 = r.ty * T
  let y1 = (r.ty + 1) * T
  const take = (tx2: number, ty2: number) => {
    if (Math.hypot(tx2 - r.tx, ty2 - r.ty) > 10) return
    x0 = Math.min(x0, tx2 * T)
    x1 = Math.max(x1, (tx2 + 1) * T)
    y0 = Math.min(y0, ty2 * T)
    y1 = Math.max(y1, (ty2 + 1) * T)
  }
  for (const l of w.lamps) take(l.tx, l.ty)
  for (const m of w.mirrors) take(m.tx, m.ty)
  const fit = (lo: number, hi: number, view: number, cur: number, pc: number, lim: number) => {
    const m = 12
    // kutu görünümden büyükse yalnız alıcıyı (kutunun yakın ucunu) hedefle
    let want = cur
    if (hi - lo + m * 2 > view) {
      return 0
    }
    if (lo - m < cur) want = lo - m
    else if (hi + m > cur + view) want = hi + m - view
    // karakter kenar bandına itilmez
    want = Math.max(pc - view * 0.82, Math.min(pc - view * 0.18, want))
    return Math.max(-lim, Math.min(lim, want - cur)) * weight
  }
  return [fit(x0, x1, vw, tx, pcx, vw * CAM.poiMax), fit(y0, y1, vh, ty, pcy, vh * CAM.poiMax * 0.6)]
}

/**
 * Boss dövüşünde kamera karakterle boss'un arasına bakar ve ikisiyle birlikte kayar: karakter yürüdükçe kadraj
 * akar, ikisi de ekranda kalır. Ekrana sığmayacak kadar uzaklaşırlarsa boss kenarda tutulur, kadraj karaktere
 * doğru yaslanır. Yerin altındaki boss'un yerine çıkacağı yer, havadaki boss'la zemin birlikte kadrajda durur.
 */
export function bossFrame(w: World, vw: number, vh: number): [number, number] | null {
  // iki boss varsa (Co-op Boss Kapışması) oyuncuya en yakın ayaktaki
  const live = [w.boss, w.boss2].filter((x): x is NonNullable<typeof x> => !!x && x.state !== 'sleep' && x.state !== 'down')
  const b = live.sort((a, c) => Math.abs(a.x - w.player.x) - Math.abs(c.x - w.player.x))[0]
  if (!b || w.player.dead) return null
  const p = w.player
  const pcx = p.x + p.w / 2
  const bcx = b.hidden ? b.tx : b.x + b.w / 2
  const m = Math.min(40, vw * 0.14)
  const cap = PHYS.run * 1.15
  // ortanın biraz karakter tarafı: koşunun gittiği yer de görünsün
  let tx = (pcx + bcx) / 2 + Math.max(-cap, Math.min(cap, p.vx)) * 0.06 - vw / 2
  if (Math.abs(pcx - bcx) + m * 2 <= vw) tx = Math.max(Math.max(pcx, bcx) + m - vw, Math.min(Math.min(pcx, bcx) - m, tx))
  else tx = bcx < pcx ? bcx - m : bcx + m - vw
  // arenanın dışına fazla taşmasın (duvarlar görünür kalır); arena ekrandan darsa ortalanır
  const pad = 40
  const lo = b.min - pad
  const hi = b.max + b.w + pad - vw
  tx = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, tx))
  // dikeyde zemin sabit durur; karakter ya da boss yükselince kadraj da yükselir
  const top = Math.min(p.y, b.hidden ? b.floor : b.y)
  return [tx, Math.min(b.floor - vh * (frameShape(vw, vh).anchor + 0.11), top - 30)]
}

/** Dikey ekranda bölümün altı ekranın ~%66'sında kalır: alt kısım dokunmatik kontrollere ayrılır. */
export function camYRange(lh: number, vw: number, vh: number): [number, number] {
  const portrait = vh > vw * 1.25
  const hi = portrait ? lh - vh * 0.66 : lh - vh
  // haritanın üstündeki gök payı da görünebilir: tepeye tırmanan oyuncu kadrajdan çıkmaz, tepeye dayanan duvarın sürdüğü görünür
  const lo = Math.min(-SKY_ROWS * T, lh - vh, hi)
  return [lo, Math.max(lo, hi)]
}

/** Kamerayı bölüm sınırına çeker. */
export function clampCam(w: World, x: number, y: number, vw: number, vh: number): [number, number] {
  const [lo, hi] = camYRange(w.rows * T, vw, vh)
  return [Math.max(0, Math.min(w.cols * T - vw, x)), Math.max(lo, Math.min(hi, y))]
}

/**
 * Uzak yeniden doğuş ya da portal: kadraj bölümü taramaz, yeni yere kesilir (kısa karartıdan açılır, `CAM.cutFade`).
 * Yakınsa null: kadraj yayla kayar. Hedef karakterin durduğu kadraj oranına (frameShape) göre kurulur.
 */
export function cutTarget(w: World, cam: { x: number; y: number }, vw: number, vh: number, near = 0.6): [number, number] | null {
  const p = w.player
  const tx = p.x + p.w / 2 - vw / 2
  const ty = p.y + p.h / 2 - vh * frameShape(vw, vh).anchor
  if (Math.abs(tx - cam.x) <= vw * near && Math.abs(ty - cam.y) <= vh * near) return null
  return clampCam(w, tx, ty, vw, vh)
}

/** Bir karelik kamera adımı: hedefi seçer, saate bağlı yay ile yaklaşır, sınıra çeker. `calm`: azaltılmış hareket. */
export function stepCamera(w: World, cam: CamState, dt: number, vw: number, vh: number, calm = false) {
  const boss = bossFrame(w, vw, vh)
  let [tx, ty] = boss ?? followTarget(w, vw, vh, cam, dt, calm)
  if (!boss && !calm) {
    // bulmaca ögesi yakındaysa kadraja yumuşakça girer
    const [dx, dy] = poiShift(w, tx, ty, vw, vh)
    cam.poiX = approach(cam.poiX ?? 0, dx, dt, 0.03)
    cam.poiY = approach(cam.poiY ?? 0, dy, dt, 0.03)
    tx += cam.poiX
    ty += cam.poiY
  }
  // nitroda (ve Hızlı Koşu kuralında) takip hızla orantılı hızlanır: gecikme aynı kalır, karakter ekranda kaymaz (dash'teki gibi).
  // Üs anlık değişir: yumuşatınca (denendi) dash bitişinde karakter ekranda 2 px geri çöküyordu
  const n = w.player.dashTime > 0 ? 3 : w.player.nitro > 0 ? NITRO.speed : w.level.fastRun ? FAST_RUN.speed : 1
  const keep = boss ? CAM.boss : CAM.follow ** n
  // yatay takip birinci dereceden: dash'te karakter ekranda yerinde kalır (yay hızlanana dek öne kayıyor, dash
  // bitince aşıyordu); yatayda başlangıç ve duruş zaten bakış payı ve ölü bölgeyle yumuşak
  const x = approach(cam.x, tx, dt, keep)
  // düşerken ve bandın dışında (bacada yükselirken) dikey takip yatay kadar çevik: kadraj karakterin gerisinde kalmaz
  const falling = !w.player.grounded && w.player.vy > PHYS.fallMax * 0.5
  const agile = !boss && (falling || (cam.chase ?? 0) > 0.5)
  const [y, vy] = spring(cam.y, cam.vy ?? 0, ty, dt, boss ? CAM.bossY : agile ? CAM.follow : CAM.followY)
  const [cx, cy] = clampCam(w, x, y, vw, vh)
  // sınıra dayanınca hız söner (kenarda birikip sonra fırlamasın)
  cam.vy = cy === y ? vy : 0
  cam.x = cx
  cam.y = cy
}
