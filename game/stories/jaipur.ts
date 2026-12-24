import { talk, type Talk } from './types'

/** Jaipur: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_JAIPUR: Record<string, Talk> = {
  'Mavi Çömlekçi Gopal Usta': talk(
    ['Namaste! Ben Gopal. Johari Pazarı’nın kemerleri altında mavi çömlek yaparım; tabak, vazo, küçük boncuklu kâse, hepsi kobalt mavisi.', 'Namaste! I’m Gopal. I make blue pottery under the arches of Johari Bazaar; plates, vases, little beaded bowls, all of them cobalt blue.'],
    [
      [['Çömlek kilsiz nasıl yapılır?', 'How do you make a pot without clay?'], ['Kuvars tozunu cam tozuyla karıştırır, biraz zamk ve un katarım; hamur kil gibi dönmez, kalıba bastırırım. Bu yüzden her çömlek elde biçimlenir, ikisi birbirine benzemez.', 'I mix quartz powder with ground glass and add a little gum and flour; the paste won’t spin like clay, so I press it into a mould. That’s why every pot is shaped by hand and no two look alike.']],
      [['Şenlikte tezgâhınıza uçurtma düşer mi?', 'Do kites land on your stall during the festival?'], ['Düşmez mi! Geçen ocakta biri en mavi vazomun içine kondu; sahibi uçurtmasını almaya geldi, vazoyu da satın aldı. O gün bugündür vazolar en önde durur!', 'Of course they do! Last January one landed right in my bluest vase; its owner came to fetch the kite and bought the vase as well. My vases have stood at the front ever since!']],
      [['Bu maviyi kimden devraldınız?', 'Who handed this blue down to you?'], ['Dedemin ustası Pers çinilerini görmüş, maviyi akılda tutup buraya getirmiş. Ben onun boya tasını hâlâ kullanırım; her fırça darbesinde biraz da onun eli var.', 'My grandfather’s master had seen Persian tiles and carried their blue here in his memory. I still use his paint bowl; a little of his hand is in every stroke.']],
    ],
    [['Gopal Usta’nın sözü', 'Master Gopal’s saying'], ['Mavi çömlek düşük ateşte pişer; insan da öyle, acele ateşte çatlar.', 'Blue pottery is fired on a low flame; people are the same, a hasty fire cracks them.']],
  ),
  'Kamla Teyze': talk(
    ['Ben Kamla. Hawa Mahal’in karşısında lak bilezik satarım; ateşte eritip içine ayna kırıkları, taşlar dizerim.', 'I’m Kamla. I sell lac bangles opposite Hawa Mahal; I melt the lac over a flame and set mirror chips and stones into it.'],
    [
      [['Hawa Mahal’in arkasında ne var?', 'What’s behind Hawa Mahal?'], ['Çoğu kişi şaşırır: o koca cephenin üst katları yalnız bir oda derinliğindedir, ardında saray avlusu başlar. Pencereler dışarıyı izlemek için yapılmış, içeride oturmak için değil.', 'Most people are surprised: the upper floors of that great façade are only one room deep, and the palace courtyard starts right behind it. The windows were made for watching the street, not for living in.']],
      [['Bu kadar bileziği bir kolda kim taşır?', 'Who wears this many bangles on one arm?'], ['Gelinler! Düğünde iki kola otuz bilezik takarlar; yürürken çarşı çan sesiyle dolar. Kayınvalide gelini görmeden duyar.', 'Brides! At a wedding they wear thirty on two arms; when they walk the whole bazaar rings like bells. The mother-in-law hears the bride before she sees her.']],
      [['Saray kadınlarının şenlikleri kafesten izlemesi size ne anlatıyor?', 'What does it tell you that the palace ladies watched the festivals through a lattice?'], ['Dünyayı görmek istemişler ama görünmeden. Ben şimdi sokakta, bileziklerimin arasında oturup bütün şenliği en önden izliyorum; onların yerine de bakıyorum.', 'They wanted to see the world without being seen. Now I sit out in the street among my bangles and watch the whole festival from the front row; I look for them too.']],
    ],
    [['Kamla Teyze’nin öğüdü', 'Auntie Kamla’s advice'], ['Lak sıcakken biçim alır; bir şeyi değiştireceksen yüreğin sıcakken değiştir.', 'Lac takes shape while it’s warm; if you mean to change something, change it while your heart is warm.']],
  ),
}
