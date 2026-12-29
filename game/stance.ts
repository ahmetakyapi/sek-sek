/**
 * Duruş: bekleme (idle) pozları ve "canlı" küçük hareketler, koşu tarzı seçimi için ortak ön izleme döngüsü.
 * Oyuncu, Co-op eşi, hayalet ve Mağaza önizlemesi aynı kodu çağırır; hepsi çağıranın tuttuğu tampona yazar
 * (`newPose`), kare başına nesne ayırmaz. Her şey saate (`t`) ve hareketsiz kalma süresine (`idleT`) bağlıdır:
 * kare hızından bağımsızdır, rastgelelik yok.
 *
 * Bekleme duruşları (game/looks.ts STANCES): rahat, eller belde, kollar bağlı, eller cepte, etrafa bakınır, esneyip durur,
 * düşünceli (el çenede), sek sek (yerinde seker), eller arkada (topuk-parmak sallanır). Birkaç saniye hareketsiz kalınca duruşa göre sırayla küçük hareketler
 * başlar: etrafa bakınma, ayak oynatma, esneme, el sallama, tek ayak sekme. Sürekli olanlar: nefes (heroDraw), göz kırpma, saç ve atkının hafif salınımı.
 */
import { STANCES, type IdleMove } from './looks'
import { BRUSH_DIR, POSES, PLATE, airPoseInto, bowAt, bowFrog, brushAt, forkAt, VIOLIN_HAND, PRINT_HAND, photoDown, gaitInto, lerpPoseInto, mapFold, newPose, phoneTap, setArmReach, strideLength, type Look, type Pose } from './heroDraw'
import { danceInto, newFront, type DanceId } from './dances'
import { armTo, moveStyle } from './heroMoves'

const PI2 = Math.PI * 2
const smooth = (u: number) => u * u * (3 - 2 * u)

/** taban duruşun kolu: bilek bel hizasına göre (x, y) noktasına ters kinematikle gider (el gerçekten bele, cebe, çeneye değer) */
const reach = (near: boolean, x: number, y: number, elbow: 1 | -1): [number, number] => {
  const a: [number, number] = [0, 0]
  armTo(a, near, x, y, elbow, 1)
  return a
}

/** taban duruşlar: [uzak bacak, yakın bacak, uzak kol, yakın kol] eklem açıları. Her duruşun silueti ayrıdır (21 Aralık 2026) */
const BASE: Record<string, { legs: [[number, number], [number, number]]; arms: [[number, number], [number, number]] }> = {
  // Uzak ayak hep önde, yakın ayak geridedir: gövde oyuncuya dönünce uzak kalça öne, yakın kalça arkaya kayar; tersi yazılınca iki bacak
  // tek sütuna biniyordu (29 Aralık 2026, kullanıcı: "duruşu kötü duruyor").
  // rahat: ağırlık yakın bacakta (düz), uzak diz gevşek, ayak yarım adım önde; kollar yanlarda gevşek, göğsün önünde toplanmaz
  rahat: { legs: [[14, 10], [-12, 3]], arms: [[10, 24], [-17, 7]] },
  // eller belde: yakın dirsek geriye, uzak dirsek öne açılır, iki el kalça kemiğinde; ayaklar açık, gövde dik
  bel: { legs: [[10, 6], [-9, 2]], arms: [reach(false, 7.5, -4.5, 1), reach(true, 0.6, -4.2, -1)] },
  // kollar bağlı: ön kollar göğüste üst üste, yakın el uzak kolun altında, uzak el yakın pazuda; ağırlık geride, uzak ayak ileride
  bagli: { legs: [[11, 10], [-7, 1]], arms: [reach(false, 14.6, -13, -1), reach(true, 14.4, -11.4, -1)] },
  // eller cepte: bilek cebin ağzında, el içeride (`Pose.hands`); omuzlar geride, kalça önde
  cep: { legs: [[12, 12], [-8, 1]], arms: [reach(false, 5, 1.6, -1), reach(true, 3.4, 2.4, -1)] },
  // düşünceli: yakın el çenede (yüzü örtmez), uzak kol karnın önünden yakın dirseği tutar
  cene: { legs: [[12, 12], [-8, 2]], arms: [reach(false, 9.6, -9, -1), reach(true, 12.4, -23.4, -1)] },
  // eller arkada: kollar geriye, eller belin arkasında birleşir; göğüs hafif önde, ayaklar bitişik
  arka: { legs: [[4, 2], [-3, 1]], arms: [reach(false, -11, -3, -1), reach(true, -11.4, -5, -1)] },
}

/** elin duruştaki yeri: cepte çizilmez; ön ve arka görüş kolu buna göre bele, göğse, çeneye götürür (`Pose.hands`) */
const HANDS: Partial<Record<string, Pose['hands']>> = { cep: 'pocket', arka: 'behind', bel: 'hip', bagli: 'cross', cene: 'chin' }

/** taban duruşun üst gövde eğimi (- geriye: kalça önde, omuz geride) ve başın öne eğilmesi */
const TILT: Record<string, number> = { rahat: -0.05, bel: -0.015, cep: -0.085, bagli: -0.06, cene: 0.04, arka: -0.04 }
const HEAD: Record<string, number> = { rahat: 0.05, bel: -0.03, cep: 0.09, bagli: 0.05, cene: 0.03, arka: -0.03 }

/** hareketlerin süresi (sn) ve ardışık hareketler arasındaki boşluk */
const DUR: Record<IdleMove, number> = { bak: 3.4, tik: 3.2, esne: 3.4, sal: 1.9, sek: 2.4, sallan: 3.2 }
const SLOT = 6.6
/** hareketsiz kaldıktan bu kadar sonra ilk hareket */
const FIRST = 3
const ARMS_UP: [[number, number], [number, number]] = [[208, 212], [207, 196]]
const WAVE: [number, number] = [105, 140]

const lerp = (a: number, b: number, u: number) => a + (b - a) * u

/** menüde (kapak, yolcu kartları) yolcunun kendi duruşu; Mağaza'da duruş seçildiyse o geçer. Oyunda herkes `rahat` başlar */
export const MENU_STANCE: Readonly<Record<string, string>> = { uktun: 'bel', memo: 'cep', lina: 'arkada', teo: 'bagli', defne: 'bel', ayaz: 'cep', lale: 'dusunur' }

/**
 * Yolcunun imza bekleme hareketi (Avrupa Defteri yolcuları, 11 Aralık 2026): duruşun küçük hareketleriyle sırayla yapılır
 * (ilk hareket ve sonra her iki hareketten biri). 'keman': Lina kemanı çıkarıp kısa bir vals cümlesi çalar (yay gider gelir,
 * notalar süzülür); 'foto': Teo makineyi göze kaldırıp bir kare çeker (deklanşörde kısa flaş), sonra elinde fotoğraf banyo olur. Elde çizilen eşya heroDraw'da
 * (`Pose.play`, `playT`); hangi yolcunun hangi hareketi yaptığı `signatureOf`.
 * Misafir yolcular (12 Aralık 2026): 'kunefe': Defne tabaktaki künefeden iki lokma alır (peynir teli uzar, buhar tüter);
 * 'horon': Ayaz kollarını iki yana indirip omuz titreterek horon adımı atar, sonda "hey!" ile kollar havaya; 'resim': Lale paletten boya alıp havaya
 * fırçayla küçük bir lale çizer.
 */
export type Signature = 'harita' | 'telefon' | 'keman' | 'foto' | 'kunefe' | 'horon' | 'resim'
export const SIG_DUR: Record<Signature, number> = { harita: 3.5, telefon: 3.2, keman: 4.4, foto: 3.8, kunefe: 4.5, horon: 3.8, resim: 4.8 }
const SIG_OF: Readonly<Record<string, Signature>> = { uktun: 'harita', memo: 'telefon', lina: 'keman', teo: 'foto', defne: 'kunefe', ayaz: 'horon', lale: 'resim' }
export const signatureOf = (look: string | undefined): Signature | undefined => (look ? SIG_OF[look] : undefined)

/** imza hareketi: kollar eşyaya uzanır, zarf (`play`) ve saat (`playT`) çizime gider */
function signatureInto(out: Pose, sig: Signature, u: number, sec: number) {
  // giriş ve çıkış kısa, arası tam: eşya ancak kollar yerine varınca belirir (heroDraw play > 0,35)
  const env = smooth(Math.min(1, u / 0.16, (1 - u) / 0.14))
  out.play = env
  out.playT = sec
  if (sig === 'harita') {
    // Uktun katlı haritayı açar. Bakış rotayı izler, yolu bulunca karşıya döner.
    const fold = mapFold(sec)
    const found = smooth(Math.max(0, Math.min(1, (sec - 2.1) / 0.45)))
    armTo(out.arms[0], false, 11, -10, -1, env)
    armTo(out.arms[1], true, 14 + fold * 17, -9 - 3 * fold, -1, env)
    out.head = lerp(out.head ?? 0, 0.28 - found * 0.38, env)
    out.gaze = lerp(out.gaze ?? 0, -0.3 + 0.9 * fold + 0.4 * found, env)
    out.tilt = lerp(out.tilt ?? 0, 0.05 - found * 0.08, env)
    if (found > 0.6 && env > 0.65) out.mood = 'happy'
  } else if (sig === 'telefon') {
    // Memo eski telefonuna iki kez dokunup kaydı kontrol eder.
    const tap = phoneTap(sec)
    armTo(out.arms[0], false, 22, -16, -1, env)
    armTo(out.arms[1], true, 13 + tap * 7, -15 - tap * 6, -1, env)
    out.head = lerp(out.head ?? 0, 0.18 + 0.04 * tap, env)
    out.gaze = lerp(out.gaze ?? 0, 0.55, env)
    if (sec > 2.2 && env > 0.6) out.mood = 'happy'
  } else if (sig === 'keman') {
    // keman sol omuzda, çenenin altında; uzak kol öne uzanıp sapı salyangozun yanında tutar, yakın el yayı çeker.
    // Göğüs yaya döner (yakın omuz geride, uzak omuz önde: uzak kol sapa yetişir); yakın el kurbağayı izler, dirsek vuruşla iner kalkar
    const bow = bowAt(sec)
    out.twist = (out.twist ?? 0) - (0.55 + 0.2 * bow) * env
    armTo(out.arms[0], false, VIOLIN_HAND[0], VIOLIN_HAND[1], 1, env, 1.4)
    const f = bowFrog(bow)
    // yakın kol bize doğru kısalır (dirsek yana açılır): kanat gibi geriye çıkmaz
    const fore = 1 - 0.24 * env
    armTo(out.arms[1], true, f[0] - 1.8, f[1] + 1.6, -1, env, -1 - 0.4 * bow, fore)
    setArmReach(out, 1, fore)
    // vals: gövde üç zamanlı salınır; baş çene dayağına eğilir, gözler huzurla kapalı, ağız gülümser
    const waltz = Math.sin((sec * Math.PI * 2) / 1.35)
    out.tilt = (out.tilt ?? 0) + 0.05 * waltz * env
    out.lean = 1.4 * waltz * env
    out.head = lerp(out.head ?? 0, 0.07 + 0.025 * waltz, env)
    out.gaze = lerp(out.gaze ?? 0, 0, env)
    out.legs[1][1] += 8 * Math.max(0, waltz) * env
    out.bob = (out.bob ?? 0) + 0.9 * Math.abs(waltz) * env
    out.hair = (out.hair ?? 0) + 0.2 * Math.abs(waltz) * env
    if (env > 0.55) out.blink = true
    out.mood = undefined
  } else if (sig === 'kunefe') {
    // uzak el tabağı göğüs önünde tutar; yakın el çatalla tabaktan ağza iki lokma götürür. Baş önce tabağa eğilir,
    // lokmada kalkar, gözler tadını çıkarırken kapanır; ilk lokmadan sonra yüz güler
    armTo(out.arms[0], false, PLATE[0] - 2.8, PLATE[1] + 1.8, -1, env)
    const f = forkAt(sec)
    armTo(out.arms[1], true, f[0] - 2, f[1] + 2, -1, env)
    const bite = f[3]
    out.head = lerp(out.head ?? 0, 0.12 - 0.1 * bite, env)
    out.gaze = lerp(out.gaze ?? 0, 0.4 - 0.4 * bite, env)
    if (bite > 0.92 && env > 0.5) out.blink = true
    // lokmada çiğnerken baş hafifçe sallanır
    if (bite > 0.92) out.head += 0.025 * Math.sin(sec * 22) * env
    if (sec > 2.1 && env > 0.4) out.mood = 'happy'
  } else if (sig === 'horon') {
    // horon: kollar iki yana aşağı uzanır (öndekinin ve arkadakinin elini tutar gibi), omuzlar hızlı titrer (sallama),
    // dizler sırayla kalkar, gövde ritimle iner kalkar; sonda "hey!": kollar iki yana havaya, küçük bir sıçrayış, yüz güler.
    // Eller yüzün önünden geçmez (yakın el önde, uzak el ensenin arkasında)
    const beat = sec * Math.PI * 2 * 2.4
    const sh = Math.sin(sec * Math.PI * 2 * 7) * env
    const hey = smooth(Math.max(0, Math.min(1, (sec - 2.75) / 0.25))) * smooth(Math.max(0, Math.min(1, (3.6 - sec) / 0.3)))
    const step = env * (1 - hey)
    armTo(out.arms[0], false, lerp(-13, -17, hey) + sh * 0.6, lerp(-4, -40, hey) + sh * 1.8, 1, env)
    armTo(out.arms[1], true, lerp(18, 26, hey) + sh * 0.6, lerp(-4, -41, hey) - sh * 1.8, -1, env)
    out.twist = (out.twist ?? 0) + 0.6 * sh * (1 - hey)
    const kf = Math.max(0, Math.sin(beat)) * step
    const kn = Math.max(0, -Math.sin(beat)) * step
    out.legs[0][0] += 30 * kf
    out.legs[0][1] += 50 * kf
    out.legs[1][0] += 30 * kn
    out.legs[1][1] += 50 * kn
    const jump = Math.sin(Math.PI * Math.max(0, Math.min(1, (sec - 2.85) / 0.4)))
    out.bob = (out.bob ?? 0) + 1.1 * Math.abs(Math.sin(beat)) * step - 4 * jump * env
    out.legs[0][1] += 20 * jump * env
    out.legs[1][1] += 26 * jump * env
    out.head = lerp(out.head ?? 0, 0.02 + 0.05 * Math.sin(beat * 2) * (1 - hey) - 0.12 * hey, env)
    out.tilt = (out.tilt ?? 0) + 0.04 * Math.sin(beat) * step - 0.06 * hey * env
    out.hair = (out.hair ?? 0) + 0.3 * Math.abs(sh) + 0.5 * jump
    out.lift = (out.lift ?? 0) + 0.2 * Math.sin(beat) * env
    if (sec > 0.9 && env > 0.4) out.mood = 'happy'
  } else if (sig === 'resim') {
    // uzak el paleti tutar; yakın el fırçayı havada çizilen lalenin üstünde gezdirir, arada palete banar.
    // Göz ve baş fırçayı izler, lale tamamlanınca yüz güler
    armTo(out.arms[0], false, 10.8, -14.2, -1, env)
    const [bx, by] = brushAt(sec)
    armTo(out.arms[1], true, bx + BRUSH_DIR[0] * 5.4 - 2, by + BRUSH_DIR[1] * 5.4 + 2, -1, env)
    const up = Math.max(0, Math.min(1, (-by - 20) / 20))
    out.head = lerp(out.head ?? 0, 0.06 - 0.16 * up, env)
    out.gaze = lerp(out.gaze ?? 0, 0.9, env)
    out.lean = 0.6 * env
    if (sec > 3.5 && env > 0.4) out.mood = 'happy'
  } else {
    // makine göze kalkar (yakın el altından tutar, dirsek önde aşağıda: kol yüzün önünden geçmez), nişan alırken gövde öne
    // eğilir; deklanşörde (heroDraw FLASH_AT) flaş ve irkilme; sonra makine göğse iner, yakın elde fotoğraf belirir ve
    // Teo ona bakıp güler (heroDraw photoDown, drawPrint)
    const down = photoDown(sec)
    const aim = env * (1 - down)
    const lean = smooth(Math.max(0, Math.min(1, (sec - 0.5) / 0.6))) * (1 - down)
    armTo(out.arms[0], false, 12.4, -41, -1, aim)
    armTo(out.arms[1], true, 16.4, -33.6, -1, aim)
    armTo(out.arms[1], true, PRINT_HAND[0], PRINT_HAND[1], -1, env * down)
    out.head = lerp(out.head ?? 0, 0.04 + 0.05 * lean + 0.2 * down, env)
    out.gaze = lerp(out.gaze ?? 0, 0.6 + 0.3 * down, env)
    out.tilt = (out.tilt ?? 0) + 0.05 * lean * env
    const click = Math.max(0, 1 - Math.abs(sec - 1.5) / 0.12)
    out.bob = (out.bob ?? 0) + 0.6 * click
    if (click > 0.3) out.blink = true
    if (sec > 2.3 && env > 0.3) out.mood = 'happy'
  }
}

/**
 * Idle micro-detail in character (18 Dec 2026): small, slow habits that run under the stance moves and signature acts (those override
 * the same joints while they play). Each traveller has one; all are clock-driven (no randomness) and need a short stillness first.
 */
/** a smooth 0..1 envelope that is up for `len` seconds out of every `period`, shifted by `off` */
function microWin(t: number, period: number, off: number, len: number) {
  const u = ((t + off) % period) / len
  return u >= 0 && u < 1 ? smooth(Math.sin(Math.PI * u)) : 0
}

function microInto(out: Pose, sig: Signature, t: number, idleT: number) {
  if (idleT < 0.8) return
  switch (sig) {
    case 'harita': {
      // Uktun checks the strap of his pack: near hand on the strap across the chest (never over the face), a glance toward it
      const e = microWin(t, 8.6, 1.2, 1.5)
      if (e > 0) {
        armTo(out.arms[1], true, 9.4, -15, -1, e)
        out.head = (out.head ?? 0) + 0.05 * e
        out.gaze = (out.gaze ?? 0) - 0.4 * e
      }
      break
    }
    case 'telefon': {
      // Memo shifts his weight and thumbs an invisible screen: a slow sway, now and then the head dips
      out.lean = (out.lean ?? 0) + 0.45 * Math.sin(t * 0.9)
      const e = microWin(t, 7.4, 3.1, 1.3)
      out.head = (out.head ?? 0) + 0.12 * e
      out.tilt = (out.tilt ?? 0) + 0.02 * e
      break
    }
    case 'keman': {
      // Lina hums along: sways with the tune and taps the toe softly
      out.tilt = (out.tilt ?? 0) + 0.018 * Math.sin(t * 2.1)
      out.lean = (out.lean ?? 0) + 0.4 * Math.sin(t * 1.05)
      const e = microWin(t, 6.9, 0.4, 2.4)
      out.legs[1][1] += 7 * Math.max(0, Math.sin(t * 4.2)) * e
      out.head = (out.head ?? 0) + 0.03 * Math.sin(t * 2.1 + 0.5) * e
      break
    }
    case 'foto': {
      // Teo frames the view between his fingers
      const e = microWin(t, 9.1, 2.2, 1.6)
      if (e > 0) {
        armTo(out.arms[0], false, 15.4, -35.4, -1, e)
        out.head = (out.head ?? 0) + 0.04 * e
        out.gaze = (out.gaze ?? 0) + 0.6 * e
      }
      break
    }
    case 'kunefe': {
      // Defne wipes her hands on the apron
      const e = microWin(t, 8.2, 0.9, 1.6)
      if (e > 0) {
        const r = Math.sin(t * 14)
        armTo(out.arms[1], true, 7.2, -8 + 1.6 * r, -1, e)
        armTo(out.arms[0], false, 6.4, -9 - 1.6 * r, -1, e)
        out.head = (out.head ?? 0) + 0.05 * e
      }
      break
    }
    case 'horon': {
      // Ayaz keeps the horon beat in his knees and shoulders
      const e = 0.5 + 0.5 * Math.sin(t * 0.8)
      const b = Math.max(0, Math.sin(t * 6))
      out.legs[0][1] += 5 * b * e
      out.legs[1][1] += 5 * b * e
      out.bob = (out.bob ?? 0) - 0.5 * b * e
      out.twist = (out.twist ?? 0) + 0.2 * Math.sin(t * 6) * e
      break
    }
    case 'resim': {
      // Lale flicks her wrist as if loading a brush
      const e = microWin(t, 7.7, 2.6, 1.7)
      if (e > 0) {
        out.arms[1][0] += (66 - out.arms[1][0]) * e
        out.arms[1][1] += (92 + 28 * Math.sin(t * 10) - out.arms[1][1]) * e
        out.gaze = (out.gaze ?? 0) + 0.5 * e
        out.head = (out.head ?? 0) - 0.03 * e
      }
      break
    }
  }
}

/**
 * Bekleme pozu. stance: duruş kimliği (boş: rahat), idleT: kıpırdamadan geçen süre (sn), t: saat (sn), sig: yolcunun imza
 * hareketi (`signatureOf`; yoksa yalnız duruşun hareketleri). `out` döner. Hareketsiz süre kısaysa yalnız taban duruş + nefes + göz kırpma.
 */
export function idlePose(out: Pose, stance: string | undefined, idleT: number, t: number, sig?: Signature): Pose {
  idleCore(out, stance, idleT, t, sig)
  // the front and back views hide the hands only while the arms still rest in the base stance
  const def = STANCES[stance ?? 'rahat'] ?? STANCES.rahat
  const hands = HANDS[def.base]
  if (hands) {
    const a = BASE[def.base].arms
    out.hands = out.arms[0][0] === a[0][0] && out.arms[0][1] === a[0][1] && out.arms[1][0] === a[1][0] && out.arms[1][1] === a[1][1] ? hands : undefined
  } else out.hands = undefined
  return out
}

function idleCore(out: Pose, stance: string | undefined, idleT: number, t: number, sig?: Signature): Pose {
  const def = STANCES[stance ?? 'rahat'] ?? STANCES.rahat
  const b = BASE[def.base]
  // nefes: dizler hafifçe esner
  const br = 2 + 5 * (0.5 + 0.5 * Math.sin(t * 2.6))
  const wide = def.base === 'bel'
  out.legs[0][0] = b.legs[0][0]
  out.legs[0][1] = b.legs[0][1] + (wide ? br * 0.3 : br - 2)
  out.legs[1][0] = b.legs[1][0]
  out.legs[1][1] = b.legs[1][1] + (wide ? br * 0.3 : br - 2)
  // slow weight transfer (period ~12 s): the far knee eases between loaded and relaxed while both feet stay planted; the front
  // views read it as the pelvis sliding over the weight-bearing foot. Wide stances (hands on hips) share the load evenly.
  if (!wide) {
    const ws = Math.sin(t * 0.5)
    out.legs[0][1] += 6 * ws
    out.legs[1][1] += 5 * Math.max(0, -ws)
  }
  out.arms[0][0] = b.arms[0][0]
  out.arms[0][1] = b.arms[0][1]
  out.arms[1][0] = b.arms[1][0]
  out.arms[1][1] = b.arms[1][1]
  out.lean = 0
  out.tilt = TILT[def.base] ?? 0
  out.bob = 0
  // hafif esinti: saç ve atkı dururken de oynar
  out.hair = 0.1 + 0.08 * Math.sin(t * 1.3)
  out.lift = 0.06 * Math.sin(t * 0.9 + 0.5)
  out.ground = true
  setArmReach(out, 1)
  out.palm = 0
  // düşünceli: baş hafif kalkık, gözler yukarı-ileri
  out.head = HEAD[def.base] ?? 0
  out.twist = 0
  out.sway = undefined
  // tabanlar yere düz basar (koşudan kalan topuk-parmak açısı taşınmaz); gevşek uzak ayağın burnu hafifçe yere değer
  const feet = out.feet ?? (out.feet = [0, 0])
  feet[0] = b.legs[0][1] > 10 ? 4 : 0
  feet[1] = 0
  out.gaze = def.base === 'cene' ? 0.5 : 0
  out.mouth = undefined
  out.mood = undefined
  out.play = 0
  out.playT = 0
  // göz kırpma: ~3,6 sn'de bir, ara sıra çift
  const bt = (t + 1.7) % 3.6
  out.blink = bt < 0.11 || (t % 11.3 < 0.3 && bt > 0.22 && bt < 0.33)
  // canlı duruş: üst gövde ağır ağır salınır (ayaklar yerinde kalır), ara sıra bir esinti saçı ve atkıyı kaldırır,
  // birkaç saniyede bir göz ucuyla ileriye ya da geriye kısa bir bakış atılır (hepsi saate bağlı, rastgelelik yok)
  out.tilt += 0.014 * Math.sin(t * 0.7 + 0.4)
  const gust = Math.pow(Math.max(0, Math.sin(t * 0.43 + 1.1)), 6)
  out.hair += 0.32 * gust
  out.lift += 0.1 * gust * Math.sin(t * 5.2)
  const gt = (t + 2.3) % 5.2
  if (gt < 1.2) out.gaze += 0.7 * smooth(Math.sin((Math.PI * gt) / 1.2)) * (Math.floor((t + 2.3) / 5.2) % 3 === 1 ? -1 : 1)

  if (sig) microInto(out, sig, t, idleT)
  const u0 = idleT - FIRST
  if (u0 < 0) return out
  const slot = Math.floor(u0 / SLOT)
  if (sig && slot % 2 === 0) {
    const sec = u0 - slot * SLOT
    if (sec < SIG_DUR[sig]) signatureInto(out, sig, sec / SIG_DUR[sig], sec)
    return out
  }
  const move = def.moves[(sig ? slot >> 1 : slot) % def.moves.length]
  const d = DUR[move]
  const u = (u0 - slot * SLOT) / d
  if (u >= 1) return out
  const env = smooth(Math.sin(Math.PI * u))
  switch (move) {
    case 'bak': {
      // etrafa bakınır: başı kaldırıp çevirir, bakış ileri-geri kayar, gövde hafifçe döner
      const s = Math.sin(PI2 * u)
      out.head = env * (-0.1 - 0.09 * Math.sin(PI2 * u + 0.6))
      out.gaze = s * env
      out.lean = s * 0.9 * env
      break
    }
    case 'tik': {
      // ayak oynatır: yakın ayak topuğunu üç kez vurur, baş ritme eşlik eder
      const tap = Math.max(0, Math.sin(PI2 * 3 * u)) * env
      out.legs[1][1] += 16 * tap
      out.legs[1][0] += 4 * tap
      out.head = 0.035 * Math.sin(PI2 * 3 * u) * env
      out.bob = 0.4 * tap
      break
    }
    case 'esne': {
      // esneme: kollar başın üstüne uzanır, gövde geriye kavislenir, göz kapanır, ağız açılır
      const e = env
      out.arms[0][0] = lerp(out.arms[0][0], ARMS_UP[0][0], e)
      out.arms[0][1] = lerp(out.arms[0][1], ARMS_UP[0][1], e)
      out.arms[1][0] = lerp(out.arms[1][0], ARMS_UP[1][0], e)
      out.arms[1][1] = lerp(out.arms[1][1], ARMS_UP[1][1], e)
      out.legs[0][1] *= 1 - 0.6 * e
      out.legs[1][1] *= 1 - 0.6 * e
      out.tilt = -0.13 * e
      out.lean = -1.1 * e
      out.head = -0.16 * e
      setArmReach(out, 1 + 0.1 * e)
      if (e > 0.3) out.blink = true
      if (e > 0.62) out.mouth = 'yawn'
      break
    }
    case 'sek': {
      // sek sek: yakın ayak bükülüp kalkar, öbür ayakla üç kez yerinde sekilir; kollar dengede yana açılır
      const hop = Math.max(0, Math.sin(PI2 * 3 * u))
      out.legs[1][0] = lerp(out.legs[1][0], 26, env)
      out.legs[1][1] = lerp(out.legs[1][1], 74, env)
      out.legs[0][1] += 10 * hop * env
      out.bob = -4.2 * hop * env
      out.arms[0][0] = lerp(out.arms[0][0], -34, env)
      out.arms[0][1] = lerp(out.arms[0][1], -10, env)
      out.arms[1][0] = lerp(out.arms[1][0], 40, env)
      out.arms[1][1] = lerp(out.arms[1][1], 70, env)
      out.hair = 0.1 + 0.5 * hop * env
      out.lift = -0.4 * hop * env
      if (env > 0.3) out.mood = 'happy'
      break
    }
    case 'sallan': {
      // topuk-parmak sallanma: üç kez parmak ucuna kalkar, topuğa döner; gövde ileri geri salınır, yüz güler
      const rock = Math.sin(PI2 * 3 * u) * env
      const toe = Math.max(0, rock)
      feet[0] = 26 * toe
      feet[1] = 26 * toe
      out.bob = -2.4 * toe
      out.tilt += 0.035 * rock
      out.lean = 0.5 * rock
      out.head = HEAD.arka - 0.03 * rock
      out.hair = 0.1 + 0.25 * toe
      if (env > 0.3) out.mood = 'happy'
      break
    }
    case 'sal': {
      // el sallar: yakın kol kalkar, ön kol sallanır
      out.arms[1][0] = lerp(out.arms[1][0], WAVE[0], env)
      out.arms[1][1] = lerp(out.arms[1][1], WAVE[1] + Math.sin(t * 13) * 22, env)
      out.head = 0.04 * env
      break
    }
  }
  return out
}

/** duruşu durağan karede tanıtan an (hareketsiz süre, sn): bakınma, esneme ve sekmede hareketin ortası, öbürlerinde taban duruş */
export const stanceMoment = (id: string) => (id === 'esner' ? FIRST + DUR.esne * 0.5 : id === 'sekip' ? FIRST + DUR.sek * 0.42 : id === 'bakinir' ? FIRST + DUR.bak * 0.3 : 0)

/** Önizleme kipleri: tek tek ya da hepsi sırayla */
export type DemoMode = 'dur' | 'kos' | 'zipla' | 'dash' | 'duvar' | 'selam' | 'dongu' | 'dans'

/** önizleme durumu: poz tamponu ve çizimin yeri/biçimi (dy: yukarı px olarak yükseklik oranı, boy birimiyle) */
export interface Demo {
  pose: Pose
  front: ReturnType<typeof newFront>
  /** zıplama yüksekliği (karakter boyuna oranı) */
  dy: number
  kx: number
  ky: number
  moving: boolean
  /** 0..1: atkı savrulması */
  flow: number
}
export const newDemo = (): Demo => ({ pose: newPose(), front: newFront(), dy: 0, kx: 1, ky: 1, moving: false, flow: 0.2 })
const land = POSES.land
const scratch = newPose()

/** zıplama: eğilme, kalkış, havada yükseliş-tepe-düşüş, iniş (squash ve stretch), toparlanma; periyot 1,7 sn */
const JUMP_T = 1.7
/** dash gösterisinin periyodu (sn) */
const DASH_T = 1.6

/**
 * Mağaza önizlemesi: oyundaki pozlarla aynı kod. mode 'dur': bekleme (etkinlikler hemen görünür: `t` hareketsiz süreyi de verir),
 * 'kos': koşu tarzıyla, 'zipla': zıplama ve iniş, 'dongu': imza sonuna kadar bekle, 2,4 sn koş, 1,7 sn zıpla.
 */
export function demoPose(d: Demo, mode: DemoMode, t: number, stance?: string, runStyle?: string, sig?: Signature, hero?: Look, dance: DanceId = 'ters'): Demo {
  let m = mode
  let lt = t
  const style = moveStyle(hero ?? 'uktun')
  if (mode === 'dongu') {
    const rest = sig ? Math.max(3.6, SIG_DUR[sig] + 0.1) : 3.6
    const cyc = rest + 2.4 + JUMP_T
    lt = t % cyc
    if (lt < rest) m = 'dur'
    else if (lt < rest + 2.4) (m = 'kos'), (lt -= rest)
    else (m = 'zipla'), (lt -= rest + 2.4)
    // dur: hareketsiz kalma saati döngü başından sayılır; önizleme hemen bir hareket gösterir
  }
  d.dy = 0
  d.kx = 1
  d.ky = 1
  d.moving = false
  d.flow = 0.2
  d.pose.front = undefined
  if (m === 'dans') {
    danceInto(idlePose(d.pose, stance, 0, t), d.front, dance, t)
    return d
  }
  if (m === 'dur') {
    // önizlemede ilk hareket erken gelsin: hareketsiz süre FIRST'ten başlar
    idlePose(d.pose, stance, FIRST + lt, t, sig)
    return d
  }
  if (m === 'kos') {
    const ph = (lt * 1.6 * strideLength(1)) / (strideLength(1, runStyle) * style.stride)
    gaitInto(d.pose, ph, 1, runStyle, style.stride)
    const weight = mode === 'dongu' ? smooth(Math.min(1, lt / 0.2, (2.4 - lt) / 0.2)) : 1
    if (weight < 1) lerpPoseInto(d.pose, idlePose(scratch, stance, 0, t), d.pose, weight)
    const step = Math.cos(PI2 * 2 * (ph - 0.07)) * 0.028 * style.bob * weight
    d.kx += 0.7 * step
    d.ky -= step
    d.moving = true
    d.flow += 0.8 * weight
    return d
  }
  if (m === 'dash') {
    // yatay dash (oyundaki `POSES.dash`): bekleme pozundan hamleye girer, hamlede kalır, 1,6 sn'de bir toparlanıp yeniden atılır
    const u = (lt % DASH_T) / DASH_T
    const k = smooth(Math.min(1, u / 0.1)) * (1 - smooth(Math.max(0, (u - 0.78) / 0.2)))
    lerpPoseInto(d.pose, idlePose(scratch, stance, 0, t), POSES.dash, k)
    d.kx = 1 + 0.1 * k
    d.ky = 1 - 0.05 * k
    d.moving = k > 0.5
    d.flow = 0.2 + 1.1 * k
    return d
  }
  if (m === 'duvar') {
    // duvara tutunma (oyundaki `POSES.wall`): yavaşça süzülür, saçlar yukarı savrulur
    const k = smooth(Math.min(1, lt / 0.25))
    lerpPoseInto(d.pose, idlePose(scratch, stance, 0, t), POSES.wall, k)
    d.dy = 0.05 * (1 - Math.cos(PI2 * lt * 0.5)) * 0.5 * k
    d.moving = true
    d.flow = 0.5
    return d
  }
  if (m === 'selam') {
    // el sallama: bekleme pozu + `idlePose`taki 'sal' hareketinin kolu (aynı WAVE sabiti, aynı sallanma)
    idlePose(d.pose, stance, 0, t, sig)
    const k = smooth(Math.min(1, lt / 0.3))
    d.pose.arms[1][0] = lerp(d.pose.arms[1][0], WAVE[0], k)
    d.pose.arms[1][1] = lerp(d.pose.arms[1][1], WAVE[1] + Math.sin(t * 13) * 22, k)
    d.pose.head = 0.04 * k
    d.pose.mood = 'happy'
    return d
  }
  // zıpla
  const u = (lt % JUMP_T) / JUMP_T
  const crouch = 0.14
  const air = 0.62
  if (u < crouch) {
    // eğilme: çömelir, gövde genişler
    const k = smooth(Math.min(1, u / 0.09))
    lerpPoseInto(d.pose, idlePose(scratch, stance, 0, t), land, k)
    const push = smooth(Math.max(0, (u - 0.09) / (crouch - 0.09)))
    lerpPoseInto(d.pose, d.pose, POSES.launch, push)
    // Arka ayak bileği dönerken parmak ucu en son kareye dek tablada kalsın.
    d.pose.ground = true
    d.pose.bob = 0
    d.kx = 1 + 0.14 * k - 0.245 * push
    d.ky = 1 - 0.12 * k + 0.26 * push
    d.flow += 0.5 * push
  } else if (u < crouch + air) {
    const a = (u - crouch) / air
    // basit balistik: vy yukarıdan aşağıya doğrusal, yükseklik parabol
    const vy = lerp(-420, 420, a)
    airPoseInto(d.pose, vy, t, 0.75 * style.stride)
    if (a < 0.12) lerpPoseInto(d.pose, POSES.launch, d.pose, smooth(a / 0.12))
    if (a > 0.86) lerpPoseInto(d.pose, d.pose, POSES.preland, smooth((a - 0.86) / 0.14))
    d.dy = 4 * a * (1 - a) * 0.72
    const up = Math.max(0, -vy / 420) * 0.14
    const down = Math.max(0, vy / 420) * 0.07
    const apex = Math.max(0, 1 - Math.abs(vy) / 110)
    d.kx = 1 - (up + down) * 0.75 + 0.05 * apex
    d.ky = 1 + up + down - 0.04 * apex
    d.moving = true
    d.flow = 0.7
  } else {
    // iniş: sönümlü yay (önce çöker, sonra hafifçe uzar)
    const lt2 = (u - crouch - air) * JUMP_T
    const sq = style.land * 1.85 * Math.exp(-11 * lt2) * Math.sin(26 * lt2)
    const contact = 1 - smooth(Math.min(1, lt2 / 0.09))
    lerpPoseInto(d.pose, idlePose(scratch, stance, 0, t), POSES.preland, contact)
    landInto(d.pose, d.pose, Math.max(0, Math.min(1, sq)))
    d.kx = 1 + 0.18 * sq - 0.0525 * contact
    d.ky = 1 - 0.15 * sq + 0.07 * contact
    d.flow += 0.5 * contact
  }
  return d
}

/** iniş ve sekme için: bir poza `land` pozunu `k` oranında karıştırır, `out`a yazar (heroAnim) */
export const landInto = (out: Pose, base: Pose, k: number) => lerpPoseInto(out, base, land, k)
