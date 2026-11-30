import { talk, type Talk } from './types'

/** Kahramanmaraş: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KAHRAMANMARAS: Record<string, Talk> = {
  'Dondurmacı İrfan Usta': talk(
    ['Buyur {rol}, tam vaktinde geldin! Kazan soğudu, dondurma kıvamını buldu. Şu tokmağı bir tut bakalım, kolun ne kadar dayanıyor?', 'Come in, {rol}, right on time! The vat has cooled and the ice cream has set just right. Hold this paddle for a moment; let’s see how long your arm lasts.'],
    [
      [['Dondurma neden bu kadar uzuyor?', 'Why does the ice cream stretch so much?'], ['Sırrı salepte. Dağdaki orkidenin kökünden çıkar, sütü koyulaştırır. Bir de dövmek var: kazanda saatlerce döveriz. Ne kadar dövülürse o kadar sıkı olur; sonunda bıçakla keseriz.', 'The secret is the salep. It comes from the root of a mountain orchid and thickens the milk. Then there is the beating: we pound it in the vat for hours. The more it is pounded, the firmer it gets; in the end we cut it with a knife.']],
      [['Dondurma hiç tokmaktan kaçtı mı?', 'Has the ice cream ever run from the paddle?'], ['Kaçmak mı, bir kazan dolusu dondurma külahından fırlayıp meydana kaçtı! Şimdi orada uzayıp kısalıyor, gelen geçene top atıyor. Erimeye başlayınca tepesine bas, aklı başına gelir.', 'Run? A whole vat of ice cream leapt out of its cone and fled to the square! Now it stretches and shrinks there, throwing scoops at passers-by. When it starts to melt, stomp on its top and it will come to its senses.']],
      [['Bu ustalık size kimden kaldı?', 'Who passed this craft down to you?'], ['Dedemden. Bana ilk yıl dondurma yedirmedi, yalnız tokmak salladım. “Kolun ritmi bilmezse dondurma tutmaz” derdi. Şimdi çırağıma ben söylüyorum, o da bana bakıp gülüyor.', 'My grandfather. The first year he did not let me eat a single scoop, I only swung the paddle. “If your arm does not know the rhythm, the ice cream will not set,” he used to say. Now I say it to my apprentice, and he looks at me and laughs.']],
    ],
    [['Dondurmacının Defteri', 'The Ice Cream Maker’s Page'], ['Tatlı sabırla dövülür. Defterine yaz: aceleyle dövülen dondurma erir, ritimle dövülen uzar. Maraş’ta bir külah dondurma saatlerin emeğidir.', 'Sweetness is pounded with patience. Write it down: ice cream beaten in a hurry melts, ice cream beaten in rhythm stretches. In Maraş a cone of ice cream is hours of work.']],
  ),
  'Biberci Rukiye Teyze': talk(
    ['Gel yavrum, gel! Şu dizilere bak, güneşte kurusun diye astım. Bir avuç pul biber koyayım cebine; yolda acıkırsan ekmeğe serpersin.', 'Come, dear, come! Look at these strings, I hung them so they dry in the sun. Let me put a handful of chilli flakes in your pocket; if you get hungry on the road, sprinkle some on bread.'],
    [
      [['Maraş biberi neden bu kadar kırmızı?', 'Why is Maraş pepper so red?'], ['Güneşten, yavrum. Yaz boyu damlarda kurur, sonra çekilir, biraz yağla ovulur. Rengi koyulaşır, acısı tatlılaşır. Her evin damında bir kırmızı halı serili gibidir.', 'The sun, dear. It dries on the rooftops all summer, then it is ground and rubbed with a little oil. Its colour deepens and its heat turns sweet. Every rooftop looks as if a red carpet were spread on it.']],
      [['Bu kadar acıyı nasıl yiyorsunuz?', 'How do you eat it so hot?'], ['Acı mı? Bizim için bu tatlı sayılır! Asıl acı, dondurmacının tokmağından kaçan taşlar. Onlar da tokmak gibi oynar; bir sağa bir sola. Önce hendekte dene, dibi düz.', 'Hot? For us this counts as sweet! The real trouble is the stones that dodge the ice cream maker’s paddle. They dance like the paddle too, once right, once left. Try the ditch first; its floor is flat.']],
      [['Çarşıda en çok neyi seversiniz?', 'What do you love most in the bazaar?'], ['Sesini. Bakırcının çekici, dondurmacının tokmağı, satıcının seslenişi… Hepsi bir türkü gibi. Sabah açan dükkânın ilk sesi bütün sokağa “günaydın” der.', 'Its sound. The coppersmith’s hammer, the ice cream maker’s paddle, the sellers calling out… It is all like a folk song. The first sound of a shop opening in the morning says “good morning” to the whole street.']],
    ],
    [['Bibercinin Defteri', 'The Pepper Seller’s Page'], ['Güneş acıyı tatlandırır. Defterine yaz: yazın damda kuruyan biber kışın sofrayı ısıtır. Maraş’ta her mevsimin bir rengi, her rengin bir tadı vardır.', 'The sun sweetens the heat. Write it: pepper dried on the roof in summer warms the table in winter. In Maraş every season has a colour, and every colour a taste.']],
  ),
}
