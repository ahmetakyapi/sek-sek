#!/bin/bash
# Hızlı denetim (kurulum-denetimi, 19 Aralık 2026): "bitti"nin tanımı. Taze klonda, bulutta ve
# yerelde aynı koşar; bütün adımları koşar (ilk düşüşte durmaz), sonda düşenleri listeler, düşen
# varsa 1 ile çıkar. Bulut oturumunda Stop kancası (.claude/hooks/on-stop.sh) bunu koşturur.
#
# Burada OLMAYANLAR (uzun sürer; CI ya da elle):
#   npm run build                                   — CI ve push öncesi zincir (CLAUDE.md altın kural 2)
#   OUT="$(mktemp -d)" bash scripts/verify-all.sh <şehir>  — değişen şehrin çözücü zinciri (/dogrula)
#   npm run test:degisen -- --hepsi                 — fizik/çözücü değiştiyse yayından önce
set -u
cd "$(dirname "$0")/.." || exit 1

dusen=()
adim() {
  local ad="$1"; shift
  echo "── $ad"
  if ! "$@"; then dusen+=("$ad"); fi
}

[ -d node_modules ] || npm ci --no-audit --no-fund >/dev/null

adim "tip (ölü kod dahil)" npx tsc --noEmit --noUnusedLocals --noUnusedParameters
adim "şehir kayıtları (city-check, CI'daki adım; ~8 sn)" npx tsx scripts/city-check.ts
adim "testler (etkilenenler)" npm run test:degisen

if [ ${#dusen[@]} -gt 0 ]; then
  echo "DÜŞEN: ${dusen[*]}"
  exit 1
fi
echo "check.sh: hepsi geçti"
