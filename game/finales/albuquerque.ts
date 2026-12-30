import type { Prelude } from './types'

/**
 * Albuquerque meydan yolu: Kutu Uçuşu. Tek ters renkli balonla (`Ő`) alçakta sağa git, sahanlığın ucunu geçince yüksel; yüksek rüzgâr seni kalktığın yerin
 * üstüne geri getirir. Oradaki öbür balon (`ő`) yüksekte sağa, duvarın üstünden aşırır. Nazar boncuğu sahanlığın gerideki ucunda.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Kutu Uçuşu: Alçaktan sağa git, tavan bitince yüksel; rüzgâr seni kalktığın yerin üstüne getirir. Oradaki balonla yüksekten aş.'],
  hintsEn: ['The Box Flight: Drift right down low, then rise where the roof ends; the wind brings you back above your start. Cross high with the balloon there.'],
  npcs: [{ name: 'Kalkış Hakemi Tomasita', look: 'kg3bcP', text: 'Şenlik sabahı çizgili gömlek giyeriz, bu yüzden bize “zebra” derler: balonlara kalk işaretini biz veririz. İyi pilot uzağa gideni değil, döneni sayar. Yukarı sahanlığa inince hemen öbür balona koşma; bir de geride bıraktığın köşeye bak.' }],
  npcsEn: [{ name: 'Tomasita the Launch Director', text: 'On festival mornings we wear striped shirts, so they call us “zebras”: no balloon leaves the field until we wave it off. A good pilot is not the one who goes far but the one who comes back. When you land on the upper ledge, don’t rush to the next balloon. Look into the corner you left behind you.' }],
  chunks: [
    [
      '#                                   ##          ',
      '#                                   ##          ',
      '#                                   ##          ',
      '#                                   ##          ',
      '#                                   ##          ',
      '#                                   ##          ',
      '#                            ####   ##          ',
      '#                            vv##   ##          ',
      '#                              ##   ##          ',
      '#                  ő           ##   ##          ',
      '#                              ##   ##          ',
      '# !                            ##   ##          ',
      '####################           ##   ##          ',
      '####################           ##   ##          ',
      '                               ##   ##          ',
      '                               ##   ##          ',
      '                               ##   ##          ',
      '         Ő    ^^               ##               ',
      '              ##               <#               ',
      '  ?  n        ##               ##               ',
      '##########    ##               #################',
      '##########^^^^##^^^^^^^^^^^^^^^#################',
      '################################################',
      '################################################',
    ],
  ],
}
