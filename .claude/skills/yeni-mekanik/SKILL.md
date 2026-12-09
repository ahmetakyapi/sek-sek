---
name: yeni-mekanik
description: Sek-Sek'e yeni bir oyun mekaniği ya da karo ekle (fizik, çözücü, çizim, ses, düzenleyici, test, doğrulama botları). "Yeni mekanik", "yeni karo", "uçma / yeraltı / buz gibi bir şey ekle" dendiğinde, ya da yeni şehir yeni bir şey getirecekse `yeni-sehir`den önce kullan.
argument-hint: "<mekaniğin adı ve fikri> [karo karakteri]"
---

# Yeni Mekanik

Mekanik: $ARGUMENTS

Bu yol gelgit (`A`, Mersin), yükselen hava (`V`, Balıkesir) ve donan su (`Z`, Elazığ) eklenirken sabitlendi; o üç örneği
`game/sim.ts`'te ara (`TIDE`, `LIFT`, `FROST`) ve aynı kalıbı izle.

## Tasarım kuralları (önce karar ver)

- **Saate ya da duruma bağlı, rastgele değil.** Fizik sabit adımlıdır (1/120 sn). Saate bağlı her şey `w.clock`tan türer:
  aynalı haritada ve co-op'ta aynı işler. Faz sütuna bağlıysa `level.mirror` ile asıl sütundan al (`ox`).
- **Uyar, sonra değiş.** Değişen her şey değişmeden önce görünür bir uyarı verir: yanıp sönme, çatlak, kırağı, köpük.
  Yakındaki oyuncuya ses de çalar (olay türü `game/types.ts` `GameEvent`).
- **Kimse sıkışmaz.** Katılaşan karo oyuncunun içindeyse oyuncu çıkana dek boş kalır (`rhythmHold`, `frostHold`).
- **Tuzak kurmaz.** Su altında beklenen süre nefesten (`AIR.max` 6 sn) kısa olur. Zorunlu yol nitro gibi isteğe bağlı şeye bağlanmaz.
- **Kurucuda tek `case`.** `World` kurucusundaki `switch (ch)`'ta aynı karakter iki kez geçerse yalnız ilki çalışır: 24 Kasım 2026'ya
  dek `y` (Esoli) ve `U` (pirana) suyu kuran `case`e takılıp hiç doğmuyordu. Suyun içinde duran şey suyu kuran `case` içinde
  kurulur (`if (ch === …)`). Yeni karakter eklerken `grep -n "case '<ch>'" game/sim.ts` tek satır vermeli; şüphede
  `new World(level).enemies` sayısına bak.
- **Karo karakteri:** kullanılmayan bir harf seç (`game/sim.ts` kurucusundaki `case` listesine ve `lib/customLevel.ts` `SYMBOLS`'a bak).
  Tek tırnaklı dizgide sorun çıkaran `'` gibi karakterleri seçme.

## Dokunulacak yerler

| Dosya | Ne |
|---|---|
| `game/sim.ts` | karo kodu (`export const X = <sıradaki sayı>`), sabitler (belgeli), kurucuda `case`, `has<Mekanik>` bayrağı. `tile()` karonun **o anki** fizik hâlini verir (ICE/SWIM/EMPTY…), ham hâli için `isX()`. Oyuncu durumu gerekiyorsa `Player`e alan + `freshPlayer`. Snapshot oyuncuyu kopyalar. Dünya durumu eklersen `snapshot`/`restore`a da ekle. `updatePlayer` içinde etkisi. Köpek (Kovalamaca) bekleyecekse `buildChaseCalm` |
| `game/types.ts` | yeni olaylar (`GameEvent`) |
| `game/audio.ts` · `scripts/audio-render.cjs` | olayın sesi (`sfx` switch, kısık, makamdan, yumuşak: `.claude/rules/ses.md` düşük kortizol) · efekt listesine ekle. Mekanik sürekli bir ses yapıyorsa (şelale, rüzgâr) efekt değil doğa sesi yatağıdır: `game/ambience.ts` |
| `scripts/solver.ts` | saate bağlıysa yakındaki evre `key`e girer (`frostNear` / `rhythmNear` kalıbı). Oyuncu yeni bir "karar verilebilir" durumdaysa (suda, termalde) `runMacro` kısa keser, dal açma koşulu ve `held` anahtarı onu sayar |
| `scripts/verify-enemies.ts` | `rest()`: botun karar verdiği durumlar çözücüyle aynı olmalı |
| `game/terrainDraw.ts` | zemin önbelleği saate bağlı karoyu çizmez: `tileOf` yeni karoyu `EMPTY` sayar (dinamik karo render'da çizilir) |
| `game/render.ts` | `drawX(f, w, cx, cy)`, ön tamponda (`drawWater` yanında), yalnız `w.hasX` ise. Hepsi saatten: `Math.random()` yok. Görünür alanla sınırlı döngü, kare başına nesne ayırma yok |
| `lib/customLevel.ts` · `components/Editor.tsx` · `components/editorScene.ts` | `SYMBOLS` **sonuna** ekle (eski kodlar bozulmaz). Palete `TileDef` ekle (kısayol harfi boşsa `key`siz). `drawTile`'a önizleme çizimi |
| `tests/mechanics.test.ts` | davranış testi (küçük harita, `mk` + `step`): değişim, uyarı, sıkışmama, tasarım kuralı |
| `tests/customLevel.test.ts` | kod gidip gelir, eski simgelerin sırası değişmez |
| `lib/ui.en.ts` | palet karosunun adı ve açıklamasının İngilizcesi (düzenleyici `t()` ile çevirir) |
| `scripts/check-text.ts` `MECHS` | mekaniğin sözcükleri (TR, küçük harf) → karosu: metin "şelaleye girme" diyorsa haritada `;` aranır. Testi `tests/checkText.test.ts` |
| `.claude/rules/bolumler.md` "Tasarım tuzakları" + lejant · `CLAUDE.md` kısa harita (`sim.ts` satırı) | kural, sabitler, tasarım ölçüsü (ör. "termalin en üst V satırı, inilecek taşın yürüme satırından en az bir satır yukarıda") |

## Şehre devir (mekanik bitince)

Şehrin haritası mekanik bittikten sonra çizilir (`yeni-sehir`). `level-designer` ajanına mekaniği tek paragrafta, tahmin bırakmadan ver:
karakter, sabitler (süre, hız, mesafe, döngü), uyarı süresi, oyuncunun güvenli cevapları, çözücünün onu nasıl gördüğü (durum sayar mı,
dal açar mı, "aşağı" basmadığı için ne yapamaz) ve `bolumler.md`'ye yazdığın tasarım ölçüsü. Aynı paragrafı `yeni-sehir` görev tanımına kopyala.

## Kanıt

1. `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` ve `npx vitest run tests/mechanics.test.ts tests/customLevel.test.ts tests/checkText.test.ts`;
   ses eklediysen `node scripts/audio-render.cjs` (sessiz, NaN ya da patlayan efekt FAIL)
2. Mekaniğin kullanıldığı şehirde bütün zincir (`yeni-sehir` 3. adım). Mekaniği kullanmayan şehirlerin çözücü anahtarı değişmemeli
   (yeni anahtar parçası mekanik yokken boş dizgi).
3. `npm test` (camera, perf, sim testleri bütün şehirleri dolaşır).
   Var olan bir mekaniğin fiziğini değiştirdiysen (9 Aralık 2026: suda dalış ve geçit payı, tüyle hemen havalanma) etkilenen
   şehirleri `npx tsx scripts/sehir-bul.ts <karo>` ile bul ve zinciri yalnız onlarda koş:
   `bash scripts/verify-all.sh $(npx tsx scripts/sehir-bul.ts W A Z)`. Bulut kapsayıcısında (4 çekirdek) şehir başına
   verify-levels ~30 sn, verify-respawn birkaç dakika sürer: 40+ şehirde respawn'ı arka planda başlat, beklerken belge işine geç.
   Çözücünün basmadığı tuşa bağlı kolaylık (aşağı ile dalış) çözücü yolunu değiştirmez; hız ya da konum değiştiren kolaylık
   (geçit ağzına kayma, alınca havalanma) değiştirir: o şehirlerde verify-levels + respawn şart.
4. Görsel: `node scripts/preview.cjs <şehir> x,y out.png`, saate bağlıysa iki ayrı anda (`--bekle=`). Çizimde ağır iş eklediysen
   üretim derlemesinde `node scripts/verify-perf.cjs`.
5. Renk körü güvenliği: tehlike rengi eklediysen `cbc()` ile sar (`game/colorBlind.ts`, `tests/colorBlind.test.ts`).
