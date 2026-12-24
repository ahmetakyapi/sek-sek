import { talk, type Talk } from './types'

/** Cusco: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_CUSCO: Record<string, Talk> = {
  'Chullocu Teófilo Usta': talk(
    ['¿Allillanchu? Ben Teófilo. San Pedro Pazarı’nda tezgâhım var; alpaka yününden chullo örerim, kulaklı, ponponlu, rengârenk.', '¿Allillanchu? I’m Teófilo. I have a stall in San Pedro Market; I knit chullos from alpaca wool, with earflaps, pompoms and every colour there is.'],
    [
      [['Desenler bir şey anlatıyor mu?', 'Do the patterns tell you something?'], ['Hepsi! Bizim köyde baklava deseni dağ, zikzak nehir, küçük kareler tarla demektir. Bir chulloya bakan, örenin hangi köyden olduğunu bilir.', 'All of them! In our village a diamond means a mountain, a zigzag a river, little squares the fields. Anyone who looks at a chullo knows which village its knitter is from.']],
      [['Lama da chullo takıyor mu?', 'Does the llama wear a chullo too?'], ['Takmaz, kulakları sığmaz! Ama bayramda kulağına renkli püskül bağlarız, o da çok yakışıklı olur.', 'It doesn’t, its ears won’t fit! But at festivals we tie coloured tassels to its ears, and it looks very handsome.']],
      [['Örmeyi kimden öğrendiniz?', 'Who taught you to knit?'], ['Dedemden. Bizim gibi bazı dağ köylerinde chulloyu erkekler örer; çocukken şişleri elime ilk o verdi, ben de torunuma verdim.', 'My grandfather. In some mountain villages like ours, the men knit the chullos; he put the needles in my hands when I was a boy, and I passed them on to my grandson.']],
    ],
    [['Teófilo’nun sözü', 'Teófilo’s saying'], ['Her ilmek bir nefes: acele eden yünü düğümler.', 'Every stitch is a breath: whoever rushes knots the wool.']],
  ),
  'Saturnina Teyze': talk(
    ['Ben Saturnina. Hatunrumiyoc Sokağı’nda oturur, kapımın önünde mor mısırdan chicha morada satarım; tarçınlı, karanfilli, buz gibi.', 'I’m Saturnina. I live on Hatunrumiyoc street and sell chicha morada made from purple corn in front of my door; with cinnamon and cloves, ice cold.'],
    [
      [['Taşlar nasıl bu kadar iyi oturmuş?', 'How do the stones fit so well?'], ['İnka ustaları her taşı komşusuna göre yonttu, harç koymadı. Aralarına bıçak bile girmez; depremlerde bile yerinden oynamadılar.', 'The Inca masons cut every stone to fit its neighbour and used no mortar. Not even a knife blade fits between them; they didn’t budge even in earthquakes.']],
      [['Mısır gerçekten mor mu?', 'Is the corn really purple?'], ['Mor tabii! İçen çocuğun dili de mor olur; annesi bakınca “yine Saturnina’ya mı gittin?” der.', 'Purple, of course! The tongue of every child who drinks it turns purple too; their mother takes one look and says, “Been to Saturnina’s again?”']],
      [['Cusco’da yaşamak nasıl bir şey?', 'What is it like to live in Cusco?'], ['Şehir 3.400 metrede, merdiven çok; ilk gün soluğun kesilir. Ama sabah güneşi dağların üstünden doğunca her yorgunluğa değer.', 'The city sits at 3,400 metres and the stairs are many; on your first day you run out of breath. But when the morning sun rises over the mountains, it is worth every bit of it.']],
    ],
    [['Saturnina Teyze’nin öğüdü', 'Auntie Saturnina’s advice'], ['Taş taşa yaslanır, insan insana: harç sevgidir.', 'Stone leans on stone, and people on people: the mortar is love.']],
  ),
}
