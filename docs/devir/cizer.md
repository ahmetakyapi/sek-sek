# Çizer görev kâğıdı: yeni şehirlerin görünümü

Oku: CLAUDE.md "Bölüm ölçütleri" 6 ve 12, `.claude/rules/cizim.md`, `.claude/rules/boss.md` (ad ve portre), `.claude/skills/yeni-sehir/SKILL.md` + `yeni-dunya-sehri` çizim adımları, `.claude/memory/MEMORY.md` çizim tercihleri. Şehirlerin temaları ve parçaları: /tmp/claude-0/s/033278021990/scratchpad/gorev.md "Şehir notları"; harita varsa `game/cities/<id>.ts` başındaki yorum. Boss kaydı `game/boss.ts` (ad, kutu, hamleler hazır; değiştirme).

Şehir başına (hepsi TASLAK olarak duruyor; TASLAK yorumu kalmasın, hiçbir çizim başka şehre devretmesin):
- `game/art.ts`: CITY paleti (hava, düşman türü yer/hava, dost hayvan; boss türüyle ve düşmanla aynı tür olmaz) + `buildLayers` kendi katmanı: şehrin gerçek siluetini çizen uzak/orta/yakın katman. Arka plan göz yormasın, zeminle aynı tonda olmasın; oyun yolunun okunurluğunu bozmasın.
- `game/bossDraw.ts` boss (duruş, işaret, saldırı, yorgun, öfke hâlleri), `game/bossFx.ts` renkleri; `game/enemyDraw.ts` hatıra (KEEPSAKES).
- `game/terrainDraw.ts` LOOK zemini; `PART_LOOKS` satırı yoksa altı parçaya ayrı kaplama; `game/terrainProps.ts` PART_PROPS; `game/streetScenes.ts` ve `game/interiors.ts` sahneleri; `game/render.ts`te şehir tablosu gerekenler; `game/hallerDraw.ts`/`game/music.ts` satırı (makam) gerekiyorsa.
- Yeni mekanikler `game/harikaDraw.ts`te hazır; şehre özgü renk gerekirse küçük bir kit ekle.
- Manzara: `node scripts/art/manzara.cjs <id>` + `npx tsx scripts/art/postcards.ts`, boss portresi (`scripts/art` altındaki araçla), ilgili testler (`paintings`, `perf`). Kart görselini (banners) harita bitince ana oturum üretir.

Gerçekçi insan figürü ve "yapay zekâ gibi" duran görünüm yok. Kanıt: her şehir için oyun içi önizleme (dev sunucusu http://localhost:3100 açık, kapatma: `PORT=3100 node scripts/preview.cjs <id> ...`, bir masaüstü bir `--telefon`), boss hâlleri föyü; hepsini AÇIP bak ve düzelt.
Sınırlar: `game/levels.ts`, `game/content.en.ts`, `game/cities/*`, `game/finales/*`, `game/sim.ts`, `game/harika.ts`, `scripts/solver.ts` senin değil; başkaları aynı anda çalışıyor, yalnız Edit ile küçük parça değiştir. Commit/push/checkout/restore/pkill yok. JOBS=2; geçici dosyalar /tmp/claude-0/s/033278021990/scratchpad/cizim-<id>/. Her şehir bitince tsc temiz olsun.
Rapor: dosyalar, bakılan görüntülerin yolları, komut çıktılarının son satırı, açık kalanlar.
