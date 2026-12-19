#!/usr/bin/env bash
# Tam doğrulama zinciri: tip → test → her şehir için bölüm, yeniden doğuş, boss, erişim, toplananlar ve düşmanlı oynayış
# (şehir × adım paralel, scripts/kosucu.ts) → derleme.
# Kullanım: bash scripts/verify-all.sh [şehir ...]     (şehir verilmezse hepsi)
#           HIZLI=1 bash scripts/verify-all.sh istanbul  (derlemeyi ve tam test takımını atlar; düşman adımı yine koşar:
#           harita değişikliğinin en kolay bozduğu şey odur, çözücü yolu $TMPDIR/seksek-yol altında önbelleklenir)
#           ADIMLAR=LEVELS,RESPAWN bash scripts/verify-all.sh rize  (yalnız seçilen adımlar)
# Adımlar: LEVELS (verify-levels: bütün bölüm, meydan yolu dahil) · RESPAWN (verify-respawn) · BOSS (bossbot) ·
#          REACH (audit-reach) · ITEMS (verify-items) · ENEMIES (verify-enemies). Tipik alt kümeler:
#          yalnız metin/çizim değişti → hiçbiri (sehir-hizli yeter) · meydan yolu → LEVELS,RESPAWN · boss → BOSS ·
#          toplanan/gizli köşe → REACH,ITEMS · harita parçası → hepsi.
# Ortam: JOBS=n      en çok n süreç (varsayılan: boştaki çekirdek, `npx tsx scripts/kosucu.ts is-sayisi`; ajanlar JOBS=2 verir)
#        ADIM_SURE=s  adım başına süre sınırı (varsayılan 1200 sn; aşan adım "TIMEOUT" yazar, 0 = sınırsız)
#        OUT=dizin   günlük dizini (varsayılan her koşuda yeni bir geçici dizin). Betik yalnız kendi dosyalarını
#                    (<şehir>.log) yazar ve siler; dizindeki başka dosyalar (çağıranın günlüğü) korunur.
#        YUK=0       yük kapısını kapatır (varsayılan: 1 dk yük çekirdek sayısını aşınca yeni adım beklenir)
# Çıktı: şehir başına tek satır; biri FAIL ya da TIMEOUT ise çıkış kodu 1. Ayrıntılar: $OUT/<şehir>.log
set -uo pipefail
cd "$(dirname "$0")/.."
OUT="${OUT:-$(mktemp -d "${TMPDIR:-/tmp}/seksek-verify.XXXXXX")}"
mkdir -p "$OUT"
export OUT
fail=0

# Tip denetimi. HIZLI kipte kullanılmayan değişken/parametre (TS6133, TS6196, TS6198) yalnız uyarıdır: paralel çalışan
# başka bir ajanın yarım dosyası herkesin şehir denetimini düşürmesin (yayın zinciri ve tam kip yine düşürür).
# TIP=0: atla (aynı ağaçta tsc'yi az önce koştuysan).
if [ "${TIP:-1}" != "0" ]; then
  echo "▸ tip denetimi"
  tsc_out=$(npx tsc --noEmit --noUnusedLocals --noUnusedParameters 2>&1); tsc_code=$?
  hard=$(printf '%s\n' "$tsc_out" | grep -E 'error TS' | grep -vE 'error TS(6133|6196|6198)' || true)
  unused=$(printf '%s\n' "$tsc_out" | grep -E 'error TS(6133|6196|6198)' || true)
  [ -n "$hard" ] && { printf '%s\n' "$hard"; fail=1; }
  # tsc çöktüyse (hata satırı yok ama çıkış kodu sıfır değil) yine düşer
  [ $tsc_code -ne 0 ] && [ -z "$hard$unused" ] && { printf '%s\n' "$tsc_out" | tail -5; fail=1; }
  if [ -n "$unused" ]; then
    printf '%s\n' "$unused"
    if [ -n "${HIZLI:-}" ]; then echo "  (kullanılmayanlar HIZLI kipte uyarı; yayından önce temizlenir)"; else fail=1; fi
  fi
fi

if [ $# -gt 0 ]; then
  cities=("$@")
else
  cities=()
  while IFS= read -r city; do cities+=("$city"); done < <(npx tsx -e "import {ALL_LEVELS} from './game/levels'; console.log(ALL_LEVELS.map(l=>l.id).join('\n'))")
fi
[ "${#cities[@]}" -gt 0 ] || exit 1

if [ -z "${HIZLI:-}" ]; then
  echo "▸ testler"
  npm test 2>&1 | awk '/Tests|FAIL|AssertionError/' || fail=1
fi

# İş birimi şehir değil (şehir, adım) çifti: tek şehirde de bütün çekirdekler çalışır (16 Aralık 2026, kullanıcı: "yeni
# harita testlerini hızlandır"). Meydan yolu ayrıca koşmaz: verify-levels bütün bölümü, meydan yolu dahil tarar
# (verify-prelude yalnız meydan yolunu yazarken hızlı denemedir).
STEPS="LEVELS:verify-levels RESPAWN:verify-respawn BOSS:bossbot REACH:audit-reach ITEMS:verify-items ENEMIES:verify-enemies"
# ADIMLAR=LEVELS,ITEMS: yalnız değişikliğin dokunabildiği adımlar (ör. su fiziği boss'u ve statik erişimi değiştirmez)
if [ -n "${ADIMLAR:-}" ]; then
  keep=""; for st in $STEPS; do case ",$ADIMLAR," in *",${st%%:*},"*) keep+=" $st";; esac; done; STEPS="$keep"
fi
[ -n "$STEPS" ] || { echo "ADIMLAR hiçbir adımla eşleşmedi: LEVELS RESPAWN BOSS REACH ITEMS ENEMIES"; exit 2; }
for c in "${cities[@]}"; do rm -f "$OUT/$c.log"; done
# yük kapısı, süre sınırı ve şehir satırları scripts/kosucu.ts'te
node --import tsx scripts/kosucu.ts adimlar --out "$OUT" --adimlar "$(echo $STEPS | tr ' ' ',')" "${cities[@]}" || fail=1

if [ -z "${HIZLI:-}" ]; then
  echo "▸ derleme"
  npm run build >/dev/null 2>&1 && echo "derleme ✓" || { echo "derleme ✗"; fail=1; }
fi
# Tarayıcı adımları yalnız tam kipte (ya da KARE=1): HIZLI kipte paralel ajanların her biri tarayıcı açmasın.
# kare akıcılığı: geliştirme sunucusu açıksa koşar (PORT; yoksa 3101, sonra 3100 denenir)
if [ -n "${HIZLI:-}" ] && [ "${KARE:-0}" != "1" ]; then
  echo "▸ kare akıcılığı ve performans HIZLI kipte atlandı (KARE=1 ile koşar)"
elif port=$(for p in ${PORT:-3101 3100}; do curl -s -o /dev/null "http://localhost:$p" && { echo "$p"; break; }; done) && [ -n "$port" ]; then
  echo "▸ kare akıcılığı ($port)"
  node scripts/verify-frames.cjs "${cities[@]:0:3}" --port="$port" || fail=1
else
  echo "▸ kare akıcılığı atlandı: geliştirme sunucusu yok (npm run dev -- -p 3101)"
fi
# performans (üretim derlemesinde gerçek oynanış): üretim sunucusu açıksa koşar (npm run build && npx next start -p 3200)
if [ -n "${HIZLI:-}" ] && [ "${KARE:-0}" != "1" ]; then :
elif curl -s -o /dev/null "http://localhost:${PERF_PORT:-3200}"; then
  echo "▸ performans"
  node scripts/verify-perf.cjs "${cities[@]:0:2}" --port="${PERF_PORT:-3200}" || fail=1
else
  echo "▸ performans atlandı: üretim sunucusu yok (npm run build && npx next start -p 3200)"
fi
[ $fail -eq 0 ] && echo "TEMİZ" || echo "SORUN VAR: $OUT/<şehir>.log"
exit $fail
