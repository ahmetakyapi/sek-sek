import { talk, type Talk } from './types'

/** Toronto: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_TORONTO: Record<string, Talk> = {
  'Tartçı Maggie': talk(
    ['Selam canım! Ben Maggie. Kensington’da otuz yıldır tart pişiririm; kepengim boyalıdır, kokusu sokağın başından duyulur.', 'Hello, dear! I’m Maggie. I’ve baked tarts in Kensington for thirty years; my shutter is painted and you can smell the place from the top of the street.'],
    [
      [['Tereyağlı tartın sırrı ne?', 'What’s the secret of a butter tart?'], ['Dolgunun ortası akacak, kenarı tutacak. Bir dakika erken çıkarırsan çorba, bir dakika geç çıkarırsan şeker olur.', 'The middle should run and the edge should hold. Take it out a minute early and it’s soup, a minute late and it’s candy.']],
      [['Rakunlar tartlara dadanmıyor mu?', 'Don’t the raccoons go after the tarts?'], ['Dadanmaz olur mu! Belediye kilitli çöp kutusu yaptı, rakunlar çok geçmeden açmanın yolunu buldu. Ben artık onlara da bir tane ayırıyorum.', 'Of course they do! The city built locking bins and before long the raccoons had worked them out. These days I just set one aside for them.']],
      [['Bu mahalle nasıl böyle renkli kaldı?', 'How has this neighbourhood stayed so colourful?'], ['Her gelen kendi rengini getirdi, kimse öbürünün üstünü boyamadı. Dükkânlar değişti, selamlaşma kaldı.', 'Everyone who came brought a colour, and nobody painted over anybody else’s. The shops changed; the hellos stayed.']],
    ],
    [['Maggie’nin öğüdü', 'Maggie’s advice'], ['Kepenk açıldı diye koşma, fırın açıldı diye de. Biraz bekleyen hem elini hem tartını kurtarır.', 'Don’t rush because a shutter opened, or an oven either. A little patience saves both your fingers and your tart.']],
  ),
  'Vatman Desmond': talk(
    ['Buyur {rol}, ön tarafta yer var. Ben Desmond, 501’i sürerim; gece yarısı da sabahın köründe de.', 'Step up, {rol}, there’s room at the front. I’m Desmond and I drive the 501, at midnight and at the crack of dawn.'],
    [
      [['Aktarma kâğıdı ne işe yarar?', 'What is a transfer slip for?'], ['Eskiden bir hattan öbürüne onunla geçilirdi: ince, renkli bir kâğıt. Ben ilk işgünümün kâğıdını hâlâ şapkamda taşırım.', 'It used to take you from one line to the next: a thin, coloured bit of paper. I still keep the one from my first day in my cap.']],
      [['Yol çalışması ne zaman biter?', 'When will the roadworks end?'], ['Sorunu dedeme de sormuşlar! Bittiği gün kazmayı köşeyi dönüp yeniden vururlar. Sen makinenin nefes aldığı ana bak, oradan geç.', 'They asked my grandfather that one! The day they finish, they turn the corner and start again. Watch for the moment the machine takes a breath and go then.']],
      [['Bunca yıl aynı hatta sıkılmadın mı?', 'Haven’t you tired of the same line after all these years?'], ['Hat aynı, yolcu hiç aynı olmadı. Bir uçtan binen yabancı, öbür uçta bana iyi akşamlar der; daha ne isterim.', 'The line is the same but the passengers never are. A stranger gets on at one end and wishes me good evening at the other; what more could I want?']],
    ],
    [['Desmond’un sözü', 'Desmond’s saying'], ['Yanlış tramvay diye bir şey yoktur, fazladan görülmüş mahalle vardır. Yeter ki aktarmayı bil.', 'There is no such thing as the wrong streetcar, only an extra neighbourhood seen. Just know where to change.']],
  ),
}
