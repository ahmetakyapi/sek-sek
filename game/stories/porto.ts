import { talk, type Talk } from './types'

/** Porto: the first two people of the Story Tour (names match game/levels.ts). */
export const STORY_PORTO: Record<string, Talk> = {
  'Azulejo Ustası Tiago': talk(
    ['Bom dia! Ben Tiago, çini ustasıyım: mavi boyayı fırından önce tazeyken sürerim, fırından sonra ise yalnız beklerim.', 'Bom dia! I am Tiago, a tile master: I brush the blue on while it is fresh and, after the kiln, I can only wait.'],
    [
      [['Azulejo nedir, neden mavi?', 'What is azulejo, and why blue?'], ['Azulejo cilalı çini karodur; Portekiz duvarları ona yüzyıllardır kâğıt gibi bakar. Mavi, kobalttan gelir: fırında renk kaybetmez, denizi de akla getirir.', 'Azulejo is a glazed tile, and Portuguese walls have used it like paper for centuries. The blue comes from cobalt: it keeps its colour in the kiln and it reminds people of the sea.']],
      [['Çini kırılırsa ne yaparsın?', 'What do you do when a tile breaks?'], ['Kırığı atmam, fıçıcının yanına bırakırım; o da yarım çiniyi mahzenin kapısına yapıştırır. Kırık parça da bir duvarın hatırasıdır.', 'I do not throw the pieces away, I leave them with the cask-maker, who sticks the half tiles on the cellar door. A broken piece is still the memory of a wall.']],
      [['Sana ışıkta çini yaptıran ne?', 'What makes you work with tiles in the light?'], ['Işık çinide kırılır, çini ışıkta konuşur; ikisi de yönünü bulunca güzelleşir. Ustam bana hep “önce yönü ver, sonra hızı” derdi.', 'Light breaks on a tile and a tile speaks in the light; both grow beautiful once they find their direction. My master always told me: first the direction, then the speed.']],
    ],
    [['Defterden: Mavi', 'From the Notebook: Blue'], ['Tiago’nun sözü: “Çiniyi fırın pişirir, ışığı ise yol; ikisine de acele etme.”', 'Tiago’s saying: “The kiln bakes the tile and the road bakes the light; hurry neither.”']],
  ),
  'Çan Çırağı Henrique': talk(
    ['Selam! Ben Henrique, Clérigos’ta çan çırağıyım. Basamakları saymayı bıraktım, ritmi saymaya başladım.', 'Hi! I am Henrique, the bell apprentice of Clérigos. I stopped counting the steps and started counting the rhythm.'],
    [
      [['Kule neden bu kadar yüksek?', 'Why is the tower so tall?'], ['Nicolau Nasoni onu on sekizinci yüzyılda barok bir kule olarak çizdi; Porto’nun her yerinden görünsün diye. Yukarıdan bakınca nehir bile küçük kalır.', 'Nicolau Nasoni designed it in the eighteenth century as a baroque tower, so it can be seen from everywhere in Porto. From the top even the river looks small.']],
      [['Çanı çalarken korkmuyor musun?', 'Are you not scared when you ring the bell?'], ['İlk gün kulaklarım üç gün çınladı! Şimdi çan vurunca içimde bir ritim kalıyor; yürürken bile ona göre adım atıyorum.', 'On my first day my ears rang for three days! Now after a strike a rhythm stays inside me; I even walk in time with it.']],
      [['Kulede en sevdiğin an hangisi?', 'What is your favourite moment in the tower?'], ['Akşam çatılar kızarırken tepeden Douro’yu seyretmek. Orada çanın sesi de ışığın rengi de aynı yöne akar.', 'Watching the Douro from the top as the roofs turn red in the evening. There the sound of the bell and the colour of the light flow the same way.']],
    ],
    [['Defterden: Çan', 'From the Notebook: Bell'], ['Henrique’nin sözü: “Basamak saymak yorar, ritim saymak taşır.”', 'Henrique’s saying: “Counting steps tires you, counting rhythm carries you.”']],
  ),
}
