-- Chicago ve Hong Kong'un haritası 16 Aralık 2026'da baştan kuruldu (kullanıcı: herkes oynamamış gibi olsun).
-- Eski haritadaki satırlar silinir. Göç her dağıtımda yeniden koşar: sınır tarih sabit olduğu için yalnız yeni harita
-- yayına girmeden (11:03 UTC) önce yazılmış satırlar gider, yeni haritadaki koşular kalır. İstemci tarafı lib/storage.ts wipeOldCities.
DELETE FROM "seksek_scores"
WHERE "created_at" < '2026-12-16T11:03:00Z'
  AND (
    "level" LIKE 'chicago@%' OR "level" LIKE 'hongkong@%'
    OR "level" IN ('yuzde:chicago', 'yuzde:hongkong')
    OR "level" LIKE 'kural:chicago:%' OR "level" LIKE 'kural:hongkong:%'
    OR "level" LIKE 'ayin:%:chicago' OR "level" LIKE 'ayin:%:hongkong'
    OR "level" LIKE 'haftasehir:%:chicago' OR "level" LIKE 'haftasehir:%:hongkong'
    OR "level" LIKE 'etkinlik:%:chicago' OR "level" LIKE 'etkinlik:%:hongkong'
    OR "level" LIKE 'mucadele:chicago-%' OR "level" LIKE 'mucadele:hongkong-%'
  );
DELETE FROM "seksek_ghosts"
WHERE "updated_at" < '2026-12-16T11:03:00Z'
  AND ("level" LIKE 'chicago@%' OR "level" LIKE 'hongkong@%' OR "level" IN ('chicago', 'hongkong'))
