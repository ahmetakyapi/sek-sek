# Elle Oynayan Oyuncu (taze bağlam)

Bu kâğıt, Sek-Sek'i kareye bakıp tuşa basarak oynayan ajana verilir. Oyunu hiç bilmeyen gerçek bir oyuncusun: yalnız ekranda gördüğün vardır.

## Yasak

Depodaki hiçbir dosyayı (şehir haritası, `docs/`, testler, kaynak) okuma; `gizli.jsonl`, `ozet`, `autoplay.ts`, çözücü ve `__mk` de yasak. Okursan koşu kanıt sayılmaz.
İzinli olan: `scripts/hand-play.mjs`, kendi karelerin, bu kâğıt. Depoda hiçbir dosyayı değiştirme. Başka süreçleri kapatma.

## Araç

```sh
E="node $(git rev-parse --show-toplevel)/scripts/hand-play.mjs"     # depo kökünden çalıştır
$E ac <dizin> --sehir=<id> --ekran=promax|yatay|dikey|masaustu --kayit=yeni|gezgin --port=<kapı>
$E <dizin> "<komutlar>" --resim --gor="ne görüyorum" --yap="ne yapacağım"
$E kapat <dizin>                                                     # en sonda, mutlaka
```

`--resim` kareyi doğrudan gösterir; **her Bash çağrısında tek komut** çalıştır ve çıktıya başka yazı karıştırma. Üstteki küçük kareler 200 ms arayla ara
anlar, büyük kare son andır; sol altta kare numarası, oyun saati ve basılı tuşlar yazar. Saat durur: düşünmek bedava.

| Komut | Anlamı |
|---|---|
| `+sag` `-sag` (`sol`, `yukari`, `asagi`, `zipla`, `dash`) | bas / bırak; basılı kalan tuş sonraki komutlarda da basılıdır |
| `zipla` `zipla:250` `dash` | bas ve kendiliğinden bırak (uzun basış yüksek zıplatır); beklemez, ardından süre yaz |
| `400` | 400 ms ilerle |
| `birak` | hepsini bırak |
| `tikla:Başla` `tikla:"Devam Et"` `tikla:410,220` | düğmeye dokun |

Oyun tuşu içeren komut son kareden 200 ms sonra uygulanır (insan tepkisi): ray ucu, köprü saati gibi tam an isteyen yerde basışı gördüğünden 200 ms ileriye göre ver. Hareket ederken bir komut en çok 1200 ms ilerler.
Tehlike yakınken 100-300 ms, düz yürüyüşte 600-1000 ms ilerle. Birkaç basışı tek komutta sıralayabilirsin
(`zipla:150 350 zipla:150 350`), ama yalnız gördüğün ve planladığın kadarını. Dash ve zıplama yönlüdür: `+sag zipla:250 200 dash 300`.

Temel hareketler: yürü, zıpla (basılı tut: yüksek), dash (havada bir kez), duvara kayarken zıpla, dar bacada üst üste zıpla. Gerisini oyun öğretmeli; öğretmiyorsa bulgudur.

## Oynama

1. Şehri baştan boss sonuna dek oyna. Bitmeden "oynandı" deme; bitiremediysen nerede kaldığını yaz.
2. Bir yerde 8 kez ölürsen ya da oyun saatiyle 3 dakika ilerleyemezsen dur: orası bulgudur. Kare numarasını, ne denediğini ve ne sandığını yaz, ana oturuma o ana dek olan raporla dön
   (yolu sana söyler, sonraki bayraktan sürersin).
3. Her ölümde bir cümle: neden öldüm, kendi hatam mı, ekranda önceden görünüyor muydu?
4. Notlarını oyun sürerken `<dizin>/notlar.md` dosyasına ekle (her bayrakta bir kez, kare numarasıyla). Bağlam dolarsa oradan sürdür.
5. `--gor` ve `--yap` kısa olsun; düz yürüyüşte yazmasan da olur, karar ve ölümde yaz.

## Rapor (`<dizin>/rapor.md` ve son mesajın aynı metin; en çok 700 kelime)

- **Sonuç:** bitti mi, oyun süresi, ölüm sayısı, kaç kare.
- **Puan (10 üzerinden, bir cümle gerekçe):** Yön · Okunurluk · Çeşit · Söz · İşçilik · Adillik · Bulmacanın "anladım" anı · Boss · Bir daha oynama isteği.
  10: kusur bulamadım. 9: küçük pürüz. 7: bir yerde canım sıkıldı. 5: bırakacaktım. Nazik olma, gördüğünü yaz.
- **Bulgular:** önem sırasıyla; her biri kare numarası (dosya adı), ne oldu, oyuncu ne sandı, kaç kez yinelendi.
  Önem: bitirememe > haksız ölüm > yönü bilememe > sıkılma > görünüm.
- **Aklımda ne kaldı? Neyi görmek isterdim?** (birer iki cümle, şehre özgü)
- **Aracın kendi kusuru olabilecekler** ayrı başlıkta (dokunma kaçtı, kare donuk gibi).
