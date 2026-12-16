#!/usr/bin/env bash
# Tam doğrulama zinciri: tip → test → her şehir için bölüm, yeniden doğuş, boss, erişim, toplananlar ve düşmanlı oynayış
# (şehir × adım paralel) → derleme.
# Kullanım: bash scripts/verify-all.sh [şehir ...]     (şehir verilmezse hepsi)
#           HIZLI=1 bash scripts/verify-all.sh istanbul  (derlemeyi ve tam test takımını atlar; düşman adımı yine koşar:
#           harita değişikliğinin en kolay bozduğu şey odur, çözücü yolu $OUT/yol altında önbelleklenir)
#           ADIMLAR=LEVELS,RESPAWN bash scripts/verify-all.sh rize  (yalnız seçilen adımlar)
# Çıktı: şehir başına tek satır; biri FAIL ise çıkış kodu 1. Ayrıntılar: $OUT/<şehir>.log
set -uo pipefail
cd "$(dirname "$0")/.."
OUT="${OUT:-${TMPDIR:-/tmp}/seksek-verify}"
JOBS="${JOBS:-$(( $(nproc 2>/dev/null || echo 4) > 1 ? $(nproc 2>/dev/null || echo 4) - 1 : 1 ))}"
mkdir -p "$OUT"; rm -f "$OUT"/*.log
fail=0

echo "▸ tip denetimi"
npx tsc --noEmit --noUnusedLocals --noUnusedParameters || fail=1

if [ $# -gt 0 ]; then
  cities=("$@")
else
  cities=()
  while IFS= read -r city; do cities+=("$city"); done < <(npx tsx -e "import {LEVELS} from './game/levels'; console.log(LEVELS.map(l=>l.id).join('\n'))")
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
KEYS=""; for st in $STEPS; do KEYS+=" ${st%%:*}"; done
echo "▸ ${#cities[@]} şehir ×$KEYS, $JOBS süreç"
export OUT
for c in "${cities[@]}"; do for st in $STEPS; do printf '%s\0%s\0' "$c" "$st"; done; done | xargs -0 -n 2 -P "$JOBS" sh -c '
  k=${2%%:*}; script=${2#*:}
  { npx tsx "scripts/$script.ts" "$1"; echo "$k $?"; } > "$OUT/$1.$k.part" 2>&1' _ || fail=1
for c in "${cities[@]}"; do
  for st in $STEPS; do cat "$OUT/$c.${st%%:*}.part"; done > "$OUT/$c.log"
  rm -f "$OUT/$c".*.part
done

for c in "${cities[@]}"; do
  line=""
  for k in $KEYS; do
    code=$(grep -E "^$k " "$OUT/$c.log" | awk '{print $2}')
    if [ "$code" = "0" ]; then line+=" $k ✓"; else line+=" $k ✗"; fail=1; fi
  done
  # bossbot çıkış koduyla değil satırıyla konuşur
  grep -q "^FAIL" "$OUT/$c.log" && { line+="  (FAIL satırı var)"; fail=1; }
  printf '%-11s%s\n' "$c" "$line"
done

if [ -z "${HIZLI:-}" ]; then
  echo "▸ derleme"
  npm run build >/dev/null 2>&1 && echo "derleme ✓" || { echo "derleme ✗"; fail=1; }
fi
# kare akıcılığı (tarayıcıda): geliştirme sunucusu açıksa koşar (npm run dev -- -p 3100)
if curl -s -o /dev/null "http://localhost:${PORT:-3100}"; then
  echo "▸ kare akıcılığı"
  node scripts/verify-frames.cjs "${cities[@]:0:3}" --port="${PORT:-3100}" || fail=1
else
  echo "▸ kare akıcılığı atlandı: geliştirme sunucusu yok (npm run dev -- -p 3100)"
fi
# performans (üretim derlemesinde gerçek oynanış): üretim sunucusu açıksa koşar (npm run build && npx next start -p 3200)
if curl -s -o /dev/null "http://localhost:${PERF_PORT:-3200}"; then
  echo "▸ performans"
  node scripts/verify-perf.cjs "${cities[@]:0:2}" --port="${PERF_PORT:-3200}" || fail=1
else
  echo "▸ performans atlandı: üretim sunucusu yok (npm run build && npx next start -p 3200)"
fi
[ $fail -eq 0 ] && echo "TEMİZ" || echo "SORUN VAR: $OUT/<şehir>.log"
exit $fail
