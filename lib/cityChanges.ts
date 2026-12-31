/**
 * Yenilenen şehirde neyin değiştiği, oyuncunun diliyle tek cümle (TR, EN): "Yolda Neler Değişti" penceresinin Yenilenen kartında yazar.
 * Haritası değişen şehrin satırı aynı işte yazılır ya da yenilenir; satırı olmayan şehirde kart şehrin bilgisini gösterir.
 */
export const CHANGE_MAX = 110
export const CITY_CHANGES: Record<string, readonly [string, string]> = {
  bern: ['Yola yeni bir bayrak geldi, iki taş set düşmanı iniş yerinden uzak tutuyor.', 'A new flag on the way, and two stone steps keep the foe off your landing.'],
  brugge: ['Çan kulesinin terazisi alçaldı, bira borusu artık yerin altından geçiyor.', 'The belfry scales sit lower, and the beer pipe now runs truly underground.'],
  cenevre: ['Göl vapurlarının önündeki sahanlık alçaldı: bayrakta beklerken ok artık sana değmiyor.', 'The ledge before the lake boats sits lower: arrows no longer reach you at the flag.'],
  chiangmai: ['Bambu yayla nişan alırken yanına düşman sokulmuyor: araya bir taş girdi.', 'A stone now keeps the foe away while you aim the bamboo spring.'],
  dublin: ['Barın mahzenine ve kanalın kuyusuna bayrak geldi; baca ağzındaki ok seni erken vurmuyor.', 'New flags in the pub cellar and the canal well, and the arrow by the shaft gives you time.'],
  dunhuang: ['Tavandaki kum saati koşarken alınıyor, terazinin önündeki duvar kısaldı.', 'You now catch the hourglass on the ceiling as you run, and the wall by the scales is shorter.'],
  harbin: ['Uzun atlayıştan önce yeni bir bayrak var: düşen buradan sürdürür.', 'A new flag before the long leap: fall and you carry on from here.'],
  houston: ['Baca çıkışlarındaki dikenler kalktı: ilkinin yerinde yanıp sönen taşlı, altı güvenli bir kuyu var.', 'No more spikes at the shaft exits: the first one is now a safe well under blinking stones.'],
  kanazawa: ['Ninja Tapınağı’nın basamaklarına zıplayacak yer açıldı, terazinin altına bir dal geldi.', 'There is room to jump between the Ninja Temple steps, and a new branch under the scales.'],
  kyoto: ['Bambu korusunda yayın önüne taş geldi: nişan alırken kurbağa yanına gelemiyor.', 'In the bamboo grove a stone keeps the frog away while you aim the spring.'],
  mostar: ['Eski Köprü’den atlamadan önce suyu görüyorsun, pazarın ikinci taşı genişledi.', 'You now see the water before you dive off the Old Bridge, and the bazaar’s second stone is wider.'],
  napoli: ['İspanyol Mahallesi’nde oklu bacanın tepesine bayrak geldi: balkondan düşen yeniden tırmanmaz.', 'A flag now tops the arrow shaft in the Spanish Quarter: a fall from the balconies is no longer a full climb.'],
  nazca: ['Örümcek kulesinde ok artık son sıçrayışta, tepedeki dikenin yerine de altı güvenli bir kuyu geldi.', 'In the Spider tower the arrow waits at the last leap, and a safe well replaces the top spikes.'],
  oslo: ['Kayak rayının çıkışı güvenli, çatlak taşları artık zararsız bir yerde tanıyorsun.', 'The ski rail now ends safely, and you meet cracked stones where they do no harm.'],
  selanik: ['Beyaz Kule’nin ve liman vincinin tepesinde bayrak var: düşen baştan tırmanmaz.', 'Flags on top of the White Tower and the harbour crane: a fall no longer means a full climb.'],
  ushuaia: ['Buzlu suyun karşı kıyısı yaklaştı, son düzlükte düşman yoldan çekildi.', 'The far shore of the icy water is closer, and the last stretch gives you more room.'],
  uyuni: ['Tuz Oteli’ndeki dar basamak kalktı, tavandaki diken dizileri kısaldı.', 'The narrow step in the Salt Hotel is gone, and the rows of ceiling spikes are shorter.'],
  valensiya: ['İlk çubuk yaklaştı, kuleden atlarken ineceğin yer görünüyor, kukla sahanlığın altına girmiyor.', 'The first bar is closer, the tower leap shows its landing, and the puppet stays out in the open.'],
  valletta: ['Dalgakıranın altındaki uzun yüzüş kısaldı, ardına yeni bir bayrak geldi.', 'The long swim under the breakwater is shorter, with a new flag right after it.'],
  kualalumpur: ['Hava akımları genişledi, gök köprüsünün başına ve kulelerin arasına bayrak geldi.', 'Wider updrafts, plus new flags at the sky bridge and between the towers.'],
  sanfrancisco: ['Pagodanın çıkışına bayrak geldi, ardındaki ilk tahta daha yakın.', 'A new flag at the pagoda exit, and the first plank after it is closer.'],
  tiflis: ['Hamamın dibinden dikenler kalktı, ikinci sarmaşık uzadı, son bacadan önce Checkpoint geldi.', 'No spikes under the baths, a longer second vine and a checkpoint before the last shaft.'],
  yogyakarta: ['Borobudur’un sek sekinden sonra yeni bir bayrak var.', 'A new flag waits right after the Borobudur hopscotch.'],
  panama: ['Miraflores’te dolu havuzdan kıyıya çıkarken su artık seni geri bastırmıyor.', 'At Miraflores the full lock no longer pushes you back as you climb ashore.'],
  buenosaires: ['Vinç halatlarının hemen önüne yeni bir bayrak geldi.', 'A new flag stands right before the crane ropes.'],
  chongqing: ['Büyük Kazan’da ilk çubuk yaklaştı, buhar sütunu genişledi.', 'At the Great Cauldron the first bar is closer and the steam column is wider.'],
  losangeles: ['İlk çubuğa zıplamak kolaylaştı, sudaki duba iki kat genişledi.', 'The first swing bar is easier to reach, and the float is twice as wide.'],
  havana: ['Prado’yu eski arabaların üstünden geçiyor, La Cabaña’da dokuz topuyla uçuyorsun.', 'Cross the Prado on old cars and fly from the nine o’clock cannon at La Cabaña.'],
  cusco: ['Rodadero kayasından kayıp uçuyor, çan halatıyla katedrale çıkıyorsun.', 'Slide down the Rodadero rock and fly, and climb the cathedral by its bell rope.'],
  meksiko: ['Güneş Piramidi’ne balonla çıkıyor, Ay Piramidi’nin gizli basamaklarını ortaya çıkarıyorsun.', 'Ride a balloon up the Pyramid of the Sun and reveal the hidden steps of the Moon.'],
  baku: ['Üçüncü bayrakta beklerken artık kimse üstüne yürümüyor.', 'Nothing walks into you anymore while you wait at the third flag.'],
  valparaiso: ['Meydana çıkmadan önceki bayrakta beklerken artık kimse üstüne yürümüyor.', 'Nothing walks into you anymore while you wait at the last flag before the square.'],
}
