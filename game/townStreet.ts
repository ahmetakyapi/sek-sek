/**
 * Lamps and trees of the cities without their own street scenery (`streetScenes.ts`): each city takes a lamp of its region and two or three
 * species that really grow there, alternating by road part. Same frame as the scenes: (0, 0) is the ground, the flame sits at y = -35.
 */
import { birch, box, cocoPalm, crown, dot, fanPalm, flat, ironPost, lanternHead, orb, pine, poly, rod, spruce, stonePine } from './streetScenes'
import { drawTree } from './marketArt'
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D
type Paint = (c: Ctx) => void

const flame = (c: Ctx, w = 4, h = 6) => {
  orb(c, 0, -35, w / 2, h / 2, '#ffd27a', 0.3)
  dot(c, -0.4, -34.6, w * 0.24, '#fff8dc')
}

const LAMPS = {
  /** iron post with scrolls: the boulevards of Europe and the big cities */
  iron: (c) => {
    ironPost(c, '#2c2c3c')
    rod(c, [-4.4, -25, -3.4, -28, 0, -30, 3.4, -28, 4.4, -25], 0.8, '#5c5a70', false)
    lanternHead(c, '#2c2c3c')
  },
  /** three milk-glass globes on a green cast post */
  globes: (c) => {
    ironPost(c, '#2c4844')
    rod(c, [-7, -29, -6, -26, 0, -25, 6, -26, 7, -29], 1.1, '#3c5c54')
    for (const [x, y, r] of [[-7, -31.4, 2.8], [7, -31.4, 2.8], [0, -35, 3.8]] as const) orb(c, x, y, r, r, '#fff0c4', 0.5)
    dot(c, 0, -39.6, 0.9, '#d8a848')
  },
  /** old Ottoman street: arm with a brass bell lantern, crescentless knob */
  brass: (c) => {
    box(c, -3.4, -3, 6.8, 3, '#8c8078', 0.4)
    rod(c, [-1, -3, -1, -42], 1.7, '#463440')
    rod(c, [-1, -41, 2, -44, 4, -41.6], 0.9, '#463440')
    rod(c, [0, -42.6, 0, -40.6], 0.5, '#d8a848', false)
    poly(c, [-2, -40.6, 2, -40.6, 4, -37.4, 3, -31.4, -3, -31.4, -4, -37.4], '#dca44c', 0.5)
    poly(c, [-1.6, -38.6, 1.6, -38.6, 2.4, -36.6, 1.8, -32.6, -1.8, -32.6, -2.4, -36.6], '#fff0b8', 0)
    for (const x of [-0.9, 0.9]) rod(c, [x, -38.4, x, -32.6], 0.4, '#b87c34', false)
    dot(c, 0, -30.6, 0.9, '#dca44c')
  },
  /** highland timber post, tin oil lamp swinging from a peg */
  timber: (c) => {
    for (const x of [-4, 3.4]) orb(c, x, -1, 2.6, 1.8, '#8c8890', 0.4)
    rod(c, [-4, 0, -3.4, -46], 2.6, '#7c5840')
    rod(c, [-4, -44, 2.4, -43], 1.5, '#8c6446')
    rod(c, [-3.4, -37.4, 0, -43], 1, '#6c4a38')
    rod(c, [0, -43, 0, -40.4], 0.5, '#3c3444', false)
    poly(c, [-2.8, -39, 0, -41.4, 2.8, -39], '#5c6474', 0.4)
    box(c, -2.4, -39, 4.8, 7.4, '#ffd98a', 0.5)
    flat(c, -1.6, -38.2, 1, 5.6, '#fff8dc')
    box(c, -3, -31.8, 6, 1.6, '#5c6474', 0.4)
  },
  /** carved limestone pillar with a flame in its niche */
  stone: (c) => {
    box(c, -5, -4, 10, 4, '#c0a47c')
    box(c, -3.4, -28, 6.8, 24, '#dcc094')
    for (const y of [-11, -19]) flat(c, -3.4, y, 6.8, 0.6, 'rgba(90,60,60,0.35)')
    box(c, -4.8, -30.4, 9.6, 2.6, '#ecd4a8', 0.5)
    box(c, -4.2, -40.4, 8.4, 10, '#d4b688')
    poly(c, [-2.4, -30.8, -2.4, -36, 0, -39.2, 2.4, -36, 2.4, -30.8], '#5c3c34', 0)
    flame(c, 3.4, 6)
    poly(c, [-5.4, -40.4, 0, -45.6, 5.4, -40.4], '#ecd4a8', 0.6)
  },
  /** quay lamp: white and navy post wound with rope, a ship's lantern */
  harbour: (c) => {
    box(c, -3.6, -3, 7.2, 3, '#8c98a4', 0.4)
    rod(c, [0, -3, 0, -31], 2.4, '#e8ecf0')
    for (const y of [-26, -12]) flat(c, -1.3, y, 2.6, 5, '#2c5078')
    for (let k = 0; k < 4; k++) rod(c, [-1.7, -16 - k * 1.7, 1.7, -17 - k * 1.7], 1, '#d8b07c', false)
    box(c, -3.4, -32, 6.8, 1.8, '#c89040', 0.4)
    orb(c, 0, -35.6, 3.2, 4, '#ffe09c', 0.5)
    rod(c, [-3.2, -35.6, 3.2, -35.6], 0.6, '#c89040', false)
    rod(c, [0, -39.6, 0, -31.8], 0.6, '#c89040', false)
    poly(c, [-3.4, -39, 0, -42.6, 3.4, -39], '#c89040', 0.4)
    rod(c, [-1.4, -43.4, 0, -45, 1.4, -43.4], 0.7, '#c89040', false)
  },
  /** hammered copper lamp of the smiths' bazaars */
  copper: (c) => {
    box(c, -3.6, -2.6, 7.2, 2.6, '#6c5450', 0.4)
    rod(c, [0, -2.6, 0, -30], 1.8, '#5a3c3c')
    orb(c, 0, -16, 2.2, 1.8, '#d07840', 0.4)
    orb(c, 0, -35, 4.6, 4.8, '#d87c44')
    for (const [x, y] of [[-2.2, -37], [0, -38], [2.2, -37], [-2.8, -34.6], [0, -35], [2.8, -34.6], [-1.8, -32.2], [1.8, -32.2]] as const) dot(c, x, y, 0.85, '#fff0b8')
    poly(c, [-2, -39.4, 0, -44, 2, -39.4], '#e89458', 0.4)
    dot(c, 0, -44.8, 0.9, '#ffc87c')
  },
  /** stepped steel and frosted glass: the skyscraper avenues */
  deco: (c) => {
    box(c, -4, -3, 8, 3, '#4c5468', 0.4)
    box(c, -2.6, -7, 5.2, 4, '#5c6680', 0.4)
    rod(c, [0, -7, 0, -30], 2, '#5c6680')
    flat(c, -0.8, -29, 0.6, 21, 'rgba(255,244,220,0.45)')
    poly(c, [-2.6, -30, 2.6, -30, 4, -40, -4, -40], '#ffe6ac', 0.5)
    for (const x of [-1.5, 0, 1.5]) rod(c, [x * 0.8, -30.4, x * 1.3, -39.8], 0.45, '#d8a848', false)
    box(c, -4.6, -41.6, 9.2, 1.8, '#d8a848', 0.4)
    box(c, -2.6, -43.4, 5.2, 1.8, '#5c6680', 0.3)
    rod(c, [0, -43.4, 0, -47], 0.8, '#d8a848', false)
  },
  /** colonial plaza: turquoise post, white lantern, a bracket of flowers */
  plaza: (c) => {
    ironPost(c, '#2f7f80')
    lanternHead(c, '#f0e8d4', '#ffdc94')
    rod(c, [-6, -24.6, 6, -24.6], 0.8, '#2f7f80', false)
    for (const s of [-1, 1]) {
      poly(c, [s * 6 - 2.6, -23, s * 6 + 2.6, -23, s * 6 + 1.6, -20, s * 6 - 1.6, -20], '#c87048', 0.4)
      for (const [dx, dy, col] of [[-1.6, 0, '#f0588c'], [1.4, -0.4, '#ffb43c'], [0, -1.6, '#f0588c']] as const) dot(c, s * 6 + dx, -23.8 + dy, 1.3, col)
    }
  },
  /** turquoise tiled plinth, star lantern: the Silk Road and the Gulf */
  star: (c) => {
    // a low stone foot: on a tall tiled box the lamp read as a lever (Dubai, played by hand)
    box(c, -3.6, -1.8, 7.2, 1.8, '#d8c094', 0.4)
    box(c, -2.2, -3.6, 4.4, 1.8, '#e8d4ac', 0.3)
    rod(c, [0, -3.6, 0, -29], 1.6, '#a87040')
    const p: number[] = []
    for (let i = 0; i < 16; i++) p.push(Math.cos((i * Math.PI) / 8) * (i % 2 ? 3.7 : 5.6), -35 + Math.sin((i * Math.PI) / 8) * (i % 2 ? 3.7 : 5.6))
    poly(c, p, '#e0a848', 0.5)
    orb(c, 0, -35, 3, 3, '#fff0b8', 0.3)
    rod(c, [0, -40.6, 0, -43.4], 0.8, '#e0a848')
  },
  /** red paper lantern under a small tiled eave */
  paper: (c) => {
    box(c, -5.4, -2.6, 5.4, 2.6, '#8c8890', 0.4)
    rod(c, [-3, -2.6, -3, -47], 1.9, '#5c3438')
    rod(c, [-3, -44.6, 5, -44.6], 1.2, '#5c3438')
    poly(c, [-8, -45.6, -5, -49.6, 5, -49.6, 8, -45.6], '#4c5868', 0.5)
    rod(c, [0, -44.6, 0, -40.4], 0.5, '#3c2c34', false)
    orb(c, 0, -35, 5, 5, '#dc4434', 0.5)
    for (const q of [0.36, 0.76]) {
      c.beginPath()
      c.ellipse(0, -35, 5 * q, 4.9, 0, 0, Math.PI * 2)
      c.strokeStyle = 'rgba(255,214,130,0.55)'
      c.lineWidth = 0.4
      c.stroke()
    }
    orb(c, 0, -34.8, 1.9, 2.4, '#ffd888', 0)
    for (const y of [-40.6, -30.6]) box(c, -1.9, y, 3.8, 1.2, '#e0a848', 0.3)
    rod(c, [0, -29.4, 0, -26], 0.9, '#f0b04c', false)
  },
} satisfies Record<string, Paint>

/** broadleaf tree in the market tree's brushwork (`marketArt.ts`): leaf colour, height and spread, fruit or small blossoms */
const leafy = (leaf?: string, h = 1.25, w = h, fruit?: string, bloom = false): Paint => (c) => {
  c.scale(w, h)
  drawTree(c, leaf, fruit, bloom)
}

const TREES = {
  plane: leafy(undefined, 1.5, 1.45),
  oak: leafy('#5c8a44', 1.4, 1.6),
  linden: leafy('#8cae4a', 1.4, 1.15),
  autumn: leafy('#d8863c', 1.4),
  maple: leafy('#cc5440', 1.4),
  ginkgo: leafy('#e8b83c', 1.5, 1.25),
  walnut: leafy('#7c9a50', 1.3, 1.6),
  olive: (c) => {
    rod(c, [-2, 0, 1.6, -8, -2, -15, -7, -23], 3.6, '#86705e')
    rod(c, [0.6, -9, 5, -17, 9, -24], 2.4, '#86705e')
    crown(c, [[-12, -25, 5], [-5, -29, 6], [3, -30, 6], [11, -27, 5.4], [-2, -24, 4.6]], '#8a9c70')
    for (const [x, y] of [[-13, -23], [-6, -26], [1, -31], [6, -27], [12, -25]] as const) dot(c, x, y, 0.8, '#4a4050')
  },
  orange: leafy('#58904c', 1.2, 1.15, '#f7962e'),
  pomegranate: leafy('#6e9648', 1.15, 1.2, '#dc4444'),
  apple: leafy('#74a04c', 1.2, 1.2, '#e4584a'),
  almond: leafy('#f2bccb', 1.2, 1.35, '#fff6f4', true),
  cherry: leafy('#ee9cb6', 1.25, 1.5, '#ffe6ee', true),
  jacaranda: leafy('#9c80d2', 1.35, 1.55, '#dccaf8', true),
  poplar: leafy('#93b254', 1.8, 0.8),
  cypress: (c) => {
    rod(c, [0, 0, 0, -8], 2.2, '#6a4c3c')
    poly(c, [0, -57, 3.4, -46, 5.6, -30, 5.2, -14, 2.8, -6, -2.8, -6, -5.2, -14, -5.6, -30, -3.4, -46], '#35604a')
    poly(c, [0, -57, -3.2, -46, -5.2, -30, -4.8, -15, -1.8, -9, -1.6, -30], '#5c8c5c', 0)
    for (const [x, y] of [[1, -18], [2.6, -27], [0.4, -34], [1.6, -43]] as const) rod(c, [x, y, x + 0.8, y - 5], 0.7, '#24483c', false)
  },
  spruce: (c) => {
    rod(c, [0, 0, 0, -8], 2.4, '#5a4238')
    for (let k = 0; k < 5; k++) {
      const y = -6 - k * 8
      const w = 13 - k * 2.3
      poly(c, [-w, y, 0, y - 13, w, y, w * 0.4, y - 1.6, 0, y + 0.8, -w * 0.4, y - 1.6], '#3f7058')
      poly(c, [0, y - 13, w, y, w * 0.4, y - 1.6], '#2a5048', 0)
      poly(c, [-w * 0.8, y - 2, 0, y - 13, -w * 0.1, y - 5], '#64945c', 0)
    }
  },
  snowSpruce: spruce,
  birch,
  pine,
  stonePine,
  coco: (c) => cocoPalm(c, -4, 0, 42),
  palm: (c) => fanPalm(c, 0, 0, 38),
} satisfies Record<string, Paint>

type Lamp = keyof typeof LAMPS
type Tree = keyof typeof TREES

/** region lines: lamp, its cities, the species they share */
const TOWNS: readonly (readonly [Lamp, string, ...Tree[]])[] = [
  ['brass', 'istanbul edirne bursa', 'plane', 'cypress', 'linden'],
  ['iron', 'kocaeli sakarya yalova eskisehir ankara tekirdag', 'plane', 'linden'],
  ['harbour', 'canakkale balikesir', 'stonePine', 'olive', 'plane'],
  ['harbour', 'izmir aydin mugla', 'palm', 'olive', 'orange'],
  ['harbour', 'antalya mersin', 'palm', 'orange', 'stonePine'],
  ['iron', 'adana hatay osmaniye', 'orange', 'palm', 'pomegranate'],
  ['copper', 'gaziantep kilis kahramanmaras elazig erzincan', 'pomegranate', 'plane', 'walnut'],
  ['stone', 'nevsehir aksaray nigde kayseri', 'poplar', 'almond', 'apple'],
  ['stone', 'sanliurfa mardin adiyaman', 'pomegranate', 'olive', 'cypress'],
  ['stone', 'diyarbakir batman siirt', 'poplar', 'pomegranate', 'walnut'],
  ['brass', 'konya karaman kirsehir', 'poplar', 'apple', 'linden'],
  ['brass', 'amasya tokat corum cankiri', 'apple', 'poplar', 'plane'],
  ['timber', 'trabzon rize artvin giresun ordu', 'spruce', 'walnut', 'linden'],
  ['harbour', 'sinop samsun bartin', 'linden', 'pine', 'plane'],
  ['iron', 'zonguldak kirikkale', 'oak', 'spruce'],
  ['timber', 'bolu duzce kastamonu karabuk', 'spruce', 'oak', 'autumn'],
  ['timber', 'erzurum kars ardahan bayburt agri igdir', 'snowSpruce', 'birch', 'poplar'],
  ['timber', 'gumushane sivas yozgat', 'poplar', 'spruce', 'birch'],
  ['stone', 'van bitlis mus hakkari sirnak bingol tunceli', 'walnut', 'poplar', 'oak'],
  ['brass', 'kutahya usak afyon manisa denizli isparta burdur bilecik', 'linden', 'almond', 'olive'],
  ['iron', 'kirklareli', 'oak', 'autumn'],
  ['iron', 'malatya', 'walnut'],
  ['iron', 'atina dubrovnik', 'olive', 'cypress', 'orange'],
  ['globes', 'roma floransa', 'stonePine', 'cypress', 'olive'],
  ['globes', 'paris viyana salzburg budapeste prag', 'linden', 'plane', 'autumn'],
  ['iron', 'londra amsterdam berlin krakov', 'plane', 'linden', 'autumn'],
  ['globes', 'barselona lizbon porto sevilla', 'orange', 'palm', 'jacaranda'],
  ['iron', 'venedik', 'cypress', 'olive'],
  ['iron', 'edinburgh kopenhag', 'oak', 'autumn', 'birch'],
  ['timber', 'reykjavik bergen', 'birch', 'spruce'],
  ['deco', 'newyork chicago', 'plane', 'autumn', 'linden'],
  ['iron', 'sanfrancisco vancouver', 'pine', 'maple', 'cypress'],
  ['iron', 'quebec', 'maple', 'snowSpruce', 'birch'],
  ['plaza', 'meksiko oaxaca buenosaires montevideo', 'jacaranda', 'palm', 'plane'],
  ['plaza', 'havana rio cartagena honolulu neworleans', 'coco', 'palm', 'oak'],
  ['plaza', 'cusco valparaiso', 'poplar', 'jacaranda', 'pine'],
  ['paper', 'tokyo kyoto', 'cherry', 'pine', 'maple'],
  // manzarası sonbahar: çiçekli kiraz yok
  ['paper', 'seul', 'ginkgo', 'maple', 'pine'],
  ['paper', 'pekin sanghay', 'cypress', 'linden', 'cherry'],
  ['paper', 'hongkong taipei hanoi bangkok singapur', 'coco', 'palm', 'plane'],
  ['star', 'semerkant isfahan', 'poplar', 'pomegranate', 'cypress'],
  ['star', 'petra dubai', 'palm', 'olive', 'coco'],
  ['star', 'jaipur varanasi', 'plane', 'palm', 'orange'],
  ['star', 'kathmandu', 'pine', 'cherry', 'poplar'],
]
const TOWN = new Map(TOWNS.flatMap(([lamp, cities, ...trees]) => cities.split(' ').map((id) => [id, { lamp, trees }] as const)))

/** the town's lamp (`l`) or tree (`t`) for a road part; undefined: the city paints that letter itself */
export function townPaint(city: CityKey, ch: string, part: number): Paint | undefined {
  const s = TOWN.get(city)
  if (ch === 'l') return s && LAMPS[s.lamp]
  return ch === 't' && s ? TREES[s.trees[part % s.trees.length]] : undefined
}
