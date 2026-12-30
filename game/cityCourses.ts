import type { Challenge } from './challenges'

/**
 * Şehir Mücadeleleri (27 Aralık 2026): bu tarihten sonra eklenen her şehrin kendi mekaniğini sınayan kesiti (bayrak aralığı).
 * `CHALLENGES`'tan ayrı durur: o havuz büyürse geçmiş günlerin ve haftaların mücadelesi değişirdi (`dailyMini`, Turnuva, Kum Saati).
 */
export const CITY_COURSES: Challenge[] = [
  { id: 'selanik', level: 'selanik', name: 'Kulenin İçinden Süzülüş', from: 2, to: 5, par: 17, gold: 12 },
  { id: 'mostar', level: 'mostar', name: 'İki Kule, Bir Dalış', from: 3, to: 5, par: 24, gold: 18 },
  { id: 'brugge', level: 'brugge', name: 'Kanattan Kanada', from: 4, to: 5, par: 17.7, gold: 10 },
  { id: 'merida', level: 'merida', name: 'İki Yılan Arası', from: 4, to: 5, par: 21, gold: 17 },
  { id: 'bogota', level: 'bogota', name: 'Ağır Çık, Hafif Uç', from: 3, to: 4, par: 17, gold: 14 },
  { id: 'albuquerque', level: 'albuquerque', name: 'Tavanla Diken Arası', from: 2, to: 3, par: 25.1, gold: 14 },
  { id: 'paro', level: 'paro', name: 'Rüzgârdan Oka', from: 4, to: 5, par: 16 },
  { id: 'siraz', level: 'siraz', name: 'Işığın Gidişi, Dönüşü', from: 3, to: 5, par: 41.8, gold: 24 },
  { id: 'mumbai', level: 'mumbai', name: 'Kendi Trenini Yakala', from: 2, to: 3, par: 29.6, gold: 20 },
  { id: 'nara', level: 'nara', name: 'Ateş Sönmeden', from: 6, to: 7, par: 15, gold: 10 },
]
