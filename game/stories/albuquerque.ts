import { talk, type Talk } from './types'

/** Albuquerque: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_ALBUQUERQUE: Record<string, Talk> = {
  'Balon Pilotu Ramona': talk(
    ['Hoş geldin {rol}! Ben Ramona. Yirmi yıldır uçarım, hâlâ her sabah ilk kez kalkıyormuş gibi heyecanlanırım.', 'Welcome, {rol}! I’m Ramona. Twenty years of flying, and every morning still feels like my first take-off.'],
    [
      [['Dümeni olmayan bir şeyi nasıl sürüyorsunuz?', 'How do you steer something with no wheel?'], ['Sürmem, seçerim. Aşağıda bir rüzgâr var, yukarıda bir başkası. Asansöre biner gibi doğru katta inerim.', 'I don’t steer, I choose. There is one wind down here and another up there. It is like a lift: you get off at the right floor.']],
      [['Hiç yanlış bahçeye indiniz mi?', 'Ever landed in the wrong garden?'], ['Bir düğüne indim! Kovmadılar, pasta verdiler. O çiftin çocuğu şimdi yer ekibimde ip tutuyor.', 'In the middle of a wedding once! They didn’t chase me off, they gave me cake. That couple’s son holds ropes in my ground crew now.']],
      [['Size uçmayı kim öğretti?', 'Who taught you to fly?'], ['Annem. İlk dersi uçmak değil, beklemekti: rüzgâr uygun değilse sepeti toplar, kahvaltıya gideriz.', 'My mother. Her first lesson was not flying but waiting: if the wind is wrong, we pack the basket and go for breakfast.']],
    ],
    [['Ramona’nın iki rüzgârı', 'Ramona’s two winds'], ['Önün kapandıysa itme. Bir kat çık, bir daha bak.', 'If the way ahead is shut, don’t push. Go up a floor and look again.']],
  ),
  'Ristra Ustası Eufemia': talk(
    ['Gel {rol}, gölgeye geç. Ben Eufemia; bu portalın altında elli yıldır biber dizerim.', 'Come into the shade, {rol}. I’m Eufemia, and I have been stringing chiles under this portal for fifty years.'],
    [
      [['Bir ristrada kaç biber olur?', 'How many chiles go into a ristra?'], ['Uzunluğuna bağlı. Eskiden boyum kadar yapardık: bir kış yetsin diye. Ben de kısa boyluyum, kışlar da uzun!', 'It depends how long you make it. We used to make them as tall as me, to last a winter. I am short, and the winters are not!']],
      [['En acısını kime verirsiniz?', 'Who gets the hottest one?'], ['“Bana bir şey olmaz” diyene. Beş dakika sonra adımı bile unutur, ama süt nerede hemen öğrenir.', 'Whoever says “I can take it”. Five minutes later they have forgotten their own name, but they know exactly where the milk is.']],
      [['Dizmeyi kimden öğrendiniz?', 'Who taught you to string them?'], ['Büyükannemden. Konuşmadan öğretti: ipi elime verdi, yanıma oturdu, akşam oldu. En güzel sohbetimizdi.', 'My grandmother. She taught me without a word: she handed me the string, sat down beside me, and then it was evening. It was the best talk we ever had.']],
    ],
    [['Eufemia’nın ipi', 'Eufemia’s string'], ['Acele dizilen biber küflenir. Aralarında hava kalsın, insanların arasında da.', 'Chiles strung in a hurry go mouldy. Leave some air between them, and between people too.']],
  ),
}
