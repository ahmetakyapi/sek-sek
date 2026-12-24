# Bern: kurucunun teslim raporu (24 Aralık 2026)

BERN: harita, meydan yolu, metin (TR+EN) ve madalya yazıldı; son haritada **ENEMIES adımı tamamlanmadı**. `verify-all`da LEVELS, RESPAWN, BOSS, REACH ve ITEMS geçti. Commit yok.

## Açık kalanlar
1. **ENEMIES kanıtı yok.**
   - Önceki haritada 1200 sn'de iki kez TIMEOUT verdi.
   - Son haritada süreci ben durdurdum: kapsam daraldı, makine yükü 53'tü. Günlükteki `ENEMIES 143` ve `✗` bundandır, ölçüt düşüşü değildir.
   - Boş makinede: `ADIM_SURE=3600 ADIMLAR=ENEMIES JOBS=2 HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh bern`
   - Dolaylı bulgu: `verify-enemies.ts`in scratch kopyasını parça parça, çoğunu tek tohumla (7) koştum. Yedi parça da çıkışa vardı. Yalnız P6'da zayıf oyuncu öldü: tohum 7'de 2, tohum 19'da 1. P3 koşusu hatırayı taşımadan önceki haritadaydı. Bu, üç tohumlu bütün şehir koşusunun yerini tutmaz.
2. **`city-check` hâlâ FAIL**, yalnız çizerin dosyaları yüzünden: `public/sehirler/bern.webp` ve `assets/cities/bern.png` yok (`node scripts/art/banners.cjs bern`).
3. **`tsc` şu an temiz değil.** Çıktının son 4 satırına baktım; dördü de `game/bossDraw.ts` 22014, 22084, 22085 ve 22098'de, başkasının dosyası. Benim dosyalarımda görünen hata yok, ama son koşuda listenin tamamına bakmadım.
4. **Son `sehir-hizli`de meydan adımı 180 sn'de TIMEOUT** (yük altında). Meydan haritası, geçen 52 sn'lik koşudan beri değişmedi ve son LEVELS meydanı da kapsıyor.
5. `check.sh`, `npm run build` ve bağımsız `verifier` koşulmadı. P6'nın son hâline ekranda bakmadım; meydana ve P6'nın önceki hâline baktım.

## Parçalar
| # | Yer | Bağlanan mekanikler | "Önce düşün" anı |
|---|---|---|---|
| 1 | Kramgasse, Einstein'ın evi | izafiyet + ritim kapıları, sonra + platform | Beklemek kapıyı açmaz, yerinde zıplamak açar. |
| 2 | Lauben | izafiyet + çatlak kapak + ok | Kapak duranı taşır; kırmak için zıplamak gerekir. |
| 3 | Münster, Mattelift | izafiyet + nefes bacası; sonra iki ters asansör | İkinci bacanın altı boş; yüzler kapanınca atla. |
| 4 | Aare, Nydegg | bölgede kurulan saat + bölge dışında tekne + perde + ok; ritim tıkaçlı baca | Tekneye ne zaman binileceği. Kapanan tıkaç zemin olur, pul yanındaki cepte. |
| 5 | Ayı Parkı | izafiyet + iki ters kütük + çürük dal; oklu baca | Kütükleri kıyıda zıplayarak yaklaştır. |
| 6 | Gül Bahçesi | bölgesiz iki kapı + çatlak yol + diken; bölgede asansör; nefes + ritim bacası | Nefes ile tıkacın ortak anı. |
| Meydan | Zytglogge'nin içi | izafiyet + ters ritim taşları, sonra çark | Vuruşu zıplayarak say. Nazar, üçüncü taştan geriye ve yukarı bakınca görünür. |

Son turda değişenler:
- **P4:** Teknesiz geçiliyordu; orta perdeyi kaldırdım, kestirme kapandı.
- **P6:** Kapalı ilk kapının önünde duran oyuncu, zaman donduğu için çatlak yolda mahsur kalıyordu. İlk kapı artık sağlam zeminde, kemerde saat sütunu yok.
- **P3:** Zayıf oyuncunun alamadığı hatırayı asansörlerin buluştuğu hizaya taşıdım; ITEMS sonra geçti.

## Son çıktılar
`verify-all` (son harita):
```
bern  LEVELS ✓ RESPAWN ✓ BOSS ✓ REACH ✓ ITEMS ✓ ENEMIES ✗ (641 sn)
OK Bern 486x24 çıkış:evet hatıra:3/3 bayrak:13/13 pul:evet nazar:evet anahtar:evet durum:264
OK Bern doğuş noktası 14/14
OK Bern bot 40 sn, 1 düşüş · zayıf 24, 0 · insan paylı 29, 0 · insan paylı zayıf 26, 0
OK Bern hepsi bir dayanağın menzilinde
OK Bern hepsi alınır, hepsinden çıkılır
ENEMIES 143   (ben durdurdum)
```
- **`sehir-hizli`:** ölçüt ✗ (yalnız iki resim) · metin ✓ · meydan TIMEOUT · baş payı ✓ · erişim ✓ · tasarım ✓ · benzerlik ✓
- **`verify-prelude`:** `OK Bern meydan yolu · 66 karo · tam: geçer · zayıf: geçer · yürü+zıpla: geçer · 52400 ms`
- **`check-text bern`:** OK. `story` + `checkText`: 22/22.
- **Süre:** çözücü 102,4 sn, boss 29 sn. Formülle altın 155, gümüş 205, bronz 275. Kayıttaki `[200, 270, 360]` yalnız üst sınırdır.
- **`sim`, `books`, `maps`, `tips`, `backdrop`, `terrainProps`, `scores`:** 974 geçti, 3 test düştü: Oslo'nun boş haritası (2) ve `tips`te `rail` kartının hiçbir haritada bulunmaması. Ayrıca `maps`in açılış kancası 10 sn'de zaman aşımına uğradı. P4 ve P6 değişmeden önce koştu.
- **`groundLooks`:** düşüyor, listesinde Bern yok.

## Mekanik gerekli mi (karoyu silip çözdüm)
| Silinen | Sonuç |
|---|---|
| P1 platform, P2 çatlak taşlar, P3 asansörler, P4 tekne, meydan `}` taşları | Çözüm yok |
| P6 asansör | Yalnız o bölüm kesilip denendi: çözüm yok. Bütün parçada arama zaman aşımına uğradı. |
| P5 çürük dal | **Dalsız da geçiliyor**, dal isteğe bağlı |
| P2 ve P6'da izafiyet sütunları (`ī`; P6'nın önceki hâlinde) | **Yine geçiliyor** |

**`ī` tek başına zorunlu olamıyor.** Yalnız duran oyuncunun saatini durdurduğu için silinince harita kolaylaşır: bulmaca düz beklemeye döner. Zorunlu olan eşlik eden mekaniklerdir.

## Betikte gördüğüm sorun (dokunmadım)
`scripts/verify-enemies.ts` botu izafiyet bölgesinde bekleyerek zaman geçirmeye çalışıyor, ama saat akmıyor. Sabrı dolunca yolu yeniden arıyor; yavaşlığın bir nedeni bu olabilir.
- **Denediğim:** bölgede beklemenin puanını düşürmek. Belirgin fayda görmedim; yük oynadığı için ölçüm güvenilir değil.
- **Denemediğim öneri:** `still()` işlevi `timeHolds` doğruyken `true` dönsün, sabır kısalsın.

## Değişen dosyalar
- **Kendi dosyalarım:** `/home/user/sek-sek/game/cities/bern.ts`, `/home/user/sek-sek/game/finales/bern.ts`, `/home/user/sek-sek/game/stories/bern.ts`
- **Ortak dosyalarda yalnız Bern satırları** (`/home/user/sek-sek/game/` altında): `levels.ts` (`parts: partStarts(bernRoad)` dahil), `content.en.ts`, `flagMoments.ts`, `features.ts`, `medals.ts`, `terrainDraw.ts` (`PART_LOOKS`)
- **Betikle üretilen:** `/home/user/sek-sek/game/stories/keys.ts` (`story-keys.ts`; bütün şehirlerin adlarını yazar)
- Haritanın üretim kaynağı `/tmp/claude-0/s/033278021990/scratchpad/bern/parts.ts`, geçicidir. Sonraki oturum doğrudan `game/cities/bern.ts`i düzenlesin; parça genişlikleri 4'ün katı kalmalı, nefes bacasının evresi sütuna bağlı.
