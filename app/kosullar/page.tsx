import DocPage, { type DocSection } from '@/components/DocPage'
import { pageMeta } from '@/lib/pageMeta'

export const metadata = pageMeta({
  title: 'Kullanım Koşulları · Sek-Sek',
  description: 'Sek-Sek’te kullanıcı adı ve harita paylaşırken uyulan kurallar.',
  path: '/kosullar',
})

/** Kullanım koşulları (App Store kuralı 1.2: kullanıcı içeriği olan uygulama kuralını yazar ve üye olurken gösterir). Metin kodla aynı
 * olmalı: kaç şikâyette harita kalkar `MAP_HIDE_REPORTS`, engelleme `lib/blocked.ts`. */
const TR: DocSection[] = [
  ['Kısaca', ['Sek-Sek ücretsizdir. Hesap açarak ya da harita yayınlayarak buradaki kuralları kabul edersin.']],
  [
    'Başkalarının Gördüğü İçerik',
    [
      'Kullanıcı adın, skorların ve yayınladığın haritalar herkese görünür.',
      'Küfür, hakaret, nefret, tehdit, cinsellik ve başkasının kişisel bilgisi yasaktır. Bu tür içeriğe ve başkasını rahatsız eden davranışa hiç hoşgörü yoktur.',
      'Başkasının çizdiği haritayı kendi haritan gibi yayınlama.',
    ],
  ],
  [
    'Kurala Uymayan İçerik',
    [
      'Uygunsuz bir ad ya da harita görürsen “Şikâyet Et” ile bildir, “Engelle” ile kendi ekranından kaldır.',
      'Şikâyetleri inceleriz. Kurala uymayan içeriği kaldırır, tekrarlayan hesabı kapatırız.',
    ],
  ],
  ['Dürüst Oyun', ['Skorlar sunucuda denetlenir. Hileyle elde edilen skor silinir.']],
  ['Hesabın', ['Şifreni kimseyle paylaşma. Hesabını Hesap ekranından istediğin an silebilirsin.']],
  ['Haritaların', ['Yayınladığın harita senindir. Yayınlayarak onu Sek-Sek’te göstermemize ve başkalarının oynamasına izin verirsin; istediğin an silebilirsin.']],
  ['Oyunun Sürekliliği', ['Oyun olduğu gibi sunulur. Bakım ya da arıza yüzünden skor tablosu bir süre açılmayabilir; oyun bağlantısız da oynanır.']],
]

const EN: DocSection[] = [
  ['In Short', ['Sek-Sek is free. By creating an account or publishing a map you agree to the rules on this page.']],
  [
    'Content Others Can See',
    [
      'Your username, scores and published maps are visible to everyone.',
      'Profanity, insults, hate, threats, sexual content and other people’s personal information are not allowed. There is no tolerance for such content or for abusive behaviour.',
      'Do not publish someone else’s map as your own.',
    ],
  ],
  [
    'Content That Breaks the Rules',
    [
      'If you see an inappropriate name or map, tell us with “Report” and remove it from your own screen with “Block”.',
      'We review reports, remove content that breaks the rules and close accounts that keep breaking them.',
    ],
  ],
  ['Fair Play', ['Scores are checked on the server. Scores gained by cheating are deleted.']],
  ['Your Account', ['Do not share your password. You can delete your account from the Account screen at any time.']],
  ['Your Maps', ['A map you publish stays yours. By publishing it you let us show it in Sek-Sek and let others play it; you can delete it at any time.']],
  ['Availability', ['The game is provided as is. Leaderboards may be unavailable for a while during maintenance or an outage; the game itself also works offline.']],
]

export default function Kosullar() {
  return <DocPage city="ankara" tr={{ title: 'Kullanım Koşulları', updated: '25 Aralık 2026', sections: TR }} en={{ title: 'Terms of Use', updated: '25 December 2026', sections: EN }} />
}
