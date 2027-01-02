---
name: yeni-mekanik
description: Sek-Sek'e yeni bir oyun mekaniği ya da karo ekle (fizik, çözücü, çizim, ses, düzenleyici, test, doğrulama botları). "Yeni mekanik", "yeni karo", "uçma / yeraltı / buz gibi bir şey ekle" dendiğinde, ya da yeni şehir yeni bir şey getirecekse `yeni-sehir`den önce kullan.
argument-hint: "<mekaniğin adı ve fikri> [karo karakteri]"
---

# Yeni Mekanik

Mekanik: $ARGUMENTS

**Nereye yazılır:** yeni mekanik kendi modülünde yaşar, `sim.ts` yalnız kancaları çağırır. Örnek `game/marvels.ts` (son on mekanik, on kanca):
`buildX` (haritadan kurar; parçası yoksa `null`) · `stepX` (dünya saati) · `moveX` (yolcuyu taşırsa) · `xTile` (karonun o anki hâli) · `packX`/`unpackX`
(snapshot) · `saveX`/`resetX` (bayrak ve ölüm). Çizimi `game/marvelDraw.ts` kalıbında. Bir iki karoluk ek ise en yakın modüle girer (`contraptions.ts`,
`sports.ts`, `wonders.ts`, `states.ts`). Saate bağlı eski örnekler `sim.ts`'te: `TIDE`, `LIFT`, `FROST`.

**Sıra:** saf mantık ve davranış testi → `sim.ts` kancaları → snapshot → çözücü anahtarı → çizim ve ses → düzenleyici ve ipucu kartı → `levels.md` ölçüsü.
Bir dalgada birden çok mekanik varsa ortak dosyaları (`sim.ts`, `solver.ts`, `render.ts`) yalnız ana oturum yazar; ajanlar kendi modülünü ve testini.

## Tasarım kuralları (önce karar ver)

- **Saate ya da duruma bağlı, rastgele değil.** Fizik sabit adımlıdır (1/120 sn). Saate bağlı her şey `w.clock`tan türer:
  co-op'ta aynı işler.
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
| kendi modülün + `game/sim.ts` | karo kodu (`export const X = <sıradaki sayı>`), sabitler (belgeli), kurucuda kurulum ya da `case`, `has<Mekanik>` bayrağı. `tile()` karonun **o anki** fizik hâlini verir (ICE/SWIM/EMPTY…), ham hâli için `isX()`. Oyuncu durumu gerekiyorsa `Player`e alan + `freshPlayer`. Snapshot oyuncuyu kopyalar. Dünya durumu eklersen `snapshot`/`restore`a da ekle. `updatePlayer` içinde etkisi. Köpek (Kovalamaca) bekleyecekse `buildChaseCalm` |
| `game/types.ts` | yeni olaylar (`GameEvent`) |
| `game/tips.ts` | ilk karşılaşma kartı: `MECH_TIPS`e karo karakteri + başlık + tek cümle ne yapılacağı (TR + EN); oyuncu mekaniği ilk görünce bir kez çıkar (`tests/tips.test.ts`) |
| `game/audio.ts` · `scripts/audio-render.cjs` | olayın sesi (`sfx` switch, kısık, makamdan, yumuşak: `.claude/rules/audio.md` düşük kortizol) · efekt listesine ekle. Mekanik sürekli bir ses yapıyorsa (şelale, rüzgâr) efekt değil doğa sesi yatağıdır: `game/ambience.ts` |
| `scripts/solver.ts` | saate bağlıysa yakındaki evre `key`e girer (`frostNear` / `rhythmNear` kalıbı). Oyuncu yeni bir "karar verilebilir" durumdaysa (suda, termalde) `runMacro` kısa keser, dal açma koşulu ve `held` anahtarı onu sayar |
| `scripts/verify-enemies.ts` | `rest()`: botun karar verdiği durumlar çözücüyle aynı olmalı |
| `game/terrainDraw.ts` | zemin önbelleği saate bağlı karoyu çizmez: `tileOf` yeni karoyu `EMPTY` sayar (dinamik karo render'da çizilir) |
| `game/mechDraw.ts` + `game/render.ts` | `drawX(c, v, w)`: vektör, dünya koordinatı, durağan parça `stamp` ile önbellekte; `drawFront`'tan yalnız `w.hasX` ise çağrılır (ön tampona çizilmez). `scripts/art/mechanics.cjs` `CELLS` listesine her durumu eklenir. Hepsi saatten: `Math.random()` yok. Görünür alanla sınırlı döngü, kare başına nesne ayırma yok |
| `lib/customLevel.ts` · `components/Editor.tsx` · `components/editorScene.ts` | `SYMBOLS` **sonuna** ekle (eski kodlar bozulmaz). Palete `TileDef` ekle (kısayol harfi boşsa `key`siz). `drawTile`'a önizleme çizimi |
| `tests/mechanics*.test.ts` | davranış testi (küçük harita, `tests/helpers/world.ts` `mk` + `step`; çözücü koşan yeni mekaniğe kendi `mechanics<Ad>.test.ts` dosyası, dosyalar ayrı süreçte koşar): değişim, uyarı, sıkışmama, tasarım kuralı |
| `tests/customLevel.test.ts` | kod gidip gelir, eski simgelerin sırası değişmez |
| `lib/ui.en.ts` | palet karosunun adı ve açıklamasının İngilizcesi (düzenleyici `t()` ile çevirir) |
| `scripts/check-text.ts` `MECHS` | mekaniğin sözcükleri (TR, küçük harf) → karosu: metin "şelaleye girme" diyorsa haritada `;` aranır. Testi `tests/checkText.test.ts` |
| `.claude/rules/levels.md` "Tasarım tuzakları" + lejant · `.claude/project-map.md` (`sim.ts` satırı) | kural, sabitler, tasarım ölçüsü (ör. "termalin en üst V satırı, inilecek taşın yürüme satırından en az bir satır yukarıda") |

## Hız (29 Aralık 2026'da ölçüldü; çözücü ve testler bu iki yerde yavaşlar)

- `tile()` ve `isSolid()` saniyede milyonlarca kez çağrılır. Yeni karonun satırını boşluk/taş kısa yolunun **altına** yaz. O kısa yol testleri 107 sn'den 58 sn'ye indirdi.
- Sık çarpışan kutuyu `{ x, y, w, h, … }` sırasıyla kur: biçim ayrılırsa V8 `overlap`'i durmadan yeniden derler (`BOX_SHAPE`, sim.ts).
- Şüphede ölç: `node --cpu-prof`; tek işlev sürenin beşte birini aşıyorsa önce onu düzelt, bütçeyi ya da testi kısma.

## Şehre devir (mekanik bitince)

Şehrin haritası mekanik bittikten sonra çizilir (`yeni-sehir`). `level-designer` ajanına mekaniği tek paragrafta, tahmin bırakmadan ver:
karakter, sabitler (süre, hız, mesafe, döngü), uyarı süresi, oyuncunun güvenli cevapları, çözücünün onu nasıl gördüğü (durum sayar mı,
dal açar mı, "aşağı" basmadığı için ne yapamaz) ve `levels.md`'ye yazdığın tasarım ölçüsü. Aynı paragrafı `yeni-sehir` görev tanımına kopyala.

## Kanıt

1. `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` ve `npx vitest run mechanics tests/customLevel.test.ts tests/checkText.test.ts`;
   ses eklediysen `node scripts/audio-render.cjs` (sessiz, NaN ya da patlayan efekt FAIL)
2. Mekaniğin kullanıldığı şehirde bütün zincir (`yeni-sehir` "Kanıt"). Mekaniği kullanmayan şehirlerin çözücü anahtarı değişmemeli
   (yeni anahtar parçası mekanik yokken boş dizgi).
3. Mekanik fiziği değiştiyse etkilenen şehirleri `npx tsx scripts/find-city.ts W A Z` gibi bir sorguyla bul.
   Listeyi kontrol et. [Yayın rehberindeki](../yayinla/SKILL.md) şehir zincirini bu kimliklerle çalıştır.
   `verify-all.sh` için ayrı `OUT` dizini seç. Son birleşik sürümün tam testini ana oturum üstlenir.
   Çözücünün basmadığı tuşa bağlı kolaylık (aşağı ile dalış) çözücü yolunu değiştirmez; hız ya da konum değiştiren kolaylık
   (geçit ağzına kayma, alınca havalanma) değiştirir: o şehirlerde verify-levels + respawn şart.
4. Görsel: `node scripts/preview.cjs <şehir> x,y out.png`, saate bağlıysa iki ayrı anda (`--bekle=`). Çizimde ağır iş eklediysen
   üretim derlemesinde `node scripts/verify-perf.cjs`.
5. Renk körü güvenliği: tehlike rengi eklediysen `cbc()` ile sar (`game/colorBlind.ts`, `tests/colorBlind.test.ts`).

## Bitti

- "Kanıt" listesinin 1-5. adımları çıktıyla raporda; `tests/mechanics*.test.ts`e eklenen davranış testi bir kez bilerek bozulup kırmızı görüldü.
- `grep -n "case '<ch>'" game/sim.ts` tek satır; `SYMBOLS`'a sona eklendi, `tests/customLevel.test.ts` geçti.
- Mekanik `levels.md` "Tasarım tuzakları"nda kesin ölçüsüyle yazılı; `check-text.ts` `MECHS`'te sözcükleri var.
- Mekaniği kullanmayan şehirlerin çözücü anahtarı değişmedi; fizik değiştiyse `find-city.ts` ile bulunan şehirlerde `verify-all` koştu.
- `npx vitest run tests/determinism.test.ts` geçti: yeni dünya durumu `snapshot`/`restore`a girdi, sim `Math.random` okumuyor.

## Kaçınılacak Hatalar

- 2026-11-24: `y` ve `U` suyu kuran `case`e takılıp hiç doğmuyordu (aynı karakter iki `case`te); `grep -n "case '<ch>'"` tek satır vermeli.
- 2026-11-26: Kastamonu'nun şelalesi mekanik yarımken çizildi, kural değişince harita baştan kuruldu; mekanik önce, şehir sonra.
- 2026-12-09: geçit ağzına kayma ve tüyle havalanma çözücü yolunu değiştirdi ama yalnız birim testi koştu; hız ya da konum değiştiren kolaylıkta etkilenen şehirlerde verify-levels + respawn şart.
- 2026-12-18: `verify-enemies` yükselen havada takıldı; haritayı değil botu düzelt, bot çözücüyle aynı durumlarda karar verir.
- 2026-12-18: "ok tuzakları aynı hizada" muhafız testi hiçbir şey yakalamıyordu (ok tuzağı katı karo); yeni muhafız testi bir kez bilerek bozulur.
