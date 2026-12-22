import { talk, type Talk } from './types'

/** Seul: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SEUL: Record<string, Talk> = {
  'Hotteokçu Dongsu Usta': talk(
    ['Annyeonghaseyo! Ben Dongsu. Gwanghwamun’un karşısındaki köşede yirmi kıştır hotteok tavası başındayım; tezgâhın önündeki kuyruk kar yağınca uzar.', 'Annyeonghaseyo! I’m Dongsu. I’ve stood at my hotteok griddle on the corner across from Gwanghwamun for twenty winters; the queue in front of my stall grows longer when it snows.'],
    [
      [['Hamuru tavada neden öyle bastırıyorsunuz?', 'Why do you press the dough down like that on the griddle?'], ['İçindeki şeker eriyip her yere yayılsın diye. Bastırmazsan ortası ham kalır, kenarı yanar; tahta damgayla bir kez, sıkıca, tereddüt etmeden.', 'So the sugar inside melts and spreads everywhere. If you don’t press it, the middle stays raw and the edges burn; once with the wooden stamp, firmly, without hesitating.']],
      [['İlk ısırıkta dilini yakan çok olur mu?', 'Do many people burn their tongues on the first bite?'], ['Her gün! Kâğıt bardağa koyup uyarırım, “önce üfle” derim; yine de herkes hemen ısırır. Ben de çırakken öyle yapardım.', 'Every day! I put it in a paper cup and warn them, “blow on it first”; still, everyone bites right away. I did the same when I was an apprentice.']],
      [['Hotteok yapmayı pazarda kimden kaptınız?', 'Who did you pick up hotteok-making from at the market?'], ['Tavasının başında hiç oturmayan yaşlı bir komşudan. Şeker oranını hiç söylemedi; kokusundan anlamamı bekledi, ben de üç kış izleyerek öğrendim.', 'An old neighbour at the market who never once sat down at her griddle. She never told me the sugar ratio; she waited for me to learn it by the smell, so I learned by watching for three winters.']],
    ],
    [['Dongsu’nun sözü', 'Dongsu’s saying'], ['Soğuk gün tatlıyı tatlandırır; sıcağı sabırla ye.', 'A cold day makes the sweet sweeter; eat the warm thing with patience.']],
  ),
  'Bongsun Teyze': talk(
    ['Ben Bongsun. Bukchon’daki bu hanokta gelin geldim, burada torun büyüttüm; avlumun kiremitlerini her bahar kendim sayarım.', 'I’m Bongsun. I came to this hanok in Bukchon as a bride and raised grandchildren here; every spring I count the tiles over my courtyard myself.'],
    [
      [['Hanokun yeri neden taşla ısınıyor?', 'Why is the floor of a hanok warmed by stone?'], ['Buna ondol deriz: eskiden mutfaktaki ocağın dumanı taş döşemenin altından geçerdi, ev baştan başa ısınırdı. O yüzden biz yere otururuz, yerde uyuruz; en sıcak köşe misafirindir.', 'We call it ondol: in the old days the smoke from the kitchen fire passed under the stone floor and warmed the whole house. That’s why we sit on the floor and sleep on the floor; the warmest corner goes to the guest.']],
      [['Bu kadar turist kapınızın önünden geçerken nasıl uyuyorsunuz?', 'How do you sleep with so many tourists walking past your door?'], ['Kapıya “sessiz olun, burada insanlar yaşıyor” yazdım. Okuyup fısıldaşıyorlar; fısıltı da bir ninni sayılır, iyi uyuyorum.', 'I put up a sign on my door: “please be quiet, people live here”. They read it and start whispering; whispers count as a lullaby, so I sleep well.']],
      [['Avludaki toprak küplerde ne saklıyorsunuz?', 'What do you keep in the clay jars in the courtyard?'], ['Kimchi, soya ezmesi, biber ezmesi. Küpler güneşte nefes alır; kışın kimchi yapımına bütün komşular gelir, yüz lahanayı bir günde bitiririz.', 'Kimchi, soybean paste, chilli paste. The jars breathe in the sun; in winter all the neighbours come for kimchi-making day and we finish a hundred cabbages in a single day.']],
    ],
    [['Bongsun Teyze’nin öğüdü', 'Auntie Bongsun’s advice'], ['Kiremit tek başına yağmuru tutmaz; damı yan yana duranlar korur.', 'A single tile can’t keep out the rain; it’s the ones lying side by side that protect the roof.']],
  ),
}
