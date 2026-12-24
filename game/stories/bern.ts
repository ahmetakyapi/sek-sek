import { talk, type Talk } from './types'

/** Bern: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BERN: Record<string, Talk> = {
  'Soğancı Rösli': talk(
    ['Grüessech {rol}! Ben Rösli. Soğan örerim; evet, saç gibi. Ağlama, daha hiçbirini kesmedim.', 'Grüessech, {rol}! I’m Rösli. I braid onions; yes, like hair. No need to cry, I haven’t cut a single one yet.'],
    [
      [['Soğan neden örülür?', 'Why braid an onion?'], ['Sapından asarsın, kış boyu kuru kalır. Aralarına kuru çiçek katarım ki mutfak da sevinsin. Kasımın dördüncü pazartesisi, gün doğmadan meydana ineriz; öğlene tezgâhta bir şey kalmaz.', 'You hang it by the stalks and it keeps dry all winter. I weave in dried flowers so the kitchen is happy too. On the fourth Monday of November we are in the square before dawn, and by noon the stall is bare.']],
      [['Bu şehirde zaman gerçekten duruyor mu?', 'Does time really stop in this city?'], ['Bize hep yavaşsınız derler! Yavaş değiliz, dikkatliyiz. Sen o iki saatin arasında dur bakalım: bütün sokak nefesini tutar, bir tek soğanım kokmaya devam eder.', 'They always say we’re slow! We aren’t slow, we’re careful. Go and stand between those two clocks: the whole street holds its breath, and only my onions go on smelling.']],
      [['Örgüyü ilk kim gösterdi size?', 'Who first showed you how to braid?'], ['Annemden. Elleri hiç acele etmezdi, ama sepeti herkesten önce dolardı. Ben hâlâ onun hızına yetişemedim, o da hiç koşmadı.', 'My mother. Her hands never hurried, yet her basket was always full before anyone else’s. I still can’t keep up with her, and she never once ran.']],
    ],
    [['Rösli’nin örgüsü', 'Rösli’s braid'], ['Acele eden iki kez örer. Önce bak, sonra bağla.', 'Hurry and you braid it twice. Look first, then tie.']],
  ),
  'Taş Ustası Reto': talk(
    ['Merhaba {rol}, tozumu affet. Ben Reto; Münster’in taşlarını onarırım. Bir ucunu bitirince öbür ucu yaşlanmış olur.', 'Hello, {rol}, forgive the dust. I’m Reto and I mend the stones of the Minster. By the time I finish one end, the other has grown old.'],
    [
      [['Bu kule neden bu kadar geç bitmiş?', 'Why did the tower take so long to finish?'], ['1421’de başlamışlar, sivri tepesi 1893’te konmuş. Arada dedeler, torunlar geçmiş. İlk taşı koyan bitişini göremeyeceğini biliyordu, yine de düz koymuş.', 'They began in 1421 and set the spire in 1893. Grandfathers and grandchildren came and went in between. Whoever laid the first stone knew he would never see the last, and he still laid it straight.']],
      [['Hiç çekici aşağı düşürdünüz mü?', 'Have you ever dropped your hammer?'], ['Bir kere! Neyse ki tam o anda kıpırdamadan duruyordum: çekiç havada kaldı, uzanıp aldım. İnanmıyorsan sen de sütunların arasında dene.', 'Once! Luckily I was standing perfectly still: the hammer stopped in mid-air and I reached out and took it. If you don’t believe me, try it between the posts.']],
      [['Kimsenin görmediği yeri de özenle mi yontarsınız?', 'Do you carve with care even where no one looks?'], ['En çok orayı. Tepedeki yaprakları yalnız kuşlar görür, bir de sonraki usta. İkisini de kandıramazsın.', 'There most of all. Only the birds see the leaves up top, and the next mason. You can’t fool either of them.']],
    ],
    [['Reto’nun taşı', 'Reto’s stone'], ['Bitiremeyeceğin işe de düzgün başla; biri devam eder.', 'Begin well even what you cannot finish; someone will go on with it.']],
  ),
}
