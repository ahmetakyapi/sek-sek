import type { CharacterId } from '@/game/characters'

/**
 * Oyun Hakkında'daki yolcu kartının tek cümlesi (19 Aralık 2026, kullanıcı: "sözlük falan çok uzun"). Tam biyografi
 * `CHARACTERS[id].bio` olarak kalır ve yanında durur (`components/TravellerStage.tsx`). Türkçe metin anahtardır, İngilizcesi `lib/ui.en.ts`te.
 */
export const TRAVELLER_LINES: Record<CharacterId, string> = {
  uktun: 'Haritaları ezbere bilir, yolu hep kendisi bulur.',
  memo: 'Kırık ekranı bir bakışta tanır, her şehri eski telefonuna kaydeder.',
  lina: 'Her şehirde bir vals cümlesi bırakır.',
  teo: 'Defterdeki her yeri kendi gözüyle görmek ister.',
  defne: 'Her şehrin tadına bakmak için yola çıktı.',
  ayaz: 'Uzak şehirlerde de bir horon halkası kurmak ister.',
  lale: 'Defteri şehirlerin resimleriyle doldurmak ister.',
}
