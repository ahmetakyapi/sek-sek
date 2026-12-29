import { talk, type Talk } from './types'

/** Pekin: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_PEKIN: Record<string, Talk> = {
  'Tanghulucu Baoshan Usta': talk(
    ['Ni hao! Ben Baoshan. Nanluoguxiang’ın girişinde, Davul Kulesi’nin gölgesinde yirmi beş kıştır şeker kaynatırım; saman demetimdeki şişler kar altında yakut gibi parlar.', 'Ni hao! I’m Baoshan. At the entrance to Nanluoguxiang, in the shadow of the Drum Tower, I’ve boiled sugar for twenty-five winters; the skewers in my straw bundle shine like rubies under the snow.'],
    [
      [['Şeker neden camlaşıyor da yapışmıyor?', 'Why does the sugar turn to glass instead of staying sticky?'], ['Sırrı ısıda. Şurup tam kıvamına gelince bir damlasını soğuk suya atarım; çıt diye kırılırsa hazırdır. Bir an erken batırırsan yapışır, bir an geç kalırsan acılaşır.', 'The secret is the heat. When the syrup is just right I drop a bead of it into cold water; if it snaps, it’s ready. Dip a moment too early and it sticks, a moment too late and it turns bitter.']],
      [['Alıç ekşi değil mi, neden bu kadar seviliyor?', 'Isn’t hawthorn sour? Why do people love it so much?'], ['Ekşi tabii! İlk ısırıkta şeker güler, alıç kaşını çatar. Beijing’dekiler bu kavgayı sever; çocuklar da yüzünü buruşturmak için bir tane daha ister.', 'Of course it’s sour! At the first bite the sugar smiles and the hawthorn frowns. Beijingers love that quarrel, and children ask for another just to pull a face again.']],
      [['Saman demetini omzunuzda nasıl taşıyorsunuz?', 'How do you carry the straw bundle on your shoulder?'], ['Eskiden satıcılar demeti omuzlarına alıp hutong hutong dolaşır, “Bingtang hulu!” diye seslenirdi. Ben artık tezgâhta dururum ama bayram sabahı demeti omuzlayıp eski usul bir tur atarım.', 'In the old days sellers carried the bundle on their shoulders from hutong to hutong, calling out “Bingtang hulu!” These days I stay at my stall, but on festival mornings I shoulder the bundle and do one round the old way.']],
    ],
    [['Baoshan Usta’nın sözü', 'Master Baoshan’s saying'], ['Ekşiyi şekerle sarmak da bir hünerdir; zor günü de öyle sar.', 'Wrapping the sour in sugar is a craft; wrap a hard day the same way.']],
  ),
  'Kedici Lanfang Teyze': talk(
    ['Ben Lanfang. Yasak Şehir’in avlularını otuz yıldır süpürürüm; kızıl duvarların dibinde güneşlenen saray kedilerinin hepsini adıyla bilirim.', 'I’m Lanfang. I’ve swept the courtyards of the Forbidden City for thirty years; I know every palace cat that suns itself at the foot of the red walls by name.'],
    [
      [['Sarayın damlarındaki küçük hayvan heykelleri ne işe yarar?', 'What are the little animal statues on the palace roofs for?'], ['Saçağın ucunda sıra sıra dizilirler: ejder, aslan, deniz atı… Kötülüğü ve yangını uzak tutsunlar diye. Büyük salonun damında en çok heykel vardır; sayılarına bakan salonun ne kadar önemli olduğunu anlar.', 'They stand in a row at the tip of the eaves: a dragon, a lion, a sea horse… to keep evil and fire away. The great hall has the most of them on its roof; count them and you know how important a hall is.']],
      [['Kediler sarayı kendi evleri mi sanıyor?', 'Do the cats think the palace is their home?'], ['Sanmıyorlar, biliyorlar! İmparator gitti, kediler kaldı. Sabah ilk ben gelirim sanırım, kapıyı açınca bakarım üçü çoktan tahtın basamağında oturuyor.', 'They don’t think it, they know it! The emperors left and the cats stayed. I think I’m the first one in each morning, then I open the gate and three of them are already sitting on the steps of the throne.']],
      [['Bu kadar büyük avluları her gün nasıl temiz tutuyorsunuz?', 'How do you keep such huge courtyards clean every day?'], ['Acele etmeden, sıra sıra. Taşların arasındaki otu bile elle yolarız. Burada her şey düzenle yürür; ben de süpürgemi taşların hizasına göre çekerim.', 'Without hurrying, row by row. We even pull the grass between the stones by hand. Everything here runs in order, so I pull my broom along the lines of the paving stones.']],
    ],
    [['Lanfang Teyze’nin öğüdü', 'Auntie Lanfang’s advice'], ['Büyük kapıdan girmek kolaydır; avluyu temiz tutan sabırdır.', 'Walking through a great gate is easy; it is patience that keeps the courtyard clean.']],
  ),
}
