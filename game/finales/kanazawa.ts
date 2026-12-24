import type { Prelude } from './types'

/**
 * 21. Yüzyıl Müzesi'nin cam havuzu: tek yankı hem ayağının altındaki camı hem sondaki kapıyı açar. Kısa basan kapıya yetişemez, uzun basan
 * camla birlikte havuza iner; doğru süre bulunur, cam bitince ezberlenen taşta beklenir. Plakadan önce müzenin duvarları arasında baca.
 * Nazar boncuğu havuzun dibinde: camla düşen görür; bacanın dibindeki karanlık ağızdan geriye bakan da bulur (çıkış da oradan).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['21. Yüzyıl Müzesi: Tek yankı hem yürüdüğün camı hem kapıyı açar. Kısa basarsan kapı hemen kapanır, uzun basarsan cam ayağının altından gider. Camın ardındaki sağlam taşı önceden ezberle, sesini orada bekle.'],
  hintsEn: ['The 21st Century Museum: One echo opens both the glass you walk on and the gate. Press too briefly and the gate shuts at once; press too long and the glass goes from under your feet. Learn the sound stone beyond the glass first and wait for your echo there.'],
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
