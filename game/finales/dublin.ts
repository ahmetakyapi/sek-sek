import type { Prelude } from './types'

/**
 * Dublin Kalesi'nin altındaki Kara Gölet (Dubh Linn): kıyıdaki vana suyu kaldırır, sal da yolcusunu. Tavan dikenli, tek açıklık baca:
 * vanaya bas, göletin dibine atla ve sal yükselmeden bacanın altına koş; geç kalan geri dönüp suyu indirir, yeniden dener.
 * Bacanın tepesinde hafıza taşları. Nazar boncuğu ilk bacanın dibindeki kuru kuyunun yan ağzında: üstünden atlayıp geçen görmez.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Kara Gölet: Vana suyu kaldırır, sal da seni. Ama tavan dikenli, tek açıklık baca. Önce nerede duracağını seç, sonra vanaya bas, sala atla ve su yükselmeden bacanın altına koş. Geç kaldıysan vana suyu yeniden indirir.'],
  hintsEn: ['The Black Pool: The valve lifts the water and the raft lifts you. But the ceiling is full of spikes, with one gap: the shaft. Choose where to stand first, then touch the valve, hop on the raft and run under the shaft before the water rises. If you were too late, the valve lowers the water again.'],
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
