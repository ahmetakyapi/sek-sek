import DocPage, { type DocSection } from '@/components/DocPage'
import { pageMeta } from '@/lib/pageMeta'

export const metadata = pageMeta({
  title: 'Destek · Sek-Sek',
  description: 'Sek-Sek’te kayıt, şifre, ses ve dokunmatik sorularının cevapları; bize nasıl ulaşırsın.',
  path: '/support',
})

/** Destek sayfası (App Store Connect "Support URL"): sık sorulanlar, altında iletişim */
const TR: DocSection[] = [
  ['Şifremi Unuttum', ['Oyunda oturumun açıksa Hesap ekranında “Yeni Şifre Belirle” ile yenisini yaz. Oturumun hiçbir cihazda açık değilse şifre şimdilik yenilenemiyor; hesapsız ya da yeni bir hesapla oynayabilirsin.']],
  [
    'İlerlemem Görünmüyor',
    [
      'Hesabın varsa Hesap ekranından giriş yap: ilerlemen hesabınla gelir.',
      'Hesapsız oynadıysan ilerleme yalnız oynadığın cihazda ve tarayıcıdadır. Gizli sekmede açılan oyun kaydı saklamaz.',
    ],
  ],
  ['Bir Yerde Takıldım', ['Ayarlar’daki Rahat Mod oyunu yavaşlatır: şehir ilerlemen kaydedilir; rekor, turnuva ve skor tablosu yazılmaz. Dilediğin an kapatabilirsin.']],
  ['Ses Gelmiyor', ['iPhone’da sessiz anahtarına ve ses düzeyine bak, sonra ekrana bir kez dokun. Ayarlar’da müzik ve efekt ayrı ayrı açılır.']],
  ['Tuşlar Elime Uymuyor', ['Klavyede tuşları Ayarlar’daki Kontroller bölümünden değiştirebilirsin. Dokunmatikte ve oyun kolunda ne neye yarar, aynı yerde yazar.']],
  ['Hesabımı Silmek İstiyorum', ['Hesap ekranının altındaki “Hesabı Sil” ile hemen silinir. Hesabına giremiyorsan aşağıdan bize yaz; şifreni hiçbir yere yazma.']],
]

const EN: DocSection[] = [
  ['I Forgot My Password', ['If you are still signed in, open the Account screen and use “Set a New Password”. If you are not signed in on any device, a password cannot be reset yet; you can play as a guest or with a new account.']],
  [
    'My Progress Is Missing',
    [
      'If you have an account, sign in from the Account screen: your progress comes with it.',
      'If you play without an account, your progress stays only on that device and browser. A private tab does not keep a save.',
    ],
  ],
  ['I Am Stuck', ['Relaxed Mode in Settings slows the game down: your city progress is saved, but records, tournaments and the leaderboard are not. You can turn it off at any time.']],
  ['There Is No Sound', ['On iPhone, check the silent switch and the volume, then tap the screen once. Music and effects have separate switches in Settings.']],
  ['The Buttons Do Not Suit My Hands', ['On a keyboard you can change the keys in Settings, under Controls. The same place explains what each touch and gamepad button does.']],
  ['I Want to Delete My Account', ['Use “Delete Account” at the bottom of the Account screen; it is deleted right away. If you cannot sign in, write to us below, and never include your password.']],
]

export default function SupportPage() {
  return <DocPage city="bursa" tr={{ title: 'Destek', updated: '25 Aralık 2026', sections: TR }} en={{ title: 'Support', updated: '25 December 2026', sections: EN }} />
}
