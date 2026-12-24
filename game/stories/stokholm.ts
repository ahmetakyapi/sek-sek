import { talk, type Talk } from './types'

/** Stokholm: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_STOKHOLM: Record<string, Talk> = {
  'Fırıncı Linnea': talk(
    ['Hej! Ben Linnea. Fırınım sokağın en dar yerinde; tepsiyi yan çevirmeden kapıdan çıkaramam.', 'Hej! I’m Linnea. My bakery stands at the tightest spot in the alley; I can’t get a tray through the door without tilting it.'],
    [
      [['Çöreklerin içinde neden kakule var?', 'Why is there cardamom in the buns?'], ['Tarçın önde konuşur, kakule arkadan fısıldar. Hamura taze dövülmüş kakule koymazsan çörek yalnız tatlı olur, İsveçli olmaz.', 'Cinnamon does the talking and cardamom whispers behind it. Leave the freshly ground cardamom out of the dough and the bun is merely sweet, not Swedish.']],
      [['Sokak daralınca müşteriler sıkışmıyor mu?', 'Don’t customers get stuck when the alley narrows?'], ['Sıkışana sokağın ucundan bir çörek gösteririm, hemen kurtulur! Şaka bir yana, duvarlar önce titrer. Titremeyi gören bekler, daralınca zıplar.', 'I hold up a bun at the end of the alley, and whoever is stuck wriggles free at once! Joking aside, the walls tremble first. If you see the tremble, you wait, and you jump when it narrows.']],
      [['Kahve molasına neden bu kadar önem veriyorsunuz?', 'Why does the coffee break matter so much here?'], ['Biz ona fika deriz: kahve, çörek ve acelesi olmayan bir sohbet. İş bekler, telefon bekler; karşındaki insan beklemez.', 'We call it fika: coffee, a bun and a chat in no hurry. The work can wait and so can the phone; the person across from you shouldn’t have to.']],
    ],
    [['Linnea’nın tarifi', 'Linnea’s recipe'], ['Hamuru iki kez dinlendir, tarçını cimri koyma, çöreği sıcakken bölüş. Tek başına yenen çörek yarım çörektir.', 'Let the dough rest twice, don’t be stingy with the cinnamon, and share the bun while it’s warm. A bun eaten alone is only half a bun.']],
  ),
  'Kanal Bekçisi Sixten': talk(
    ['Selam {rol}. Ben Sixten, Slussen’in kapaklarına bakarım. Bir yanım göl, bir yanım deniz; ikisini de küstürmem.', 'Hello there, {rol}. I’m Sixten and I mind the gates at Slussen. The lake is on one side of me and the sea on the other, and I keep both of them happy.'],
    [
      [['Göl ile deniz burada mı buluşuyor?', 'Is this where the lake meets the sea?'], ['Tam burada. Mälaren Gölü biraz yüksekte, Baltık biraz alçakta durur. Tekne havuza girer, kapak kapanır, su iner; sonra öbür kapak açılır.', 'Right here. Lake Mälaren sits a little higher and the Baltic a little lower. A boat enters the chamber, the gate shuts, the water drops, and then the other gate opens.']],
      [['Kapıyı neden hep kapalı buluyorum?', 'Why do I always find the gate shut?'], ['Çünkü kapı seni değil, plakayı dinler! Aşağı bak: kanalın üstünde köprünün de taşları eksik. İkisinin derdi aynı, çaresi de aynı yerde.', 'Because the gate listens to the plate, not to you! Look down: over the canal the bridge is missing stones as well. They share one trouble and one cure.']],
      [['Bunca yıl aynı suya bakmak yormadı mı?', 'Hasn’t watching the same water worn you out?'], ['Aynı su değil ki. Sabah göldü, akşam deniz oldu. Ben yerimde dururum, dünya önümden geçer; bundan iyi iş var mı?', 'But it isn’t the same water. It was a lake this morning and a sea by evening. I stay put and the world goes past me; is there a better job?']],
    ],
    [['Sixten’in öğüdü', 'Sixten’s advice'], ['İki kapı aynı anda açılmaz; açılırsa göl denize kaçar. Sen de birini kapatmadan ötekine koşma.', 'Two gates never open at once, or the lake would run off to the sea. So don’t rush at one before you have closed the other.']],
  ),
}
