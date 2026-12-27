/** yolcunun iskelet ölçüleri: çizim (heroDraw.ts) ile dansın (dances.ts) ortak kullandıkları. Çizim birimi: boy 100 */

/** leğen kemiğinin yarı eni: kalça eklemlerinin ortadan uzaklığı */
export const PELVIS_X = 4.7
/** botun tabanı bilekten bu kadar aşağıda; burun ve topuk bilekten bu kadar önde / geride */
export const SOLE = 3.4
export const TOE = 8.6
export const HEEL = 4.5

/** taban `a` derece dönünce (+ topuk kalkar) bileğin yerden yükselmesi */
export function dropOf(a: number) {
  const r = (a * Math.PI) / 180
  const sa = Math.sin(r)
  return Math.max(TOE * sa, -HEEL * sa) + SOLE * Math.cos(r) - SOLE
}
