import { talk, type Talk } from './types'

/** Semerkant: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SEMERKANT: Record<string, Talk> = {
  'Fırıncı Bahodir Usta': talk(
    ['Assalomu alaykum! Ben Bahodir. Siyob Pazarı’nın köşesinde tandırım var; sabah ezanından önce ateşi yakar, öğleye dek yüzlerce nan pişiririm.', 'Assalomu alaykum! I’m Bahodir. I have a tandoor on the corner of the Siab Bazaar; I light the fire before dawn and bake hundreds of loaves by noon.'],
    [
      [['Nanın ortasındaki desen ne işe yarıyor?', 'What is the pattern in the middle of the bread for?'], ['Çekiçle basarım; hamurun ortası kabarmasın, iyi pişsin diye. Ama asıl sebebi şu: her fırının deseni başkadır, nanına bakan kimin tandırından çıktığını bilir.', 'I press it in with the stamp, so the middle doesn’t puff up and bakes through. But the real reason is this: every bakery has its own pattern, so anyone who looks at a loaf knows whose tandoor it came from.']],
      [['Bu nan gerçekten bayatlamıyor mu?', 'Does this bread really never go stale?'], ['Bayatlar tabii, ama çok geç! Dedem derdi ki Semerkant nanı Buhara’ya varınca bile tazedir; Buharalılar bunu duyunca hep güler.', 'It does, of course, just very late! My grandfather used to say a Samarkand loaf is still fresh when it reaches Bukhara; the people of Bukhara always laugh when they hear that.']],
      [['Tandırın sıcağına nasıl dayanıyorsunuz?', 'How do you stand the heat of the tandoor?'], ['Kolumu ıslak bezle sararım, gerisi alışkanlık. Otuz yıldır her sabah aynı ateş; o ateş yanmazsa mahalle kahvaltısız kalır.', 'I wrap my arm in a wet cloth; the rest is habit. Thirty years of the same fire every morning; if it doesn’t burn, the whole neighbourhood goes without breakfast.']],
    ],
    [['Bahodir’in sözü', 'Bahodir’s saying'], ['Nanı ters koyma, sofrayı küstürme: ekmek yolcuyu eve döndürür.', 'Never set bread upside down, never offend the table: bread brings the traveller home.']],
  ),
  'Gulnora Teyze': talk(
    ['Ben Gulnora. Şah-ı Zinde’nin merdiveninin dibinde kuru kayısı, kuru üzüm, badem satarım; gelen geçen bir avuç alıp yukarı öyle çıkar.', 'I’m Gulnora. I sell dried apricots, raisins and almonds at the foot of the Shah-i-Zinda stairs; people take a handful and then climb.'],
    [
      [['Türbelerin mavisi neden bu kadar parlak?', 'Why is the blue of the mausoleums so bright?'], ['Usta çinicilerin işi: sırrı kobalttan ve bakırdan yaparlar, sonra fırında öyle pişirirler ki altı yüz yıl geçse de solmaz. Güneş vurunca kubbeler gökten mavi olur.', 'That is the work of master tilers: they make the glaze from cobalt and copper, then fire it so well that it doesn’t fade even after six hundred years. When the sun hits them, the domes turn bluer than the sky.']],
      [['Basamakları saydınız mı hiç?', 'Have you ever counted the steps?'], ['Her gün sayarım! Çıkarken bir sayı, inerken başka sayı çıkıyor; demek ki dileğim daha kabul olmadı. Yarın yine sayacağım.', 'Every day! Going up I get one number and coming down another; so my wish hasn’t been granted yet. I’ll count again tomorrow.']],
      [['Burada yaşamak size ne hissettiriyor?', 'How does it feel to live here?'], ['Sabah türbelerin arasından geçerken kendimi bir masalın içinde sanırım. Sonra biri kayısının fiyatını sorar, masal biter, iş başlar.', 'Walking between the mausoleums in the morning, I feel like I’m inside a fairy tale. Then someone asks the price of the apricots, the tale ends and work begins.']],
    ],
    [['Gulnora Teyze’nin öğüdü', 'Auntie Gulnora’s advice'], ['Merdiveni say, ama yukarı bakmayı unutma: mavi, başını kaldırana görünür.', 'Count the steps, but don’t forget to look up: the blue shows itself to those who raise their heads.']],
  ),
}
