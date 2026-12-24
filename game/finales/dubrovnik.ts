import type { Prelude } from './types'

/**
 * Dubrovnik çan geçidi: Saat Kulesi'nin iki Zelenci'si çana sırayla vurur; üç ritim duvarı (sol, sağ, sol) dikenli bir sokakta sırayla açılır.
 * Çanın ipi plakadır: basınca perde açılır. Perdenin ardındaki basamaklı çatıların tepesinde nazar boncuğu (yan yol, görünür basamaklar).
 */
export const prelude: Prelude = {
  medal: 55,
  hints: [
    'Zelenci çana sırayla vurur: sol, sağ, sol. Duvar vuruşla açılır; dikenlerin arasında bekle, açık olandan geç.',
    'Çanın ipi plakada: basınca perde açılır. Basamaklı sokağın üstünde bir göz parlıyor, çıkmak istersen basamakları say.',
  ],
  hintsEn: [
    'The Zelenci strike the bell in turn: left, right, left. A wall opens on its stroke; wait between the spikes and go through the open one.',
    'The bell rope is a plate: step on it and the curtain opens. A glowing eye hangs above the stepped lane; count the steps if you want to climb.',
  ],
  npcs: [{ name: 'Çancı Vlaho', look: 'eo3ksP', text: 'Saat Kulesi’ndeki iki bronz Zelenci çana sırayla vurur, ben de ipini çekerim. Duvarlar onların ritmini tutar: biri açılırken öbürü kapanır. Perdenin ardındaki basamaklar çatılara çıkar; tepede bir şey parlıyordu.' }],
  npcsEn: [{ name: 'Vlaho the Bell Ringer', text: 'The two bronze Zelenci of the Clock Tower strike the bell in turn, and I pull its rope. The walls keep their rhythm: one opens while the other closes. The steps beyond the curtain climb to the rooftops; something was glowing at the top.' }],
  chunks: [
    [
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [               !         ',
      '            {       }       {                 [               ==        ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [           ==            ',
      '            {       }       {                 [                         ',
      '            {       }       {                 [       ==                ',
      ' ? n        {  ^^   }  ^^ F {  ^^   ? _       [   F     ^^        ^^    ',
      '########################################################################',
      '########################################################################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
