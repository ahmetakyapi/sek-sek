import type { Prelude } from './types'

/**
 * 21. Yüzyıl Müzesi'nin cam havuzu: tek yankı hem ayağının altındaki camı hem sondaki kapıyı açar. Kısa basan kapıya yetişemez, uzun basan
 * camla birlikte havuza iner; doğru süre bulunur, cam bitince ezberlenen taşta beklenir. Plakadan önce müzenin duvarları arasında baca.
 * Nazar boncuğu havuzun dibinde: camla düşen görür; bacanın dibindeki karanlık ağızdan geriye bakan da bulur (çıkış da oradan).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['21. Yüzyıl Müzesi: Tek yankı hem camı hem kapıyı açar: camın ardındaki sağlam taşı ezberle, plakaya kararınca bas, yankını o taşta bekle.'],
  hintsEn: ['The 21st Century Museum: One echo opens both the glass and the gate: learn the sound stone beyond the glass, press neither too briefly nor too long, and wait there.'],
  npcs: [{ name: 'Müze Görevlisi Sayaka', look: 'kg2CsPg', text: 'Bu müze yusyuvarlaktır, önü de arkası da yok. Havuzuna yukarıdan bakan, dipte kuru kuru gezen insanlar görür. Camdan düşmek ayıp değil. Dipteki kapı yukarı değil, duvarların ayağına açılır; oradan bakan mavi bir bakışla karşılaşır.' }],
  npcsEn: [{ name: 'Sayaka of the Museum', text: 'This museum is perfectly round, with no front and no back. Look down into its pool and you see people strolling along the bottom, quite dry. There is no shame in falling through the glass. The door at the bottom leads not up but to the foot of the walls, and whoever looks in from there meets a blue gaze.' }],
  chunks: [
    [
      '      ###                      #                   ',
      '      ###                      #                   ',
      '      ###                      #                   ',
      '      ###                      Á                   ',
      '      ###                      Á                   ',
      '      ###                      Á                   ',
      '      ###                      Á                   ',
      '      ###                      Á                   ',
      '      ###                      Á                   ',
      '      ###        á             Á                   ',
      '      ###   ######ÁÁÁÁÁÁÊÊêêÊÊÊ######              ',
      '      ###   ######             ######              ',
      '      ###   ######             ######              ',
      '      ###   ######     ^^^^^^^^######              ',
      '      ###   ######     ##############              ',
      '      ###   ######     ##############              ',
      '            ######     ##############              ',
      '            ######     ##############              ',
      '            %          ##############              ',
      ' ? n        %         !##############  F    ^^     ',
      '###################################################',
      '###################################################',
      '###################################################',
      '###################################################',
    ],
  ],
}
