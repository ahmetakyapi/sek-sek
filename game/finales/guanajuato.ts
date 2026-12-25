import type { Prelude } from './types'

/**
 * Guanajuato meydan yolu: Teatro Juárez'in sahnesi. Üç kapak yan yana: mor, yeşil, turuncu; çıkış yeşil perde.
 * Aynı sahneye iki kez çıkılır: önce turuncu olup düşersin (mavi aşağıda), sonra mavi gelip kırmızının üstünden atlar, sarıyla yeşil olursun.
 * Nazar boncuğu bacanın sol üstünde, kırmızı perdeli locada: ancak yalnız kırmızıyken girilir.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Teatro Juárez: Çıkış yeşil perde, ama mavi boya sahnenin altında. Önce düşeceğin kapağın rengini ol, sonra düşmeyeceğin rengi.'],
  hintsEn: ['Teatro Juárez: The way out is the green curtain, but the blue paint is under the stage. First become the colour of the trapdoor you want to fall through, then a colour that will not let you down too soon.'],
  npcs: [{ name: 'Estudiantina Çalgıcısı Tino', look: 'eg3msG', text: 'Geceleri şarkı söyleyerek sokak sokak dolaşırız, kapımızın önü hep sahnedir. Bu tiyatroda oyuncular iki kez çıkar: ilkinde düşmek için, ikincisinde alkış için. Kırmızı perdeli küçük bir loca var; başka renk sürünmeden arkasına bakanı bekler.' }],
  npcsEn: [{ name: 'Tino the Estudiantina Player', text: 'At night we walk from street to street singing, so our doorstep is always a stage. In this theatre the players come on twice: the first time to fall, the second for the applause. There is a small box with a red curtain; it waits for those who look behind them before any other colour touches them.' }],
  chunks: [
    [
      '        ##                       ĝĝ           ',
      '        ##                       ĝĝ           ',
      '        ##                       ĝĝ           ',
      '        ##                       ĝĝ           ',
      '        ##                       ĝĝ           ',
      '        ##                       ĝĝ           ',
      '        ##                       ĝĝ           ',
      '  ########                       ĝĝ           ',
      '  #     ##                       ĝĝ           ',
      '  #     ##               ę       ĝĝ           ',
      '  #     ĄĄ                       ĝĝ           ',
      '  # !   ĄĄ         ą             ĝĝ           ',
      '  ########   ######ůůů##ĝĝĝ##ŏŏŏ###           ',
      '        ##   ##                  ##           ',
      '        ##   ##                  ##           ',
      '        ##   ##                  ##           ',
      '        ##   ##                  ##           ',
      '        ##   ##                  ##           ',
      '             ĮĮ                  ##           ',
      ' ? n ų       ĮĮ      į  F  ų     ##           ',
      '##############################################',
      '##############################################',
      '##############################################',
      '##############################################',
    ],
  ],
}
