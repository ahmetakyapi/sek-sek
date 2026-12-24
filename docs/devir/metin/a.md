# a kümesi · yapısal konular (metin değişikliğiyle çözülmeyen)

Onaylananlar: `a.onay.json`. Aşağıdakiler ana oturumun kararını ya da `game/` dışındaki bir dosyayı ister.

## 1. Birlikte uygulanması gereken takımlar (a.onay.json içinde)
- **manila, zindan yerine nehir kapısı:** kart, tabela, Hikâye Gezisi soru ve cevabı, iki şehir insanı, bayrak cümlesi, özellik satırı. Yarısı uygulanırsa metin kendisiyle çelişir. Harita ve iç mekân çizimi değişmez.
- **dunhuang, Dokuz Renkli Geyik yerine Geyik Serabı:** boss adı, tabela, iki boss satırı ve “coloured” yazımı. Önemi “kritik”ten “orta”ya indirildi: Buda’nın önceki yaşamı bilgisi iki kaynakla doğru, ama boss’un kendisi saygısız çizilmemiş. `docs/yol-haritasi.md` ve `bossFx.ts`, `bossDraw.ts` yorumları eski adı taşır, elle güncellenmeli.
- **manila boss adı** (Fenerli Tarsiyer), **kualalumpur boss adı** (Dev Gergedan Böceği), **tiflis**, **kanazawa**, **valparaiso** İngilizce boss adları: `boss.ts` ve `features.ts` eşleri listede; `docs/yol-haritasi.md` ile çizim yorumları listede yok.
- **valensiya, iki kurtulan kukla:** bilgi sayfası ile Ximo’nun sözü.

## 2. Çizim kalıbı (look) adına ya da işine uymayan kişiler (metin doğru, değişmesin)
“Şehir insanları” işiyle birleşmeli.
- Kesin: dublin Aoife (usta, bıyıklı) → rehber · baku Nigar (zanaatkar, bıyıklı) → teyze · nazca Zoila (zanaatkar) → rehber, Wilber (rehber, at kuyruklu kadın) → amca.
- İş kıyafeti yanlış: baku Rauf (kitapçı aşçı külahlı) → genc, Kamran → zanaatkar · uyuni Fermín → zanaatkar · nazca Abelardo → zanaatkar · kanazawa Seiun (kalpaklı, sazlı) → amca, Kisaburo → zanaatkar · sian Baozhen → amca · dunhuang Changming → zanaatkar, Lingling → rehber.
- Olası (ad iki cinse de verilir): kanazawa Tomoe → teyze · sian Meilin → genc.
- Okuyucunun genel ad bilgisiyle verdiği, tek tek doğrulanmamış liste: Hedwig (nurnberg finali), Amélie (cenevre), Darlene (houston), Agneta ve Torsten (stokholm), Annelies (zurih), Ghita (pisa), Marguerite Teyze (neworleans), Oyuun (ulanbator), Yufen (chongqing finali), Ah-Lan (taipei), Channary (siemreap), Ngatini ve Bayu (yogyakarta), Levan (tiflis).

## 3. Yinelenen kişi adı
- “Marguerite Teyze” hem neworleans (Kostümcü, `levels.ts`) hem chicago finalinde (Çeşmeci). Biri değişmeli.
- lapaz finalindeki Primitiva ile uyuni’deki Primitivo neredeyse aynı ad; uyuni tarafı Severino oldu, lapaz kalabilir.

## 4. `game/` dışındaki yazım
- `lib/ui.en.ts`: harbor (2 satır), colored, Color-Blind, new colors Amerikan yazımı; oyunun kuralı İngiliz yazımı. Anahtar değil değer tarafı değişir.

## 5. Oyun geneli kararlar
- **Kart alt başlığı:** kural Title Case; 166 şehrin yaklaşık 70 Türkçe, 46 İngilizce alt başlığı cümle düzenindeydi. Bu kümenin 24 şehri onay listesinde. Kalan 46 şehir için hazır, denetlenmiş çiftler: `/tmp/claude-0/s/033278021990/scratchpad/kur/altbaslik.json` (aynı biçim). Öbür kümeler aynı alt başlığı değiştirdiyse önce onlarınki uygulanmalı.
- **Yeraltı / yer altı:** toprağın altı anlamı onay listesinde bütün şehirlerde ayrı yazıldı. Bilerek bırakılanlar: Derinkuyu Yeraltı Şehri (resmî ad), nevsehir “Yeraltı Rehberi Elif” (Hikâye Gezisi anahtarı, kayıt etkiler) ve aynı konuşmadaki “Yeraltı şehrinde”, “yeraltı dünyası”.
- **yerçekimi:** TDK “yer çekimi” yazar, oyun her yerde bitişik. Hepsi birden değişmeli ya da hiçbiri; listeye konmadı.
- **sek sek (yogyakarta):** TDK “seksek”; oyunun adına gönderme olduğu için reddedildi.
- **Gezgin notlarında tırnak:** yarısı ‘ ’, yarısı “ ”. ‘ ile açılan alıntı kesme işaretiyle karışıyor; yalnız montreal düzeltildi, tek biçim önerilir.

## 6. Mekanik sözü
- panama kule tabelası “eğilip geç” diyordu; oyunda eğilme yok, düzeltildi. `finales/panama.ts` yorumunda aynı söz kalıyor.

## 7. Reddedilenler
- yogyakarta “sek sek” (yukarıda).
- montreal “Fernande’nin” → “Fernande’ın”: kural olarak savunulabilir ama çocuk adı yazıldığı gibi okur, kazanç yok.
- nurnberg “Ore Dağları’ndan gelen fındıkkıran”: bugünkü cümle Nürnberg’in buluşu demiyor; dağın Türkçe adı da kaynaktan kaynağa değişiyor.
