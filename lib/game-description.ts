import { ALL_LEVELS } from '@/game/levels'

// Tanıtım sayfaları, paylaşım kartları ve uygulama aynı rotayı anlatır.
export const cityCount = ALL_LEVELS.length
export const keepsakeCount = ALL_LEVELS.reduce((total, level) => total + level.facts.length, 0)
export const gameDescription = `İstanbul’dan Kyoto’ya ${cityCount} şehirde Gezgin’in yarım kalan defterini tamamla. ${keepsakeCount} hatıra topla. Sek-Sek’i telefonda veya tarayıcıda Türkçe ve İngilizce oyna.`
