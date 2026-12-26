import type { Prelude } from './types'

/**
 * Dublin Kalesi'nin altındaki Kara Gölet (Dubh Linn): kıyıdaki vana suyu kaldırır, sal da yolcusunu. Tavan dikenli, tek açıklık baca:
 * vanaya bas, göletin dibine atla ve sal yükselmeden bacanın altına koş; geç kalan geri dönüp suyu indirir, yeniden dener.
 * Bacanın tepesinde hafıza taşları. Nazar boncuğu ilk bacanın dibindeki kuru kuyunun yan ağzında: üstünden atlayıp geçen görmez.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Kara Gölet: Tavan dikenli, tek açıklık baca. Vanaya bas, sala atla ve su yükselmeden bacanın altına koş; geciktiysen vana suyu yeniden indirir.'],
  hintsEn: ['The Black Pool: The ceiling is spiked, the shaft its only gap. Touch the valve, hop on the raft and run under the shaft; if late, the valve lowers the water again.'],
  npcs: [{ name: 'Kale Rehberi Róisín', look: 'kg2brG', text: 'Şehrin adı buradan gelir: Dubh Linn, yani kara gölet. Poddle Çayı hâlâ kalenin altından sessizce akar. Bacanın dibinde kuru bir kuyu var. Üstünden atlayıp geçen görmez; içine inip geriye bakan ise karanlık ağızda mavi bir bakışla karşılaşır.' }],
  npcsEn: [{ name: 'Róisín the Castle Guide', text: 'The city takes its name from this place: Dubh Linn, the black pool. The River Poddle still slips quietly beneath the castle. At the foot of the shaft there is a dry well. Those who jump over it never see it; whoever steps in and looks back meets a blue gaze in the dark opening.' }],
  chunks: [
    [
      '#######         ######                                   ',
      '#######         ######                                   ',
      '#######         ######                                   ',
      '#######         ######                                   ',
      '#######         ######                                   ',
      '#######         ######        F                          ',
      '#######         ######   #########ÊÊêêÊÊÊêêÊÊ############',
      '#######         ######   #########           ############',
      '#######         ######   #########           ############',
      '#######         ######   #########           ############',
      '#######         ######   #########           ############',
      '#######         ######   #########           ############',
      '#######    ý    vvvvvv   vvvv#####           ############',
      '#######   ###ùùùùùùùùùùùùùùùù#####           ############',
      '#######   ###ùùùùùùùùùùùùùùùù#####           ############',
      '#######   ###ùùùùùùùùùùùùùùùù#####           ############',
      '#######   ###ùùùùùùùùùùùùùùùù#####           ############',
      '          ###ùùùùùùùùùùùùùùùù#####           ############',
      '          ###ùùùùùùùùùùùùùùùù#####           ############',
      'n ?       ###ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ#####           ############',
      '###       ########################           ############',
      '!%%   ##  ########################           ############',
      '%%%   ##  ########################^^^^^^^^^^^############',
      '#########################################################',
    ],
  ],
}
