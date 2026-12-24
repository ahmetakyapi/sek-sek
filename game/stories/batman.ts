import { talk, type Talk } from './types'

/** Batman: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BATMAN: Record<string, Talk> = {
  'Dolmacı Hejar Usta': talk(
    ['Hoş geldin {rol}! Burnuna gelen koku kaburga dolması: sabahtan beri tencerede, kemiği kendiliğinden ayrılıyor.', 'Welcome, {rol}! The smell reaching your nose is stuffed lamb ribs: in the pot since morning, the bones slide out on their own.'],
    [
      [['Dolmayı nasıl yapıyorsun?', 'How do you make the dolma?'], ['Kuzu kaburgasının zarını açarsın, içine pirinç, badem, biraz kıyma ve baharat doldurursun. Ağzını dikersin, sonra kısık ateşte saatlerce pişirirsin. Acele eden yarı çiğ yer.', 'You open the membrane of the lamb ribs and fill it with rice, almonds, a little mince and spices. You sew it shut, then cook it for hours on a low flame. Whoever hurries eats it half raw.']],
      [['Dolmalar nasıl yola saçıldı?', 'How did the dolmas end up on the road?'], ['Raman’ın tulumbası yüzünden! Dağdan sekerek indi, çekiç kafasıyla tezgâha bir vurdu, tencerenin kapağı uçtu. Biri kuleye, biri köprüye, biri Hasankeyf’e. Kafası öne düşünce üstüne bas.', 'Because of the Raman pumpjack! It came bouncing down the mountain, banged the counter with its hammer head and the pot lid flew off. One went to the tower, one to the bridge, one to Hasankeyf. Stomp it when its head droops.']],
      [['Bu işi kimden öğrendin?', 'Who taught you this trade?'], ['Annemden. Bayram sabahları bütün mahalle onun tenceresinin başına toplanırdı. İğneyle ipi bana ilk o tutturdu; “Dolmayı diken sabrı da diker” derdi.', 'From my mother. On holiday mornings the whole neighbourhood gathered around her pot. She was the first to put the needle and thread in my hand; “Whoever sews a dolma sews patience too,” she used to say.']],
    ],
    [['Dolmacının Defteri', 'The Dolma Cook’s Page'], ['İyi yemek ateşi kısık, sofrası kalabalık olur. Defterine yaz: Batman’da misafir aç kalkmaz.', 'A good meal has a low flame and a crowded table. Write it down: in Batman no guest leaves the table hungry.']],
  ),
  'Sondajcı Siyar': talk(
    ['Kaskını sağlam bağla, burası petrol sahası! Duyuyor musun? Tulumbalar gıcırdayarak eğilip kalkıyor, dağ nefes alıyor gibi.', 'Fasten your helmet, this is an oil field! Hear that? The pumpjacks creak as they nod, as if the mountain were breathing.'],
    [
      [['Petrol burada nasıl bulundu?', 'How was oil found here?'], ['1940’ta Raman’da açılan kuyudan petrol geldi; birkaç yıl sonra ülkenin ilk büyük petrol üretimi burada başladı. Rafineri de kurulunca köy kasaba, kasaba şehir oldu.', 'In 1940 oil came up from a well drilled on Raman; a few years later the country’s first large-scale oil production began here. Once the refinery was built too, the village became a town and the town became a city.']],
      [['Hiç üstün başın kapkara oldu mu?', 'Have you ever been covered in black?'], ['Her gün! Annem tulumumu yıkamaktan vazgeçti, ayrı bir leğen aldı. Kediler bile beni kokumdan tanıyor, petrolü görünce peşime takılıyorlar.', 'Every day! My mother gave up washing my overalls and bought a separate tub. Even the cats know me by my smell; they follow me around when they see the oil.']],
      [['Bu işi neden seçtin?', 'Why did you choose this work?'], ['Dedem ilk kuyularda çalışmış, babam rafineride. Ben de çocukken tulumbaların ritmini sayarak uyurdum. Bu dağ bizim ailenin ekmeği.', 'My grandfather worked on the first wells, my father at the refinery. As a child I fell asleep counting the rhythm of the pumpjacks. This mountain is our family’s bread.']],
    ],
    [['Sondajcının Defteri', 'The Driller’s Page'], ['Asıl zenginlik derinde durur, sabırla çıkar. Defterine yaz: Raman’da toprağın altı da üstü kadar cömert.', 'True wealth lies deep and comes up with patience. Write it down: on Raman the ground below is as generous as the ground above.']],
  ),
}
