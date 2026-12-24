import { talk, type Talk } from './types'

/** Karaman: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_KARAMAN: Record<string, Talk> = {
  'Peynirci Habibe Usta': talk(
    ['Hoş geldin {rol}! Tezgâhımda Divle peyniri var; Ayrancı’nın obruğunda aylarca bekledi, şimdi tam kıvamında.', 'Welcome, {rol}! My stall has Divle cheese; it waited for months in the sinkhole at Ayrancı and now it is just right.'],
    [
      [['Peyniri neden mağarada bekletiyorsunuz?', 'Why do you age the cheese in a cave?'], ['Obruğun içi yaz kış aynı serinlikte, aynı nemde kalır. Peynir orada yavaş yavaş küf tutar; tadını kayadan, havadan alır.', 'Inside the sinkhole it stays just as cool and damp in summer and winter. The cheese slowly grows its mould there; it takes its taste from the rock and the air.']],
      [['Bu küflü peyniri yiyene ne olur?', 'What happens to whoever eats this mouldy cheese?'], ['Bir kez yiyen bir daha başka peynir beğenmez, ben de müşterimi kaybetmem! Küf dediğin peynirin sakalıdır, olgunluğundan.', 'Whoever eats it once never likes another cheese again, so I never lose a customer! The mould is just the cheese’s beard, a sign of its age.']],
      [['Peynirciliği size kim öğretti?', 'Who taught you cheesemaking?'], ['Anamdan. Tulumu kendi elleriyle diker, obruğa kendi indirirdi. Bana hep “peynire acele edersen ekşir” derdi.', 'From my mother. She sewed the skins by hand and carried them down into the sinkhole herself. She always told me, “Hurry the cheese and it turns sour.”']],
    ],
    [['Peynircinin Sözü', 'The Cheesemaker’s Saying'], ['Yaz bakalım: “Toprağın altında bekleyen, sofranın başına geçer.” Yolun bereketli olsun.', 'Write this: “What waits under the ground takes the head of the table.” May your road be plentiful.']],
  ),
  'Taşkaleli Alaaddin': talk(
    ['Selam olsun! Taşkale’ye hoş geldin. Şu kayada gördüğün her kapı bir ambardır; birinin anahtarı da bende.', 'Peace be with you! Welcome to Taşkale. Every door you see in that rock is a granary; the key to one of them is mine.'],
    [
      [['Ambarlar kayaya neden oyulmuş?', 'Why are the granaries carved into the rock?'], ['Kayanın içi serin ve kurudur; buğday orada ne çürür ne böceklenir. Tohumluğu bir yıldan öbürüne bozmadan saklarız.', 'The inside of the rock is cool and dry; wheat neither rots nor gets weevils there. We keep our seed from one year to the next without it spoiling.']],
      [['Bu kadar kapının hangisi sizin, karıştırmıyor musunuz?', 'With so many doors, don’t you mix up which one is yours?'], ['Karıştıran oldu tabii! Komşu bir kış bizim fasulyeyi yemiş, baharda tohumunu getirdi. Şimdi kapıma işaret kazıdım.', 'Of course someone did! One winter the neighbour ate our beans and brought back seed in spring. Now I’ve carved a mark on my door.']],
      [['Bu ambarları kim yapmış?', 'Who made these granaries?'], ['Dedelerimizin dedeleri. Kimi taşı keski ile oydu, kimi ipi tuttu. Biz de çocuklarımıza ipe tırmanmayı öğretiyoruz.', 'Our grandfathers’ grandfathers. Some carved the stone with chisels, some held the rope. We teach our children to climb the rope too.']],
    ],
    [['Ambarcının Dersi', 'The Granary Keeper’s Lesson'], ['Yaz: “Ambarı dolu olanın gönlü de tok olur.” Bugün biriktir, yarın paylaş.', 'Write: “Whoever has a full granary has a full heart too.” Save today, share tomorrow.']],
  ),
}
