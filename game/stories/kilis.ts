import { talk, type Talk } from './types'

/** Kilis: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_KILIS: Record<string, Talk> = {
  'Tavacı Latif Usta': talk(
    ['Buyur {rol}, fırın daha yeni açıldı! Tepsi tepsi Kilis tava çıkıyor; kokusu konakların avlusuna kadar gider.', 'Come in, {rol}, the oven has only just opened! Tray after tray of Kilis tava is coming out; the smell reaches the mansion courtyards.'],
    [
      [['Tava neden mahalle fırınında pişiyor?', 'Why does tava bake in the neighbourhood oven?'], ['Evdeki ocak o tepsiyi almaz evladım. Herkes tepsisini hazırlar, fırına getirir; ben de odun ateşinde, taşın sıcağında ağır ağır pişiririm.', 'A home stove can’t take a tray that size, child. Everyone prepares their tray and brings it to the oven; I bake it slowly on the wood fire, in the heat of the stone.']],
      [['Tepsiler karışınca kime ne düşüyor?', 'When the trays get mixed up, who gets what?'], ['Karışmaz! Her tepsinin kenarına hamurdan bir işaret yaparım. Bir kere bir komşu öbürünün tavasını yedi, ertesi hafta iki tepsi getirdi, ödeşti.', 'They never get mixed! I mark the rim of each tray with a bit of dough. Once a neighbour ate the other’s tava; the next week he brought two trays and they were even.']],
      [['Fırını kaç yıldır yakıyorsunuz?', 'How many years have you kept the oven burning?'], ['Babam yakardı, ben de on dört yaşında küreği elime aldım. Fırının taşı benden yaşlı; ben ona bakarım, o da bana ekmek verir.', 'My father kept it, and I took up the peel at fourteen. The oven stone is older than me; I look after it, and it gives me bread.']],
    ],
    [['Tavacının Sözü', 'The Tava Maker’s Saying'], ['Yaz bakalım: “Ateşi aceleye getiren yemeği yakar, misafiri bekleten sofrayı soğutur.” Yolun sıcak olsun.', 'Write this down: “Whoever rushes the fire burns the food; whoever keeps the guest waiting lets the table go cold.” May your road stay warm.']],
  ),
  'Zeytinci Galip': talk(
    ['Hoş geldin! Gölgeme otur biraz. Bu ağaçların kimi dedemin dedesinden kalma, hâlâ meyve verir.', 'Welcome! Sit in my shade a while. Some of these trees were left by my grandfather’s grandfather, and they still bear fruit.'],
    [
      [['Zeytin yağa nasıl dönüşüyor?', 'How does an olive turn into oil?'], ['Hasatta silker, toplarız, aynı gün yağhaneye götürürüz. Orada yıkanır, ezilir, hamuru sıkılır; yeşil altın gibi akar. Bekleyen zeytin yağını küstürür.', 'At harvest we shake the trees, gather the olives and take them to the press the same day. There they are washed, crushed and the paste is pressed; it flows like green gold. An olive that waits sulks its oil away.']],
      [['Bir ağaç kaç kişiyi doyurur?', 'How many people can one tree feed?'], ['İyi yılda bir evin bütün kışını! Kötü yılda da beni doyurur, çünkü yakınmaktan karnım şişer.', 'In a good year, a whole household through the winter! In a bad year it still fills me up, because I get stuffed with complaining.']],
      [['Zeytine bakmayı kimden öğrendiniz?', 'Who taught you to care for olives?'], ['Rahmetli anam öğretti budamayı: “Ağaca kuş geçecek kadar yol aç, güneş de geçsin” derdi. Hâlâ öyle budarım.', 'My late mother taught me pruning: “Open the tree enough for a bird to fly through, and the sun will come too,” she used to say. I still prune that way.']],
    ],
    [['Zeytincinin Öğüdü', 'The Olive Grower’s Advice'], ['Yaz: “Zeytin ağacını diken, gölgesinde oturmayı torununa bırakır.” Sabırlı ol, yolun bereketli olsun.', 'Write: “Whoever plants an olive tree leaves sitting in its shade to the grandchildren.” Be patient, and may your road be fruitful.']],
  ),
}
