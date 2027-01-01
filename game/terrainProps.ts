/**
 * Per-part decorative props and texture accents for the ground engine (`terrainDraw.ts`). Pure drawing and data, no World access.
 *
 * Artists declare, per city and road part, what stands along the walked edge (`props`), what hangs on vertical wall faces (`wall`)
 * and one surface accent, in `PART_PROPS` below (next to the `PART_LOOKS` table in terrainDraw.ts: part i here is part i there).
 * A part without an entry gets `autoProps`, so every city already varies from part to part. See `.claude/rules/drawing.md`.
 *
 * Rules that keep the props safe (every draw function obeys them, `tests/terrainProps.test.ts` pins them):
 *  - low: ground props stay under 24 px (1.5 tiles), most under 12; nothing reads as a platform or a hazard;
 *  - inside the tile: a prop spills at most `SPILL` px sideways. The ground cell that owns the tile draws it, no neighbour does,
 *    so translucent shadows and glows never double-darken at a cell seam;
 *  - cheap: a handful of path calls per prop; the rich tier (`o.rich`) adds volume (lit flank, core shadow, bounce),
 *    material (grain, nails, weave, glaze, rivets), contact-shadow layers and glows; the basic tier keeps the shape and its identifying marks.
 */

export type PropKind = 'planter' | 'pot' | 'crate' | 'sack' | 'barrel' | 'lantern' | 'paperLamp' | 'bollard' | 'railing' | 'bench' | 'cairn' | 'reeds' | 'bale' | 'mound'
export type WallKind = 'poster' | 'banner' | 'plaque' | 'bracket' | 'vine' | 'stain'
/** wet: puddles with a sheen; moss: soft moss patches; rust: iron streaks under the props; dust: sand drifts */
export type Accent = 'wet' | 'moss' | 'rust' | 'dust'

export const PROP_KINDS: readonly PropKind[] = ['planter', 'pot', 'crate', 'sack', 'barrel', 'lantern', 'paperLamp', 'bollard', 'railing', 'bench', 'cairn', 'reeds', 'bale', 'mound']
export const WALL_KINDS: readonly WallKind[] = ['poster', 'banner', 'plaque', 'bracket', 'vine', 'stain']
export const ACCENTS: readonly Accent[] = ['wet', 'moss', 'rust', 'dust']

/**
 * What one road part carries.
 *  props        kinds that stand on the walked edge (one is picked per site, by position)
 *  wall         kinds painted onto vertical wall faces
 *  density      chance per tile of a prop site before spacing (default 0.16 = about one prop per 8 tiles; sites are always 3+ tiles apart)
 *  wallDensity  chance per wall-face tile (default 0.05)
 *  accent       surface accent of the part
 *  hue, hue2    accent colours: `hue` for cloth, flowers, stripes; `hue2` for pots and planters (default terracotta)
 */
export interface PartProps {
  props?: readonly PropKind[]
  wall?: readonly WallKind[]
  density?: number
  wallDensity?: number
  accent?: Accent
  hue?: string
  hue2?: string
}

/** sideways spill allowed outside a prop's own tile, in world px (the cell margin is 4) */
export const SPILL = 4
/** tallest ground prop, world px */
export const MAX_PROP_H = 24

/**
 * Hand-written part props, one list per city: part i (0 = the first part, the city's own look; the same numbering as `PART_LOOKS`).
 * `null` = nothing in that part, a missing or `undefined` item = `autoProps`.
 */
export const PART_PROPS: Record<string, (PartProps | null | undefined)[]> = {
  // Albuquerque: propane barrels and crates on the launch field -> chile pots and benches under the portal -> bare cairns by the basalt -> rails at the
  // tram stations -> motel planters under posters -> river reeds and leaf mounds -> paper-bag lamps on the field at dawn
  albuquerque: [
    { props: ['barrel', 'crate', 'mound'], wall: ['banner', 'stain'], accent: 'dust', hue: '#f0b43c', hue2: '#2c9c9c', density: 0.13 },
    { props: ['pot', 'bench', 'pot', 'planter'], wall: ['bracket', 'banner', 'vine'], accent: 'dust', hue: '#e0443c', hue2: '#38b0ac', density: 0.17 },
    { props: ['cairn', 'mound'], wall: ['stain'], accent: 'dust', hue: '#d8a860', density: 0.08 },
    { props: ['railing', 'cairn', 'crate'], wall: ['plaque', 'stain'], accent: 'moss', hue: '#e88c8c', density: 0.13 },
    { props: ['planter', 'bollard', 'barrel'], wall: ['poster', 'banner', 'poster'], accent: 'rust', hue: '#fc5c8c', hue2: '#3cd0c8', density: 0.17 },
    { props: ['reeds', 'mound', 'cairn'], wall: ['vine', 'stain'], accent: 'wet', hue: '#f8c83c', density: 0.17 },
    { props: ['paperLamp', 'barrel', 'crate'], wall: ['banner', 'plaque'], accent: 'dust', hue: '#ffd070', density: 0.12 },
  ],
  // Bogotá: window pots and lamps -> museum lamps and benches -> dealers' crates and sacks -> the station's rails and cairns -> moor reeds and mounds ->
  // street planters under posters -> reeds on the lake's rim
  bogota: [
    { props: ['pot', 'planter', 'lantern'], wall: ['vine', 'bracket', 'plaque'], hue: '#e8504c', hue2: '#3c7ca8', density: 0.18 },
    { props: ['lantern', 'bench'], wall: ['plaque', 'banner'], hue: '#fcd06c', density: 0.09 },
    { props: ['crate', 'sack', 'lantern', 'crate'], wall: ['poster', 'bracket'], hue: '#2cb478', hue2: '#8c6c48', density: 0.19 },
    { props: ['railing', 'cairn', 'bench'], wall: ['stain', 'vine'], accent: 'moss', hue: '#d84c40', density: 0.13 },
    { props: ['reeds', 'mound', 'cairn'], wall: ['vine', 'stain'], accent: 'wet', hue: '#d8bc68', density: 0.16 },
    { props: ['planter', 'bollard', 'bench'], wall: ['poster', 'banner', 'poster'], hue: '#fcb040', hue2: '#3cb0a8', density: 0.15 },
    { props: ['reeds', 'cairn', 'reeds'], wall: ['vine', 'plaque'], accent: 'wet', hue: '#fcd06c', density: 0.13 },
  ],
  // Thessaloniki: seafront benches and rails -> lamps on bare tower stone -> planters under the arcades -> spice sacks and crates -> oil barrels ->
  // pots and vines in the upper town -> bollards on the pier
  selanik: [
    { props: ['bench', 'railing', 'bollard'], wall: ['plaque', 'stain'], accent: 'wet', hue: '#4c94b8', hue2: '#d8b48c', density: 0.15 },
    { props: ['lantern', 'railing'], wall: ['plaque', 'stain'], hue: '#f0c868', density: 0.09 },
    { props: ['planter', 'bench', 'lantern'], wall: ['banner', 'bracket'], hue: '#d8607c', hue2: '#c89478', density: 0.16 },
    { props: ['sack', 'crate', 'sack', 'pot'], wall: ['poster', 'banner', 'bracket'], hue: '#d8783c', hue2: '#3c8c74', density: 0.21 },
    { props: ['barrel', 'crate', 'barrel'], wall: ['bracket', 'stain', 'poster'], accent: 'rust', hue: '#b8a03c', density: 0.18 },
    { props: ['pot', 'planter', 'cairn'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#7c5cb0', hue2: '#d88850', density: 0.18 },
    { props: ['bollard', 'crate', 'railing'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#e0683c', density: 0.14 },
  ],
  // Nara: rice sacks and paper lamps at the sweet shop -> pots at narrow doors -> reeds on the pond's bank -> cairns and planters in the garden ->
  // straw and mounds on the hill -> mossy cairns under the cedars -> benches and lanterns in the deer park
  nara: [
    { props: ['sack', 'paperLamp', 'barrel'], wall: ['banner', 'bracket', 'plaque'], hue: '#5ca468', hue2: '#a4cc78', density: 0.19 },
    { props: ['pot', 'paperLamp', 'planter'], wall: ['plaque', 'bracket'], hue: '#d8604c', hue2: '#3c3448', density: 0.16 },
    { props: ['reeds', 'bench', 'reeds'], wall: ['stain', 'vine'], accent: 'wet', hue: '#a47cd0', density: 0.14 },
    { props: ['cairn', 'planter', 'lantern'], wall: ['vine', 'stain'], accent: 'moss', hue: '#fc88b0', hue2: '#a4988c', density: 0.17 },
    { props: ['bale', 'mound', 'bale'], wall: ['stain'], accent: 'dust', hue: '#fcb850', density: 0.13 },
    { props: ['cairn', 'mound', 'lantern'], wall: ['vine', 'stain', 'vine'], accent: 'moss', hue: '#cce468', density: 0.17 },
    { props: ['lantern', 'bench', 'bale'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#a47cd0', hue2: '#bcb8ac', density: 0.13 },
  ],
  // Shiraz: orange tubs under the windows -> spice sacks and lamps -> bare tile and lamps -> citadel stone -> poets' benches among roses -> channel reeds ->
  // lamps and tubs in the window hall
  siraz: [
    { props: ['planter', 'pot', 'bench'], wall: ['vine', 'plaque'], hue: '#fc9438', hue2: '#2ca4a8', density: 0.16 },
    { props: ['sack', 'crate', 'lantern', 'sack'], wall: ['banner', 'bracket', 'banner'], hue: '#e8a03c', hue2: '#c83c54', density: 0.2 },
    { props: ['pot', 'lantern'], wall: ['plaque', 'stain'], accent: 'wet', hue: '#fcd070', density: 0.09 },
    { props: ['barrel', 'lantern', 'cairn'], wall: ['stain', 'bracket'], accent: 'dust', hue: '#d88c64', density: 0.12 },
    { props: ['bench', 'planter', 'lantern'], wall: ['vine', 'plaque'], hue: '#fc8ca4', hue2: '#fff0dc', density: 0.17 },
    { props: ['reeds', 'mound', 'planter'], wall: ['vine', 'stain'], accent: 'moss', hue: '#f07c90', density: 0.16 },
    { props: ['lantern', 'planter', 'pot'], wall: ['banner', 'plaque'], hue: '#e84c68', hue2: '#3c94cc', density: 0.12 },
  ],
  // Paro: straw bales and reeds by the rice -> bridge rails and lamps -> bare stone at the watchtower -> sacks of chillies under cloth -> cairns on the pass ->
  // dripping moss on the trail -> benches and scarves at the archers' corner
  paro: [
    { props: ['bale', 'reeds', 'mound'], wall: ['vine', 'stain'], hue: '#f4c04c', density: 0.17 },
    { props: ['railing', 'lantern', 'railing'], wall: ['banner', 'bracket'], accent: 'wet', hue: '#3c84c4', density: 0.13 },
    { props: ['cairn', 'bench'], wall: ['plaque', 'stain'], hue: '#d88c54', density: 0.09 },
    { props: ['sack', 'pot', 'crate', 'sack'], wall: ['banner', 'bracket', 'plaque'], hue: '#e83c34', hue2: '#3c948c', density: 0.2 },
    { props: ['cairn', 'mound', 'cairn'], wall: ['stain', 'vine'], accent: 'dust', hue: '#5c94d8', density: 0.14 },
    { props: ['reeds', 'cairn', 'lantern'], wall: ['vine', 'stain', 'vine'], accent: 'moss', hue: '#80c48c', density: 0.16 },
    { props: ['bench', 'barrel', 'bale'], wall: ['banner', 'plaque', 'banner'], hue: '#e8483c', hue2: '#fcc83c', density: 0.13 },
  ],
  // Mérida: clipped laurels and benches -> market sacks and crates -> fibre bales and barrels -> dripping reeds -> bare stone and cairns ->
  // mounds in the grass -> lamps on the temple square
  merida: [
    { props: ['planter', 'bench', 'lantern'], wall: ['plaque', 'vine'], hue: '#f05c94', hue2: '#38b0ac', density: 0.14 },
    { props: ['sack', 'crate', 'pot', 'crate'], wall: ['banner', 'poster'], hue: '#fcb040', hue2: '#e8504c', density: 0.2 },
    { props: ['bale', 'barrel', 'bale'], wall: ['bracket', 'stain'], accent: 'rust', hue: '#84b8a4', density: 0.17 },
    { props: ['reeds', 'cairn'], wall: ['vine', 'stain', 'vine'], accent: 'wet', hue: '#3cbcc0', density: 0.13 },
    { props: ['cairn', 'pot'], wall: ['plaque', 'stain'], accent: 'dust', hue: '#e8b85c', density: 0.08 },
    { props: ['mound', 'cairn', 'reeds'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#c8d870', density: 0.14 },
    { props: ['lantern', 'pot', 'cairn'], wall: ['plaque', 'banner'], accent: 'dust', hue: '#1ca4a8', hue2: '#fcd05c', density: 0.1 },
  ],
  // Mumbai: set crates and lamps under posters -> soap barrels by wet pens -> benches and rails on the platform -> sacks and crates in the sorting yard ->
  // bollards on the bridge -> planters and benches on the promenade -> lamps by the Gateway
  mumbai: [
    { props: ['crate', 'lantern', 'barrel'], wall: ['poster', 'bracket', 'poster'], hue: '#f0a83c', hue2: '#3c98a4', density: 0.17 },
    { props: ['barrel', 'pot', 'barrel'], wall: ['stain', 'banner'], accent: 'wet', hue: '#5cc0d8', hue2: '#e8e0d8', density: 0.15 },
    { props: ['bench', 'railing', 'lantern'], wall: ['plaque', 'poster'], accent: 'rust', hue: '#e85c50', density: 0.12 },
    { props: ['sack', 'crate', 'sack', 'pot'], wall: ['bracket', 'plaque'], hue: '#fcb84c', hue2: '#c8c8d8', density: 0.2 },
    { props: ['bollard', 'railing'], wall: ['stain'], accent: 'wet', hue: '#fcd47c', density: 0.09 },
    { props: ['planter', 'bench', 'planter', 'lantern'], wall: ['vine', 'plaque'], hue: '#f05c9c', hue2: '#3c98a4', density: 0.15 },
    { props: ['lantern', 'crate', 'bench'], wall: ['banner', 'plaque'], hue: '#fcd078', hue2: '#8c5ca4', density: 0.12 },
  ],
  // Mostar: copper pots under shop signs -> figs in crates and sacks -> bare tower stone and lamps -> bridge rails -> mill reeds and straw ->
  // the spring's wet cairns -> bollards on the diving platform
  mostar: [
    { props: ['pot', 'lantern', 'pot'], wall: ['bracket', 'plaque', 'banner'], hue: '#d87c44', hue2: '#c06c3c', density: 0.19 },
    { props: ['crate', 'sack', 'planter'], wall: ['banner', 'poster'], hue: '#a83c54', hue2: '#8c6c48', density: 0.2 },
    { props: ['lantern', 'cairn'], wall: ['stain', 'plaque'], accent: 'dust', hue: '#c8a45c', density: 0.09 },
    { props: ['railing', 'bench', 'planter'], wall: ['plaque', 'vine'], hue: '#48a89c', hue2: '#d8ccb0', density: 0.13 },
    { props: ['reeds', 'bale', 'barrel'], wall: ['vine', 'stain'], accent: 'moss', hue: '#e8c45c', density: 0.18 },
    { props: ['cairn', 'reeds', 'mound'], wall: ['stain', 'vine'], accent: 'wet', hue: '#5cb0c8', density: 0.15 },
    { props: ['bollard', 'railing', 'bench'], wall: ['banner', 'stain'], accent: 'wet', hue: '#3c9cb0', density: 0.12 },
  ],
  // Naples: harbour bollards and barrels -> lane pots under posters -> workshop crates and lamps -> dripping cistern stone -> forum benches and planters -> vineyard cairns
  napoli: [
    { props: ['bollard', 'barrel', 'crate'], wall: ['stain', 'plaque'], accent: 'wet', hue: '#f2c83c', density: 0.13 },
    { props: ['pot', 'planter', 'crate', 'bench'], wall: ['poster', 'vine', 'banner'], accent: 'dust', hue: '#e05048', hue2: '#3f7cb0', density: 0.18 },
    { props: ['sack', 'crate', 'lantern', 'planter'], wall: ['banner', 'poster', 'bracket'], hue: '#c83c3a', density: 0.16 },
    { props: ['barrel', 'pot'], wall: ['stain', 'stain', 'bracket'], accent: 'moss', hue: '#8ac8b8', density: 0.07 },
    { props: ['pot', 'bench', 'planter'], wall: ['plaque', 'vine'], accent: 'dust', hue: '#e0a03c', hue2: '#a84a34', density: 0.12 },
    { props: ['cairn', 'mound', 'reeds', 'railing'], wall: ['stain', 'vine'], accent: 'dust', hue: '#f0d04a', density: 0.14 },
  ],
  // Dublin: quay rails and bollards -> barrels and flower tubs at the doors -> reading lamps and benches -> lock rails, moss -> park cairns, reeds -> cliff cairns and a rail
  dublin: [
    { props: ['bollard', 'railing', 'bench'], wall: ['stain', 'plaque'], accent: 'wet', hue: '#4a90a0', density: 0.12 },
    { props: ['barrel', 'planter', 'barrel', 'lantern'], wall: ['bracket', 'banner', 'poster'], accent: 'wet', hue: '#d8485a', hue2: '#2f5a4a', density: 0.18 },
    { props: ['lantern', 'bench', 'crate'], wall: ['plaque', 'bracket'], hue: '#a8783c', density: 0.1 },
    { props: ['bollard', 'railing', 'reeds'], wall: ['stain', 'vine'], accent: 'moss', hue: '#e8e0c8', density: 0.13 },
    { props: ['mound', 'reeds', 'bench'], wall: ['vine'], accent: 'moss', hue: '#f0c040', density: 0.15 },
    { props: ['cairn', 'mound', 'railing'], wall: ['stain'], hue: '#f0c83a', density: 0.13 },
  ],
  // Valencia: market crates and sacks -> bare silk hall with lamps -> garden pots -> workshop barrels, prints -> white plaza bollards and benches -> rice bales and reeds
  valensiya: [
    { props: ['crate', 'sack', 'crate', 'planter'], wall: ['banner', 'poster'], hue: '#f08a30', density: 0.2 },
    { props: ['lantern', 'bench'], wall: ['plaque', 'banner'], accent: 'dust', hue: '#b8443c', density: 0.07 },
    { props: ['planter', 'pot', 'bench', 'reeds'], wall: ['vine', 'vine'], accent: 'moss', hue: '#f07a9a', hue2: '#4a8ab8', density: 0.2 },
    { props: ['barrel', 'crate', 'paperLamp'], wall: ['poster', 'poster', 'banner'], hue: '#d84a9a', density: 0.16 },
    { props: ['bollard', 'bench'], wall: ['plaque'], accent: 'wet', hue: '#5ab8d8', density: 0.07 },
    { props: ['reeds', 'bale', 'reeds', 'barrel'], wall: ['vine', 'stain'], accent: 'wet', hue: '#e8c84a', density: 0.2 },
  ],
  // Panama: old town pots and lamps -> lock rails and bollards -> cut cairns and drums -> lake reeds and barrels -> forest mounds, vines -> clean lock rails
  panama: [
    { props: ['planter', 'lantern', 'pot'], wall: ['vine', 'bracket', 'plaque'], hue: '#e84a7a', hue2: '#d89a4a', density: 0.17 },
    { props: ['bollard', 'railing', 'barrel'], wall: ['plaque', 'stain'], accent: 'rust', hue: '#f8c43c', density: 0.13 },
    { props: ['cairn', 'barrel', 'mound'], wall: ['stain', 'stain'], accent: 'rust', hue: '#e88a3a', density: 0.13 },
    { props: ['reeds', 'barrel', 'reeds', 'crate'], wall: ['vine', 'stain'], accent: 'wet', hue: '#8ad0a0', density: 0.18 },
    { props: ['mound', 'reeds', 'pot'], wall: ['vine', 'vine'], accent: 'moss', hue: '#e0508a', density: 0.2 },
    { props: ['bollard', 'railing', 'planter'], wall: ['plaque', 'banner'], accent: 'wet', hue: '#3aa8d8', density: 0.1 },
  ],
  // Tbilisi: bath copper pots and sacks -> gorge reeds and moss -> bare fortress stone -> balcony planters and vines -> theatre prints and paper lamps -> fairground rails and lamps
  tiflis: [
    { props: ['pot', 'sack', 'barrel'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#3cb0aa', hue2: '#b8683c', density: 0.14 },
    { props: ['reeds', 'cairn', 'mound'], wall: ['vine', 'stain'], accent: 'moss', hue: '#c8d86a', density: 0.17 },
    { props: ['cairn', 'barrel'], wall: ['stain', 'plaque'], accent: 'dust', hue: '#c8604a', density: 0.08 },
    { props: ['planter', 'bench', 'pot'], wall: ['vine', 'banner', 'bracket'], hue: '#b84a8a', hue2: '#8a4a3a', density: 0.18 },
    { props: ['lantern', 'crate', 'paperLamp'], wall: ['poster', 'poster', 'plaque'], hue: '#d86a3a', density: 0.14 },
    { props: ['railing', 'lantern', 'planter'], wall: ['banner', 'poster'], hue: '#f2c23c', density: 0.13 },
  ],
  // Valletta: garden terrace pots and rails -> fort lanterns and crates -> stepped street with wine barrels -> quay bollards and sacks of net ->
  // cathedral lamps -> dry field walls and cairns
  valletta: [
    { props: ['planter', 'railing', 'bench'], wall: ['vine', 'plaque'], hue: '#e84c88', hue2: '#fff0f0', density: 0.18 },
    { props: ['crate', 'lantern', 'cairn'], wall: ['bracket', 'stain'], accent: 'dust', hue: '#d8443c', density: 0.13 },
    { props: ['barrel', 'pot', 'planter'], wall: ['banner', 'plaque'], hue: '#3c80c4', hue2: '#f4c84c', density: 0.16 },
    { props: ['bollard', 'sack', 'crate', 'barrel'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#f4c84c', hue2: '#3c80c4', density: 0.17 },
    { props: ['lantern', 'bench'], wall: ['banner', 'plaque'], hue: '#d8a83c', density: 0.11 },
    { props: ['cairn', 'bale', 'pot'], wall: ['vine', 'stain'], accent: 'dust', hue: '#d88c44', density: 0.16 },
  ],
  // Karlovy Vary: colonnade benches and urns -> steaming spring, rusty stains -> forest cairns and logs -> river rails and reeds -> hotel
  // planters under flags -> bakery crates and flour sacks
  karlovyvary: [
    { props: ['bench', 'planter', 'lantern'], wall: ['plaque', 'bracket'], hue: '#3c64b0', hue2: '#f8ece0', density: 0.15 },
    { props: ['pot', 'railing', 'cairn'], wall: ['stain', 'stain'], accent: 'rust', hue: '#58b0b4', density: 0.12 },
    { props: ['cairn', 'mound', 'bale'], wall: ['vine'], accent: 'moss', hue: '#c88444', density: 0.16 },
    { props: ['railing', 'reeds', 'planter'], wall: ['vine', 'stain'], accent: 'moss', hue: '#7cb4a0', density: 0.16 },
    { props: ['planter', 'railing', 'lantern'], wall: ['banner', 'bracket'], hue: '#d8a83c', hue2: '#b04c64', density: 0.17 },
    { props: ['crate', 'sack', 'barrel'], wall: ['poster', 'plaque'], hue: '#d88c3c', hue2: '#fff0d0', density: 0.18 },
  ],
  // Guanajuato: painter's pots on Pósitos -> geraniums up the alley -> lanterns and seepage underground -> ore sacks and rust at the mine ->
  // benches by the university stair -> agave cairns on the lookout
  guanajuato: [
    { props: ['pot', 'planter', 'crate'], wall: ['banner', 'poster', 'plaque'], hue: '#f0608c', hue2: '#e8b048', density: 0.17 },
    { props: ['pot', 'planter', 'pot'], wall: ['bracket', 'vine'], accent: 'moss', hue: '#f0443c', hue2: '#d88850', density: 0.2 },
    { props: ['lantern', 'barrel', 'bollard'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#ffc85c', density: 0.13 },
    { props: ['sack', 'cairn', 'barrel'], wall: ['stain', 'plaque'], accent: 'rust', hue: '#b4b8d0', density: 0.16 },
    { props: ['bench', 'lantern', 'planter'], wall: ['banner', 'plaque'], hue: '#3c7cbc', hue2: '#c8cca8', density: 0.14 },
    { props: ['cairn', 'reeds', 'bale'], wall: ['vine'], accent: 'dust', hue: '#f8a43c', density: 0.16 },
  ],
  // Ushuaia: pier bollards and crates -> shore cairns under blown snow -> drifts and ski-lamp posts -> bent reeds -> museum benches ->
  // train sacks and barrels -> the lighthouse rail
  ushuaia: [
    { props: ['bollard', 'crate', 'barrel'], wall: ['stain', 'bracket'], accent: 'rust', hue: '#e0543c', density: 0.16 },
    { props: ['cairn', 'mound', 'cairn'], wall: ['stain'], hue: '#8cc0d4', density: 0.15 },
    { props: ['mound', 'lantern', 'mound'], wall: ['plaque'], hue: '#f0b03c', density: 0.14 },
    { props: ['reeds', 'cairn', 'reeds'], wall: ['vine'], accent: 'dust', hue: '#d8a83c', density: 0.2 },
    { props: ['bench', 'lantern', 'planter'], wall: ['plaque', 'poster'], hue: '#5c9484', hue2: '#d8b46c', density: 0.13 },
    { props: ['sack', 'barrel', 'bale'], wall: ['bracket', 'vine'], accent: 'moss', hue: '#c8503c', density: 0.17 },
    { props: ['railing', 'lantern', 'bollard'], wall: ['plaque', 'stain'], hue: '#f4ece0', density: 0.13 },
  ],
  // Harbin: sledges of straw and crates on the ice -> street benches and lamps -> quiet square with planters -> paper lanterns in the snow ->
  // bathers' benches -> drifts between neon towers -> palace rail
  // Bruges: flower pots and lace on the walls -> mooring posts and barrels -> bell-tower lamps -> pipe rails and rust -> mill sacks and straw -> reeds and benches by the lake
  brugge: [
    { props: ['pot', 'bench', 'planter'], wall: ['banner', 'plaque', 'vine'], hue: '#f4ece0', hue2: '#b8503c', density: 0.17 },
    { props: ['bollard', 'barrel', 'railing'], wall: ['vine', 'stain'], accent: 'moss', hue: '#c84c44', density: 0.14 },
    { props: ['lantern', 'crate', 'railing'], wall: ['bracket', 'plaque'], hue: '#e8b84c', density: 0.13 },
    { props: ['railing', 'barrel'], wall: ['stain', 'bracket'], accent: 'rust', hue: '#e8a040', density: 0.09 },
    { props: ['sack', 'bale', 'sack', 'planter'], wall: ['poster', 'stain'], accent: 'dust', hue: '#e4c878', density: 0.2 },
    { props: ['reeds', 'bench', 'lantern'], wall: ['vine', 'plaque'], accent: 'wet', hue: '#f0f4f4', hue2: '#8c5c54', density: 0.17 },
  ],
  harbin: [
    { props: ['bale', 'crate', 'mound'], wall: ['bracket'], accent: 'wet', hue: '#e8503c', density: 0.16 },
    { props: ['bench', 'lantern', 'planter'], wall: ['poster', 'plaque', 'bracket'], hue: '#3c8c94', hue2: '#8c5c54', density: 0.17 },
    { props: ['planter', 'railing', 'mound'], wall: ['plaque', 'vine'], hue: '#4c9478', hue2: '#a8504c', density: 0.13 },
    { props: ['paperLamp', 'mound', 'paperLamp'], wall: ['banner', 'bracket'], hue: '#f0583c', density: 0.18 },
    { props: ['bench', 'railing', 'crate'], wall: ['stain', 'banner'], accent: 'wet', hue: '#48a8c0', density: 0.13 },
    { props: ['mound', 'lantern', 'railing'], wall: ['banner', 'poster'], hue: '#e86cb8', density: 0.15 },
    { props: ['railing', 'lantern', 'planter'], wall: ['plaque', 'banner'], hue: '#e8b84c', hue2: '#c4e4f4', density: 0.12 },
  ],
  // Chiang Mai: lotus jars by the gate -> bazaar lanterns and sacks -> river reeds and benches -> dye pots and straw -> wet ferny mounds ->
  // temple-road planters -> lamps on the night terrace
  chiangmai: [
    { props: ['pot', 'planter', 'cairn'], wall: ['vine', 'stain'], accent: 'moss', hue: '#f07c9c', hue2: '#5c8c94', density: 0.16 },
    { props: ['paperLamp', 'sack', 'crate'], wall: ['poster', 'banner', 'bracket'], hue: '#f0a03c', density: 0.2 },
    { props: ['reeds', 'bench', 'barrel'], wall: ['vine'], accent: 'moss', hue: '#e8c85c', density: 0.17 },
    { props: ['pot', 'bale', 'pot'], wall: ['banner'], accent: 'dust', hue: '#dc4c5c', hue2: '#3c94a0', density: 0.18 },
    { props: ['mound', 'reeds', 'cairn'], wall: ['vine', 'stain'], accent: 'wet', hue: '#8ccc6c', density: 0.18 },
    { props: ['planter', 'lantern', 'railing'], wall: ['plaque', 'bracket'], hue: '#f8c04c', hue2: '#b83c38', density: 0.14 },
    { props: ['paperLamp', 'lantern', 'planter'], wall: ['banner', 'plaque'], hue: '#ffb850', hue2: '#6c5470', density: 0.17 },
  ],
  // Agra: marble tubs of roses -> river reeds and washing stones -> boat crates and oars' bollards -> fort lamps and spice sacks ->
  // brass oil lamps under mirrors -> well-house pots and rope bales -> the garden's benches
  agra: [
    { props: ['planter', 'pot', 'planter'], wall: ['plaque'], hue: '#e06c8c', hue2: '#f0e4d8', density: 0.15 },
    { props: ['reeds', 'cairn', 'reeds'], wall: ['vine'], accent: 'moss', hue: '#f0b04c', density: 0.18 },
    { props: ['bollard', 'crate', 'bale'], wall: ['stain'], accent: 'dust', hue: '#e88c3c', density: 0.14 },
    { props: ['sack', 'lantern', 'barrel'], wall: ['banner', 'bracket'], hue: '#f0a83c', density: 0.16 },
    { props: ['lantern', 'pot', 'lantern'], wall: ['bracket'], hue: '#5cc0a0', hue2: '#d8a848', density: 0.13 },
    { props: ['pot', 'bale', 'barrel'], wall: ['stain', 'vine'], accent: 'wet', hue: '#3c9c8c', hue2: '#c87850', density: 0.17 },
    { props: ['railing', 'planter', 'lantern'], wall: ['plaque', 'banner'], hue: '#d85c4c', hue2: '#ecdcd0', density: 0.14 },
    { props: ['bench', 'planter', 'railing'], wall: ['plaque'], hue: '#f08ca4', hue2: '#f4ece4', density: 0.14 },
  ],
  // San José: theatre lamps and laurel tubs -> market crates and fruit sacks -> coffee sacks and baskets of straw -> sulphur-dusted cairns ->
  // wet ferns and a wooden rail -> cartwright's barrels under painted boards -> park benches by the old runway
  sanjose: [
    { props: ['planter', 'lantern', 'railing'], wall: ['bracket', 'plaque'], hue: '#d8443c', hue2: '#e8c878', density: 0.13 },
    { props: ['crate', 'sack', 'barrel'], wall: ['poster', 'banner'], hue: '#f4a03c', hue2: '#3c9c70', density: 0.18 },
    { props: ['sack', 'bale', 'crate'], wall: ['vine'], accent: 'moss', hue: '#e4483c', density: 0.17 },
    { props: ['cairn', 'mound', 'cairn'], wall: ['stain'], accent: 'dust', hue: '#e4c04c', density: 0.13 },
    { props: ['reeds', 'railing', 'cairn'], wall: ['vine', 'stain'], accent: 'wet', hue: '#64b87c', density: 0.16 },
    { props: ['barrel', 'crate', 'pot'], wall: ['plaque', 'banner'], hue: '#2ca098', hue2: '#f4b43c', density: 0.17 },
    { props: ['bench', 'planter', 'bollard'], wall: ['poster', 'stain'], hue: '#f49cb4', hue2: '#e8e0cc', density: 0.15 },
  ],
  // Bern: cobbled street with geranium boxes -> arcade barrels and lamps -> minster terrace benches -> mossy quay -> bear park rails -> rose garden
  bern: [
    { props: ['planter', 'bench', 'planter'], wall: ['banner', 'plaque', 'bracket'], hue: '#e8443a', hue2: '#f4c84c', density: 0.16 },
    { props: ['barrel', 'crate', 'lantern'], wall: ['poster', 'bracket', 'stain'], accent: 'wet', hue: '#c8783c', density: 0.16 },
    { props: ['bench', 'lantern', 'railing'], wall: ['plaque', 'vine'], hue: '#8cac78', density: 0.12 },
    { props: ['bollard', 'reeds', 'cairn'], wall: ['vine', 'stain'], accent: 'moss', hue: '#54b8b0', density: 0.14 },
    { props: ['railing', 'mound', 'bale'], wall: ['vine'], accent: 'moss', hue: '#d8a04c', density: 0.16 },
    { props: ['planter', 'bench', 'planter', 'railing'], wall: ['vine', 'plaque'], hue: '#f0789c', hue2: '#fff0f0', density: 0.2 },
  ],
  // Oslo: pier bollards and barrels -> rampart lanterns -> bare opera rails -> mill crates -> park benches and cairns -> cabin lanterns and sacks
  oslo: [
    { props: ['bollard', 'barrel', 'crate'], wall: ['bracket', 'poster'], accent: 'wet', hue: '#e4483c', hue2: '#3c7ca8', density: 0.16 },
    { props: ['lantern', 'barrel', 'planter'], wall: ['banner', 'plaque'], accent: 'moss', hue: '#c8383c', density: 0.1 },
    { props: ['railing', 'bench'], wall: ['poster'], hue: '#6c8cc4', density: 0.08, wallDensity: 0.05 },
    { props: ['crate', 'sack', 'barrel'], wall: ['bracket', 'stain', 'poster'], accent: 'rust', hue: '#f0b44c', density: 0.16 },
    { props: ['bench', 'mound', 'cairn'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#8cb088', density: 0.14 },
    { props: ['lantern', 'sack', 'mound'], wall: ['bracket', 'banner'], hue: '#d84438', hue2: '#f4e8d8', density: 0.17 },
  ],
  // Los Angeles: beach rails and sand drifts -> court benches, prints -> film lot crates and lamps -> bare hall, banners -> tar pit cairns -> hill cairns and reeds
  losangeles: [
    { props: ['railing', 'planter', 'bench'], wall: ['poster', 'poster', 'plaque'], accent: 'dust', hue: '#ff7a5c', hue2: '#f4e0c0', density: 0.14 },
    { props: ['bench', 'railing', 'barrel'], wall: ['poster', 'banner'], accent: 'dust', hue: '#f6a02e', density: 0.13 },
    { props: ['crate', 'lantern', 'crate', 'barrel'], wall: ['poster', 'bracket'], hue: '#d8405c', density: 0.18 },
    { props: ['bench', 'railing'], wall: ['banner', 'plaque'], hue: '#f8c03c', density: 0.07 },
    { props: ['cairn', 'mound', 'railing'], wall: ['stain', 'stain'], accent: 'dust', hue: '#d8b070', density: 0.13 },
    { props: ['reeds', 'cairn', 'bench'], wall: ['vine', 'stain'], accent: 'dust', hue: '#f0c860', density: 0.16 },
  ],
  // Montreal: quay bollards and barrels -> rink benches -> metro lamps, prints -> planters on the cubes -> firewood cairns, reeds -> hall rails and banners
  montreal: [
    { props: ['bollard', 'barrel', 'crate'], wall: ['plaque', 'bracket'], hue: '#4a84b8', density: 0.14 },
    { props: ['bench', 'lantern', 'railing'], wall: ['poster'], accent: 'wet', hue: '#d8a02e', density: 0.1 },
    { props: ['bench', 'planter', 'lantern'], wall: ['poster', 'poster', 'plaque'], hue: '#3aa8a0', density: 0.12 },
    { props: ['planter', 'railing', 'pot'], wall: ['stain', 'vine'], hue: '#c8503c', hue2: '#7c8898', density: 0.13 },
    { props: ['cairn', 'reeds', 'bale'], wall: ['stain', 'vine'], accent: 'moss', hue: '#d8603a', density: 0.15 },
    { props: ['railing', 'bench'], wall: ['banner', 'banner', 'plaque'], hue: '#f0c040', density: 0.08 },
  ],
  // Chongqing: lantern houses -> pier barrels and rope posts -> balcony pots -> yard benches -> kitchen sacks and jars -> stair pots, ferns
  chongqing: [
    { props: ['paperLamp', 'pot', 'lantern'], wall: ['banner', 'bracket'], hue: '#f04a2c', hue2: '#a85c34', density: 0.18 },
    { props: ['bollard', 'barrel', 'railing'], wall: ['stain', 'plaque'], accent: 'rust', hue: '#e8a040', density: 0.13 },
    { props: ['pot', 'planter', 'crate'], wall: ['vine', 'stain', 'poster'], accent: 'wet', hue: '#6cb050', hue2: '#c0643c', density: 0.16 },
    { props: ['bench', 'planter'], wall: ['poster', 'vine'], accent: 'moss', hue: '#f05a3c', density: 0.12 },
    { props: ['sack', 'barrel', 'crate', 'sack'], wall: ['banner', 'bracket'], accent: 'wet', hue: '#e03c28', density: 0.2 },
    { props: ['pot', 'reeds', 'lantern', 'pot'], wall: ['vine', 'vine', 'plaque'], accent: 'moss', hue: '#f0a03c', hue2: '#8c6a54', density: 0.19 },
  ],
  // Yogyakarta: street lamps and flower pots -> bare palace yard -> water palace ivy -> dye barrels and cloth -> temple cairns -> ash mounds
  yogyakarta: [
    { props: ['lantern', 'planter', 'crate'], wall: ['poster', 'banner'], accent: 'dust', hue: '#e85a4a', hue2: '#4a7a6a', density: 0.18 },
    { props: ['pot', 'lantern'], wall: ['plaque', 'bracket'], accent: 'dust', hue: '#f0b83c', hue2: '#3c7c60', density: 0.1 },
    { props: ['pot', 'reeds', 'cairn'], wall: ['vine', 'stain', 'vine'], accent: 'wet', hue: '#f08aa8', hue2: '#a86850', density: 0.16 },
    { props: ['barrel', 'pot', 'sack', 'barrel'], wall: ['banner', 'banner'], accent: 'wet', hue: '#3a5ca8', hue2: '#7a4a34', density: 0.2 },
    { props: ['cairn', 'bench'], wall: ['stain', 'vine'], accent: 'moss', hue: '#c8b890', density: 0.08 },
    { props: ['mound', 'cairn', 'mound'], wall: ['stain'], accent: 'dust', hue: '#f07a3c', density: 0.15 },
  ],
  // Kuala Lumpur: lawn planters and lamps -> market sacks, paper lamps -> lane benches -> bridge rails -> jungle reeds -> cave offerings and lamps
  kualalumpur: [
    { props: ['planter', 'lantern', 'bench'], wall: ['plaque', 'banner'], accent: 'moss', hue: '#f8c83c', density: 0.15 },
    { props: ['paperLamp', 'sack', 'crate', 'pot'], wall: ['banner', 'poster'], accent: 'wet', hue: '#e84040', hue2: '#3c8c84', density: 0.21 },
    { props: ['bench', 'railing'], wall: ['poster', 'plaque'], hue: '#f0588c', density: 0.08 },
    { props: ['railing', 'bollard'], wall: ['plaque'], accent: 'wet', hue: '#5cb8e8', density: 0.1 },
    { props: ['reeds', 'mound', 'reeds'], wall: ['vine', 'vine'], accent: 'moss', hue: '#f0703c', density: 0.2 },
    { props: ['pot', 'lantern', 'cairn'], wall: ['stain', 'vine'], accent: 'wet', hue: '#f8a83c', hue2: '#c86a3c', density: 0.14 },
  ],
  // Pisa: river bollards and flower pots -> bookshop crates and lanterns -> square benches and banners -> garden pots, ivy -> bare holy stone -> tower rails
  pisa: [
    { props: ['bollard', 'pot', 'bench'], wall: ['plaque', 'stain'], accent: 'wet', hue: '#3f78a8', density: 0.12 },
    { props: ['crate', 'lantern', 'sack', 'pot'], wall: ['poster', 'bracket', 'banner'], accent: 'dust', hue: '#b8443a', density: 0.16 },
    { props: ['lantern', 'bench', 'planter'], wall: ['banner', 'plaque', 'bracket'], hue: '#a83c4c', density: 0.14 },
    { props: ['pot', 'planter', 'reeds', 'pot'], wall: ['vine', 'vine'], accent: 'moss', hue: '#c85a8a', hue2: '#c8764c', density: 0.22 },
    { props: ['lantern', 'planter'], wall: ['plaque', 'stain'], accent: 'moss', hue: '#4e8a78', density: 0.08 },
    { props: ['railing', 'bollard', 'crate'], wall: ['bracket', 'plaque'], accent: 'dust', hue: '#d8a040', density: 0.12 },
  ],
  // Geneva: jetty bollards and rails -> flower boxes and benches -> workshop crates -> nave lamps and benches -> park pots and ivy -> tunnel rails and drums
  cenevre: [
    { props: ['bollard', 'railing', 'barrel'], wall: ['plaque', 'stain'], accent: 'wet', hue: '#4a90c0', density: 0.12 },
    { props: ['planter', 'bench', 'planter', 'pot'], wall: ['vine'], accent: 'moss', hue: '#e04a68', hue2: '#a87850', density: 0.2 },
    { props: ['crate', 'bollard'], wall: ['plaque', 'bracket'], hue: '#e0a83c', density: 0.1 },
    { props: ['bench', 'lantern'], wall: ['banner', 'plaque'], hue: '#8a4a62', density: 0.09 },
    { props: ['bench', 'pot', 'planter'], wall: ['vine', 'vine', 'plaque'], accent: 'moss', hue: '#c8444a', density: 0.14 },
    { props: ['railing', 'barrel', 'bollard'], wall: ['poster', 'plaque'], hue: '#e88a34', hue2: '#3470b8', density: 0.12 },
  ],
  // Nuremberg: old town lamps and planters -> toy crates -> workshop barrels and brackets -> yard barrels, sacks, signs -> prints on the walls ->
  // bare castle stone -> market crates, sacks and lanterns
  nurnberg: [
    { props: ['lantern', 'planter', 'bench'], wall: ['bracket', 'plaque'], hue: '#c8443c', hue2: '#7a4a44', density: 0.13 },
    { props: ['crate', 'sack'], wall: ['poster', 'poster', 'banner'], hue: '#4a80b0', density: 0.1 },
    { props: ['crate', 'barrel', 'lantern'], wall: ['plaque', 'bracket'], accent: 'dust', hue: '#e0ac4c', density: 0.1 },
    { props: ['barrel', 'crate', 'sack', 'lantern'], wall: ['bracket', 'vine'], hue: '#4a8464', density: 0.15 },
    { props: ['pot', 'bench'], wall: ['poster', 'plaque', 'poster'], hue: '#8c5a3c', hue2: '#a8644c', density: 0.09 },
    { props: ['lantern', 'bollard', 'barrel'], wall: ['banner', 'stain'], accent: 'moss', hue: '#c89c3c', density: 0.1 },
    { props: ['crate', 'sack', 'lantern', 'barrel'], wall: ['banner', 'bracket'], hue: '#d04840', density: 0.16 },
  ],
  // Houston: visitor centre benches and steel bollards under mission posters; later parts follow the pools until its map is drawn
  // Houston: pad crates and lamps -> pool rails and benches -> tunnel planters, bins, posters -> bayou reeds and cairns -> a bare chapel, one
  // bench -> dock barrels, bollards, crates -> pier rails, bollards, nets in sacks
  houston: [
    { props: ['crate', 'lantern', 'bollard'], wall: ['plaque', 'bracket'], hue: '#f0803a', hue2: '#4a5a88', density: 0.11 },
    { props: ['railing', 'bench', 'railing'], wall: ['plaque', 'bracket'], accent: 'wet', hue: '#f4c040', hue2: '#3c78b0', density: 0.12 },
    { props: ['planter', 'bench', 'lantern'], wall: ['poster', 'plaque', 'bracket'], hue: '#d89c44', hue2: '#5c4458', density: 0.16 },
    { props: ['reeds', 'cairn', 'reeds'], wall: ['vine', 'stain'], accent: 'moss', hue: '#e8c060', density: 0.24 },
    { props: ['bench'], wall: [], hue: '#b89ac0', density: 0.05 },
    { props: ['barrel', 'bollard', 'crate'], wall: ['plaque', 'stain'], accent: 'rust', hue: '#e07038', hue2: '#4c80a0', density: 0.16 },
    { props: ['bollard', 'railing', 'sack', 'barrel'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#48a0a8', hue2: '#c8785c', density: 0.16 },
  ],
  // Uyuni: raked salt heaps, cairns and sacks of salt, nothing green
  // Uyuni: raked salt and sacks -> hotel benches, jars, woven hangings -> scrap barrels, crates -> bare salt with a few cairns -> cactus pots of
  // the island, cairns -> cave rubble, lanterns -> lagoon reeds, borax heaps
  uyuni: [
    { props: ['mound', 'sack', 'mound', 'crate'], wall: ['stain', 'plaque'], accent: 'dust', hue: '#e0405c', hue2: '#f4ecf0', density: 0.18 },
    { props: ['bench', 'pot', 'lantern'], wall: ['banner', 'bracket'], hue: '#c83a5c', hue2: '#3a8ca8', density: 0.14 },
    { props: ['barrel', 'crate', 'railing'], wall: ['stain', 'plaque'], accent: 'rust', hue: '#d8743c', hue2: '#6a4a52', density: 0.15 },
    { props: ['cairn', 'mound'], wall: ['stain'], hue: '#5c8cd0', hue2: '#f4f0f8', density: 0.07 },
    { props: ['cairn', 'reeds', 'cairn', 'planter'], wall: ['stain', 'vine'], accent: 'dust', hue: '#f0c850', hue2: '#8c6a58', density: 0.18 },
    { props: ['lantern', 'cairn', 'sack'], wall: ['bracket', 'stain'], accent: 'rust', hue: '#f0a040', hue2: '#8a4030', density: 0.12 },
    { props: ['reeds', 'mound', 'reeds'], wall: ['stain'], accent: 'wet', hue: '#f07a94', hue2: '#f8f0ec', density: 0.18 },
  ],
  // Baku: seafront planters and jars, no moss in the wind; Xi'an: jars and grain sacks under banners; Kanazawa: buckets and lanterns by snowed
  // walls; Dunhuang: caravan sacks, jars and lamps (one look each until the road maps are drawn)
  // Baku: boulevard rails and planters -> a hushed museum -> Old City carpets, pots, sacks -> the tower's lanterns -> fire bowls and dust ->
  // steppe grass, cairns, mud mounds -> glass-tower lamps and rails
  baku: [
    { props: ['railing', 'planter', 'bollard', 'bench'], wall: ['bracket', 'stain'], accent: 'wet', hue: '#12a0a8', hue2: '#c8603c', density: 0.14 },
    { props: ['lantern', 'bench'], wall: ['plaque'], hue: '#d8a848', density: 0.07 },
    { props: ['pot', 'sack', 'planter', 'bale'], wall: ['banner', 'bracket', 'banner'], accent: 'dust', hue: '#c03c38', hue2: '#1c8c98', density: 0.18, wallDensity: 0.07 },
    { props: ['lantern', 'pot'], wall: ['bracket', 'plaque'], hue: '#e8b050', hue2: '#8c6c5c', density: 0.1 },
    { props: ['pot', 'cairn', 'lantern'], wall: ['bracket', 'stain'], accent: 'dust', hue: '#f08a34', hue2: '#7c4038', density: 0.12 },
    { props: ['mound', 'cairn', 'reeds'], wall: ['stain'], accent: 'dust', hue: '#d0a860', density: 0.2 },
    { props: ['bollard', 'railing', 'lantern'], wall: ['bracket', 'plaque'], hue: '#f08a34', hue2: '#2c5c7c', density: 0.12 },
  ],
  // Xi'an: guard crates and lanterns -> paper lamps, planters under tower banners -> market sacks, crates, barrels -> temple planters and
  // stone lamps -> dig finds: jars, rubble, planks -> palace lanterns
  sian: [
    { props: ['crate', 'lantern', 'barrel'], wall: ['banner', 'plaque'], accent: 'dust', hue: '#d8402c', hue2: '#6a6470', density: 0.13 },
    { props: ['paperLamp', 'planter', 'bench'], wall: ['banner', 'bracket'], hue: '#f0b440', hue2: '#3a7a5c', density: 0.14 },
    { props: ['sack', 'crate', 'barrel', 'paperLamp', 'pot'], wall: ['poster', 'banner', 'bracket'], accent: 'wet', hue: '#2e8a7a', hue2: '#c8643c', density: 0.2 },
    { props: ['planter', 'pot', 'bench'], wall: ['plaque', 'vine'], accent: 'moss', hue: '#f4c03c', hue2: '#8a5a44', density: 0.13 },
    { props: ['pot', 'cairn', 'mound', 'sack'], wall: ['stain', 'plaque'], accent: 'dust', hue: '#c87a4c', hue2: '#a45c3c', density: 0.14 },
    { props: ['lantern', 'railing', 'pot'], wall: ['banner', 'plaque'], hue: '#a8342c', hue2: '#b88444', density: 0.1 },
  ],
  // Kanazawa: station lamps and rails -> market barrels and crates on wet floor -> a quiet gold workshop -> garden stones and reeds -> castle
  // lanterns -> straw bales and pots by the earth walls -> temple candles; the museum square stays bare
  kanazawa: [
    { props: ['bench', 'lantern', 'bollard'], wall: ['bracket'], hue: '#e0ae3c', hue2: '#5c7490', density: 0.1 },
    { props: ['crate', 'barrel', 'crate', 'sack'], wall: ['poster', 'bracket'], accent: 'wet', hue: '#d8584c', hue2: '#4c7c98', density: 0.18 },
    { props: ['lantern', 'bench', 'pot'], wall: ['banner', 'bracket'], hue: '#e0ae3c', hue2: '#8c4038', density: 0.09 },
    { props: ['cairn', 'reeds', 'lantern'], wall: ['vine'], accent: 'moss', hue: '#d8b468', density: 0.18 },
    { props: ['lantern', 'bollard', 'mound'], wall: ['bracket', 'stain'], hue: '#d8dce4', hue2: '#5c6c80', density: 0.1 },
    { props: ['bale', 'pot', 'bale', 'barrel'], wall: ['bracket', 'stain'], hue: '#d8b468', hue2: '#7c5448', density: 0.18 },
    { props: ['lantern', 'bench'], wall: ['plaque', 'bracket'], hue: '#e8b850', density: 0.07 },
  ],
  // Dunhuang: garrison sacks and jars -> loose stones in the Yardang -> bare sand with a few caravan bales -> reeds and wet stones by the lake ->
  // restorers' paint pots under paper lamps -> crates and lamps of the library -> a bare corridor under the painted ceiling
  dunhuang: [
    { props: ['sack', 'pot', 'barrel'], wall: ['banner', 'stain'], accent: 'dust', hue: '#2cb09a', hue2: '#7c5448', density: 0.12 },
    { props: ['cairn'], wall: ['stain'], accent: 'dust', hue: '#e8a868', density: 0.1 },
    { props: ['bale', 'mound', 'sack'], wall: ['stain'], accent: 'dust', hue: '#c84438', hue2: '#6c5c94', density: 0.1 },
    { props: ['reeds', 'reeds', 'cairn'], wall: ['vine'], accent: 'moss', hue: '#b8b468', density: 0.24 },
    { props: ['pot', 'paperLamp', 'planter'], wall: ['bracket'], hue: '#f0b448', hue2: '#3f7c84', density: 0.11 },
    { props: ['crate', 'lantern', 'pot'], wall: ['plaque', 'bracket'], hue: '#f0c070', hue2: '#4c7078', density: 0.1 },
    { props: ['lantern', 'pot'], hue: '#f0c468', hue2: '#4c64a8', density: 0.06 },
  ],
  // Nazca: viewpoint cairns and benches -> stones only on the drawings -> well reeds and jars, damp moss -> adobe jars and grain sacks ->
  // cairns by the spider -> sand mounds on Cerro Blanco -> fuel drums and crates at the airstrip
  nazca: [
    { props: ['cairn', 'bench', 'pot'], wall: ['plaque', 'poster'], accent: 'dust', hue: '#d8503a', hue2: '#9a4a34', density: 0.12 },
    { props: ['cairn'], wall: ['stain'], accent: 'dust', hue: '#e8b060', density: 0.08 },
    { props: ['reeds', 'pot', 'cairn'], wall: ['stain', 'vine'], accent: 'moss', hue: '#5a9a7c', hue2: '#a8583c', density: 0.2 },
    { props: ['pot', 'sack', 'crate'], wall: ['banner', 'stain'], accent: 'dust', hue: '#c8402e', hue2: '#8a3a2c', density: 0.16 },
    { props: ['cairn', 'mound'], wall: ['plaque', 'stain'], accent: 'dust', hue: '#b85a7a', density: 0.1 },
    { props: ['mound', 'cairn'], wall: ['stain'], accent: 'dust', hue: '#e8c070', density: 0.14 },
    { props: ['barrel', 'crate', 'bollard'], wall: ['poster', 'plaque', 'bracket'], accent: 'rust', hue: '#e86a34', hue2: '#3f78a0', density: 0.16 },
  ],
  // Floransa: Signoria's marble blocks and stall crates -> Ponte Vecchio's goldsmith lanterns and wet planks -> the Uffizi's benches and frames -> Boboli's mossy planters and mounds -> the Duomo scaffold's barrels and dust -> the Vasari corridor's lamps and portraits
  floransa: [
    { props: ['crate', 'sack', 'bollard', 'cairn'], wall: ['plaque', 'poster'], accent: 'dust', hue: '#e8e4dc' },
    { props: ['lantern', 'crate', 'pot'], wall: ['bracket', 'banner'], accent: 'wet', hue: '#d8a040' },
    { props: ['bench', 'planter', 'lantern'], wall: ['plaque', 'banner'], hue: '#8a929c' },
    { props: ['planter', 'pot', 'bench', 'mound'], wall: ['vine', 'stain'], accent: 'moss', hue: '#4a8a50' },
    { props: ['crate', 'barrel', 'lantern'], wall: ['bracket', 'stain'], accent: 'dust', hue: '#c8643c' },
    { props: ['lantern', 'bench', 'railing'], wall: ['plaque', 'poster'], hue: '#b89a6a', density: 0.1 },
  ],
  // Salzburg: Getreidegasse's guild-sign brackets and lamps -> Mirabell's hedge and flower beds -> the fortress railway's battlement lanterns and rust -> the salt mine's barrels and wet crystal -> Residenzplatz's gilded bell-tower benches -> Untersberg's snow mounds
  salzburg: [
    { props: ['lantern', 'pot', 'bench'], wall: ['bracket', 'banner', 'plaque'], hue: '#e8c458' },
    { props: ['planter', 'pot', 'bench', 'mound'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#e0506a' },
    { props: ['lantern', 'railing', 'bollard'], wall: ['banner', 'bracket'], accent: 'rust', hue: '#a8402e' },
    { props: ['barrel', 'crate', 'cairn', 'lantern'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#e0a8b0' },
    { props: ['bench', 'lantern', 'railing'], wall: ['banner', 'plaque'], hue: '#d8b04a' },
    { props: ['mound', 'cairn', 'bollard'], wall: ['stain'], accent: 'wet', hue: '#9ccbe4', density: 0.2 },
  ],
  // Bergen: Fisketorget's crates and wet bollards -> Bryggen's rain barrels and lanterns -> Bergenhus's banners and benches -> Floyen's mossy troll cairns -> Ulriken's snow mounds -> Troldsalen's glowing crystal cairns
  bergen: [
    { props: ['crate', 'barrel', 'bollard', 'sack'], wall: ['stain', 'banner'], accent: 'wet', hue: '#6a8aa4', density: 0.2 },
    { props: ['barrel', 'lantern', 'crate'], wall: ['bracket', 'plaque', 'stain'], accent: 'wet', hue: '#c8382c' },
    { props: ['lantern', 'bollard', 'bench'], wall: ['banner', 'bracket'], hue: '#a82e2a' },
    { props: ['cairn', 'bench', 'railing', 'planter'], wall: ['vine', 'stain'], accent: 'moss', hue: '#5c8a58' },
    { props: ['mound', 'cairn', 'bollard'], wall: ['stain'], accent: 'wet', hue: '#b4d0e4', density: 0.2 },
    { props: ['cairn', 'lantern', 'reeds'], wall: ['stain', 'vine'], accent: 'wet', hue: '#a88ce0', density: 0.14 },
  ],
  // Dubrovnik: Stradun's lamps -> Luža's benches and planters -> the rampart's crates and moss -> the harbour's barrels and rust -> the slope's cairns and dust
  dubrovnik: [
    { props: ['lantern', 'planter', 'bench'], wall: ['plaque', 'bracket'], hue: '#c8743c' },
    { props: ['bench', 'planter', 'bollard'], wall: ['plaque', 'poster'], accent: 'wet', hue: '#d8a84a' },
    { props: ['crate', 'barrel', 'cairn'], wall: ['stain', 'vine'], accent: 'moss', density: 0.12 },
    { props: ['barrel', 'bollard', 'sack', 'railing'], wall: ['stain', 'banner'], accent: 'rust', hue: '#3e6aa8' },
    { props: ['cairn', 'reeds', 'bale'], wall: ['stain'], accent: 'dust', hue: '#c8a45a' },
  ],
  // Porto: Ribeira's barrels and bollards -> Clérigos' lanterns and planters -> Sao Bento's station benches -> Dom Luis I's rusty railings
  // -> Gaia's wine barrels and sacks -> Foz's windblown bollards and reeds
  porto: [
    { props: ['barrel', 'bollard', 'crate'], wall: ['plaque', 'bracket', 'stain'], accent: 'wet', hue: '#2f62b4' },
    { props: ['lantern', 'planter', 'bench'], wall: ['plaque', 'banner'], hue: '#a8483a', hue2: '#c0603a' },
    { props: ['bench', 'planter', 'railing'], wall: ['poster', 'plaque'], hue: '#2f62b4', density: 0.12 },
    { props: ['railing', 'bollard', 'crate'], wall: ['stain', 'bracket'], accent: 'rust', hue: '#7a8290' },
    { props: ['barrel', 'sack', 'crate'], wall: ['stain', 'vine'], accent: 'moss', hue: '#8a1a34', density: 0.2 },
    { props: ['bollard', 'reeds', 'cairn'], wall: ['stain', 'banner'], accent: 'wet', hue: '#d8564a' },
  ],
  // Oaxaca: the market's crates, sacks and papel picado -> the cacao mill's metate barrels and wheel brackets, cocoa moss -> the workshop's paint pots -> Hierve el Agua's wet cairns and reeds -> the palenque's tahona sacks, pots and agave bales -> Monte Albán's carved plaques and stepped cairns
  oaxaca: [
    { props: ['crate', 'sack', 'pot', 'lantern'], wall: ['poster', 'banner'], hue: '#e8403a' },
    { props: ['barrel', 'sack', 'crate', 'pot'], wall: ['bracket', 'stain'], accent: 'moss', hue: '#6a4a34' },
    { props: ['pot', 'planter', 'lantern', 'crate'], wall: ['poster', 'banner', 'plaque'], hue: '#f4c030', hue2: '#d8567e' },
    { props: ['reeds', 'cairn', 'mound', 'planter'], wall: ['stain', 'vine'], accent: 'wet', hue: '#4aa0a0', density: 0.2 },
    { props: ['bale', 'barrel', 'sack', 'pot'], wall: ['stain', 'bracket'], accent: 'dust', hue: '#b8502e' },
    { props: ['cairn', 'mound', 'bollard'], wall: ['plaque', 'stain'], accent: 'dust', hue: '#cfc7a8', density: 0.14 },
  ],
  // Vancouver: Gastown's lamps and benches -> the docks' bollards, crates and wet planks -> the gorge's moss and railings -> the booms' log piles and rust -> Grouse's snow mounds -> Stanley Park's ferns and benches
  vancouver: [
    { props: ['lantern', 'bench', 'bollard', 'planter'], wall: ['poster', 'bracket'], accent: 'wet', hue: '#c8402e' },
    { props: ['bollard', 'crate', 'barrel', 'railing'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#7a6a58' },
    { props: ['railing', 'cairn', 'reeds'], wall: ['vine', 'stain'], accent: 'moss', hue: '#4a7a5a' },
    { props: ['bollard', 'crate', 'cairn'], wall: ['stain'], accent: 'rust', hue: '#8a5e38' },
    { props: ['mound', 'cairn', 'bollard'], wall: ['stain'], accent: 'wet', hue: '#d8ecf6', density: 0.2 },
    { props: ['bench', 'reeds', 'lantern', 'mound'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#4a6a3c' },
  ],
  // Shanghai: the Bund's lamps and benches -> the site's barrels, crates and rust -> lilong paper lamps, pots and crates -> the Pearl's railings and lanterns -> Yu Garden's rocks, reeds and moss -> maglev bollards and railings
  sanghay: [
    { props: ['lantern', 'bench', 'bollard', 'railing'], wall: ['poster', 'bracket'], accent: 'wet', hue: '#e8305a' },
    { props: ['barrel', 'crate', 'bollard'], wall: ['stain', 'bracket'], accent: 'rust', hue: '#e8a43a' },
    { props: ['paperLamp', 'pot', 'planter', 'crate'], wall: ['vine', 'stain', 'bracket'], hue: '#d8302e' },
    { props: ['railing', 'planter', 'lantern'], wall: ['stain', 'bracket'], hue: '#c88aaa', density: 0.14 },
    { props: ['cairn', 'pot', 'reeds', 'bench'], wall: ['vine', 'stain'], accent: 'moss', hue: '#3aa088' },
    { props: ['bollard', 'railing', 'crate'], wall: ['stain', 'bracket'], hue: '#6a9ad0', density: 0.12 },
  ],
  // Dubai: Bastakiya's pots and palms in planters -> the Creek's bollards and barrels -> Deira's spice sacks, pots and barrels -> the Frame's dry park -> the Burj promenade's benches and railings
  dubai: [
    { props: ['pot', 'planter', 'bench'], wall: ['bracket', 'stain'], accent: 'dust', hue: '#3a9aa4' },
    { props: ['bollard', 'barrel', 'railing'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#4a86a8' },
    { props: ['sack', 'pot', 'barrel'], wall: ['bracket', 'stain'], accent: 'dust', hue: '#d8742e' },
    { props: ['cairn', 'reeds', 'mound'], wall: ['stain'], accent: 'dust', hue: '#c8a45a', density: 0.13 },
    { props: ['bench', 'railing', 'planter', 'bollard'], wall: ['stain', 'bracket'], accent: 'wet', hue: '#8ab4c8', density: 0.14 },
  ],
  // Varanasi: Assi's pots and lamps -> the boat crossing's bollards and reeds -> the gali's paper lamps and planters -> the weavers' bales and sacks -> the kite roofs' barrels and bales -> the ceremony's lamps and railings
  varanasi: [
    { props: ['pot', 'lantern', 'bench', 'mound'], wall: ['plaque', 'stain'], accent: 'wet', hue: '#f08a1e' },
    { props: ['bollard', 'reeds', 'crate'], wall: ['stain', 'vine'], accent: 'wet', hue: '#4aa0a0', density: 0.2 },
    { props: ['pot', 'paperLamp', 'planter', 'crate'], wall: ['poster', 'banner', 'bracket'], hue: '#d8708a' },
    { props: ['bale', 'sack', 'barrel'], wall: ['banner', 'poster'], accent: 'dust', hue: '#e8a43a' },
    { props: ['barrel', 'pot', 'bale'], wall: ['bracket', 'stain'], accent: 'dust', hue: '#48a6a0' },
    { props: ['lantern', 'pot', 'bollard', 'railing'], wall: ['plaque', 'banner'], hue: '#f4b830', density: 0.2 },
  ],
  // Taipei: the market's crates, paper lamps and stools -> the tea terraces' planters -> Jiufen's paper lamps and lanterns -> the atrium's bollards and railings -> the damper hall's steel -> the wharf's bollards and crates
  taipei: [
    { props: ['crate', 'paperLamp', 'barrel', 'bench'], wall: ['poster', 'bracket'], accent: 'wet', hue: '#e8305a' },
    { props: ['planter', 'bollard', 'lantern'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#4a8a4a' },
    { props: ['paperLamp', 'lantern', 'crate'], wall: ['banner', 'bracket'], accent: 'wet', hue: '#d8302e' },
    { props: ['bollard', 'railing', 'planter'], wall: ['plaque', 'poster'], hue: '#d8b050', density: 0.12 },
    { props: ['bollard', 'railing', 'barrel'], wall: ['plaque', 'bracket'], accent: 'rust', hue: '#d4a838', density: 0.14 },
    { props: ['bollard', 'crate', 'barrel', 'railing'], wall: ['stain', 'poster'], accent: 'wet', hue: '#7a6a58' },
  ],
  // Brussels: guild flags, flower tubs -> gallery lamps and chocolate crates -> tulip beds and vines -> posters on the comic wall -> flea-market junk -> Atomium's rails and plaques
  bruksel: [
    { props: ['lantern', 'planter', 'bollard'], wall: ['banner', 'bracket', 'plaque'], accent: 'wet', hue: '#e2513e' },
    { props: ['planter', 'crate', 'bench'], wall: ['plaque', 'poster', 'bracket'], hue: '#7a4a30', hue2: '#d8a24a' },
    { props: ['planter', 'pot', 'bench', 'railing'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#f07a92' },
    { props: ['bollard', 'crate'], wall: ['poster'], hue: '#4a62a8', density: 0.1, wallDensity: 0.09 },
    { props: ['crate', 'barrel', 'sack', 'pot'], wall: ['poster', 'banner', 'stain'], accent: 'dust', hue: '#c8743c', density: 0.22 },
    { props: ['railing', 'bollard', 'bench'], wall: ['plaque', 'bracket'], hue: '#8ac8e8', density: 0.12 },
  ],
  // Kito: geranium pots and lamps -> candle lamps, sacks -> stone cairns and bell-tower rails -> reeds and benches of the hill -> páramo straw bales and cairns -> cacao sacks at the line
  kito: [
    { props: ['pot', 'planter', 'lantern'], wall: ['bracket', 'vine', 'plaque'], hue: '#e23e34', hue2: '#c86a3c' },
    { props: ['lantern', 'sack', 'barrel', 'bench'], wall: ['bracket', 'plaque', 'stain'], hue: '#e0a43a' },
    { props: ['bollard', 'railing', 'lantern'], wall: ['plaque', 'stain'], accent: 'moss', hue: '#5c7ab8', density: 0.12 },
    { props: ['bench', 'reeds', 'pot', 'cairn'], wall: ['vine', 'stain'], accent: 'moss', hue: '#e88a2e' },
    { props: ['bale', 'cairn', 'reeds'], wall: ['stain'], accent: 'wet', hue: '#d4b45c', density: 0.2 },
    { props: ['sack', 'bollard', 'crate', 'planter'], wall: ['plaque', 'poster'], accent: 'dust', hue: '#7a4a2a' },
  ],
  // Zurich: platform benches and luggage -> vault crates and brass plaques -> flower boxes and lime benches -> cloth sacks and quay bollards -> terrace planters and rails -> snow mounds and cairns
  zurih: [
    { props: ['bench', 'crate', 'bollard'], wall: ['plaque', 'poster'], hue: '#2f6cb4', density: 0.12 },
    { props: ['crate', 'bollard'], wall: ['plaque', 'bracket'], hue: '#e0a83c', density: 0.1 },
    { props: ['planter', 'pot', 'bench', 'lantern'], wall: ['vine', 'bracket', 'banner'], accent: 'moss', hue: '#e0504a', hue2: '#a87850' },
    { props: ['sack', 'barrel', 'bollard', 'crate'], wall: ['banner', 'plaque', 'stain'], accent: 'wet', hue: '#3470b4', density: 0.2 },
    { props: ['planter', 'railing', 'bench'], wall: ['plaque', 'vine'], hue: '#c83c34', density: 0.12 },
    { props: ['mound', 'cairn', 'bench', 'railing'], wall: ['stain'], accent: 'wet', hue: '#e8b83c' },
  ],
  // Toronto: market crates and pots -> roadwork barrels and rails -> bare benches and posters -> oak barrels and sacks -> castle lamps and planters -> tower rails
  toronto: [
    { props: ['crate', 'pot', 'planter', 'sack'], wall: ['poster', 'banner', 'bracket'], accent: 'dust', hue: '#38a8a0', hue2: '#7c5a96', density: 0.2 },
    { props: ['barrel', 'railing', 'bollard'], wall: ['poster', 'stain'], accent: 'rust', hue: '#e87a2e' },
    { props: ['bench', 'planter'], wall: ['poster', 'plaque'], hue: '#d8443a', density: 0.1 },
    { props: ['barrel', 'crate', 'barrel', 'sack'], wall: ['bracket', 'plaque', 'stain'], accent: 'rust', hue: '#c8743c', density: 0.22 },
    { props: ['lantern', 'planter', 'bench'], wall: ['banner', 'bracket', 'vine'], accent: 'moss', hue: '#8a3a44', density: 0.12 },
    { props: ['railing', 'bollard', 'bench'], wall: ['plaque'], hue: '#e8564a', density: 0.12 },
  ],
  // La Paz: herb sacks and pots -> candle lamps and carved plaques -> bare station rails -> market bales and crates under tarps -> clay cairns -> ferns and stones
  lapaz: [
    { props: ['sack', 'pot', 'bale', 'lantern'], wall: ['banner', 'poster', 'bracket'], accent: 'dust', hue: '#ec4a86', hue2: '#c8643c', density: 0.2 },
    { props: ['lantern', 'planter', 'bench'], wall: ['plaque', 'banner', 'bracket'], hue: '#e8b03a', density: 0.12 },
    { props: ['railing', 'bollard'], wall: ['plaque'], hue: '#e03a3e', density: 0.12 },
    { props: ['bale', 'crate', 'barrel', 'sack'], wall: ['poster', 'banner', 'stain'], accent: 'dust', hue: '#2f6cc0', density: 0.24 },
    { props: ['cairn', 'mound', 'reeds'], wall: ['stain'], accent: 'dust', hue: '#c8a06a', density: 0.18 },
    { props: ['reeds', 'cairn', 'pot'], wall: ['vine', 'stain'], accent: 'moss', hue: '#e86aa0', density: 0.24 },
  ],
  // Ulan Batur: square planters and rails -> temple lamps and pots -> cairns under snow -> hay, saddles' crates and flags -> grass and cairns -> sand mounds
  ulanbator: [
    { props: ['bollard', 'planter', 'bench', 'railing'], wall: ['plaque', 'banner'], hue: '#2c78d0', density: 0.12 },
    { props: ['lantern', 'pot', 'bench'], wall: ['banner', 'plaque', 'bracket'], hue: '#2c78d0', hue2: '#c8923a' },
    { props: ['cairn', 'mound', 'bollard'], wall: ['stain'], accent: 'wet', hue: '#a8c4d8' },
    { props: ['bale', 'barrel', 'railing', 'crate'], wall: ['banner', 'poster'], accent: 'dust', hue: '#e8b83a', density: 0.22 },
    { props: ['reeds', 'cairn', 'mound'], wall: ['vine', 'stain'], accent: 'dust', hue: '#f0c83c', density: 0.26 },
    { props: ['mound', 'cairn', 'reeds'], wall: ['stain'], accent: 'dust', hue: '#e8a04a', density: 0.18 },
  ],
  // Siem Reap: lotus pots by the moat -> mossy cairns -> ferns and fallen stones -> carved lanterns -> fish barrels and reeds -> circus crates and lamps
  siemreap: [
    { props: ['pot', 'reeds', 'cairn'], wall: ['stain', 'vine'], accent: 'moss', hue: '#f08aa8', density: 0.18 },
    { props: ['cairn', 'mound', 'lantern'], wall: ['vine', 'stain'], accent: 'moss', hue: '#f0943c' },
    { props: ['cairn', 'mound', 'reeds'], wall: ['vine', 'stain'], accent: 'moss', hue: '#8ac46a', density: 0.24 },
    { props: ['lantern', 'pot', 'cairn'], wall: ['plaque', 'bracket'], accent: 'dust', hue: '#ffc060', density: 0.14 },
    { props: ['barrel', 'reeds', 'sack', 'crate'], wall: ['stain', 'banner'], accent: 'wet', hue: '#48a8a0', density: 0.24 },
    { props: ['paperLamp', 'crate', 'bale', 'sack'], wall: ['banner', 'poster'], hue: '#f0b03a', hue2: '#d8384c', density: 0.22 },
  ],
  // Manila: pots and iron lamps on the wall -> cannon-era barrels and cairns -> paper lamps and trunks -> market sacks -> quay bollards -> shore reeds
  manila: [
    { props: ['pot', 'lantern', 'planter', 'bench'], wall: ['vine', 'plaque', 'bracket'], accent: 'moss', hue: '#e0607a', density: 0.2 },
    { props: ['barrel', 'cairn', 'lantern'], wall: ['stain', 'vine'], accent: 'wet', hue: '#7ab87a' },
    { props: ['paperLamp', 'pot', 'crate'], wall: ['banner', 'bracket', 'poster'], hue: '#e8443a', hue2: '#f0c04a', density: 0.22 },
    { props: ['sack', 'crate', 'barrel', 'bale'], wall: ['poster', 'banner'], accent: 'dust', hue: '#f0a83a', density: 0.26 },
    { props: ['bollard', 'railing', 'barrel', 'reeds'], wall: ['stain', 'plaque'], accent: 'rust', hue: '#3a94a8' },
    { props: ['reeds', 'bollard', 'cairn', 'crate'], wall: ['stain', 'vine'], accent: 'wet', hue: '#e8705a', density: 0.18 },
  ],
  // Osaka: quay rails and paper lamps -> fish crates and barrels -> Shinsekai's lamps and posters -> castle cairns and banners -> Umeda's planters -> festival lamps on the river
  osaka: [
    { props: ['paperLamp', 'railing', 'bollard'], wall: ['poster', 'banner', 'bracket'], accent: 'wet', hue: '#e8405a' },
    { props: ['crate', 'barrel', 'paperLamp', 'sack'], wall: ['poster', 'banner'], accent: 'wet', hue: '#3a86c0', density: 0.2 },
    { props: ['paperLamp', 'bench', 'crate'], wall: ['poster', 'bracket', 'banner'], accent: 'rust', hue: '#f0b83a' },
    { props: ['cairn', 'lantern', 'railing'], wall: ['banner', 'stain'], accent: 'moss', hue: '#d8b050', density: 0.12 },
    { props: ['planter', 'railing', 'bench'], wall: ['plaque', 'poster'], hue: '#f08a5a', density: 0.12 },
    { props: ['paperLamp', 'reeds', 'bollard', 'barrel'], wall: ['banner', 'bracket'], accent: 'wet', hue: '#e8503a', density: 0.22 },
  ],
  // Stockholm: iron signs and lamps -> lock bollards and rails -> bare platform benches -> ship's barrels and crates -> snow mounds and benches -> reeds, cairns and jetty bollards
  stokholm: [
    { props: ['lantern', 'pot', 'barrel'], wall: ['bracket', 'plaque', 'banner'], accent: 'moss', hue: '#e0a83a' },
    { props: ['bollard', 'railing', 'crate'], wall: ['stain', 'plaque'], accent: 'rust', hue: '#d8443a' },
    { props: ['bench', 'bollard'], wall: ['poster', 'plaque'], hue: '#2a54a8', density: 0.1 },
    { props: ['barrel', 'crate', 'sack'], wall: ['plaque', 'bracket'], hue: '#d8a840', density: 0.2 },
    { props: ['mound', 'bench', 'lantern', 'railing'], wall: ['stain', 'bracket'], hue: '#a8362c' },
    { props: ['reeds', 'cairn', 'bollard', 'barrel'], wall: ['stain', 'vine'], accent: 'wet', hue: '#c84a3a', density: 0.2 },
  ],
  // Montevideo: Rambla railings and lamps -> Barrio Sur planters and laundry-coloured banners -> Mercado crates and barrels -> Salvo lanterns -> Ciudad Vieja bollards -> Cerro reeds and cairns
  montevideo: [
    { props: ['railing', 'lantern', 'bollard'], wall: ['plaque', 'stain'], accent: 'wet', hue: '#6aa8d8' },
    { props: ['planter', 'pot', 'crate'], wall: ['banner', 'poster'], hue: '#d8564a', hue2: '#c0603a' },
    { props: ['crate', 'barrel', 'railing'], wall: ['stain', 'bracket'], accent: 'rust', hue: '#c8503a', density: 0.2 },
    { props: ['lantern', 'planter', 'bench'], wall: ['plaque', 'bracket'], hue: '#e8c860', density: 0.12 },
    { props: ['bollard', 'planter', 'bench'], wall: ['poster', 'banner'], hue: '#3f6aa8' },
    { props: ['cairn', 'reeds', 'bollard'], wall: ['banner', 'stain'], accent: 'moss', hue: '#7a8a5a' },
  ],
  // Sevilla: Triana pots -> the Giralda's brick planters -> the Alcazar's tiled railings -> Plaza de Espana's benches -> Las Setas' bollards
  sevilla: [
    { props: ['pot', 'planter', 'lantern'], wall: ['banner', 'plaque'], hue: '#d8483e' },
    { props: ['planter', 'sack', 'crate'], wall: ['poster', 'stain'], hue: '#c8743c' },
    { props: ['railing', 'pot', 'bench'], wall: ['plaque', 'vine'], accent: 'wet', hue: '#2f9aa0' },
    { props: ['bench', 'lantern', 'planter'], wall: ['banner', 'bracket'], hue: '#d8483e' },
    { props: ['bollard', 'bench', 'railing'], wall: ['poster'], accent: 'dust' },
  ],
  // Krakov: the market square's lamps -> Kazimierz's crates and posters -> Wawel's moss and cairns -> the yellow stone's planters -> the salt mine's rust and barrels
  krakov: [
    { props: ['lantern', 'bench', 'planter'], wall: ['bracket', 'plaque'], hue: '#c8a45a' },
    { props: ['crate', 'barrel', 'bollard'], wall: ['poster', 'stain'], accent: 'wet' },
    { props: ['cairn', 'bollard', 'sack'], wall: ['vine', 'stain'], accent: 'moss', density: 0.13 },
    { props: ['planter', 'pot', 'railing'], wall: ['banner', 'plaque'], hue: '#b8503e' },
    { props: ['barrel', 'crate', 'sack'], wall: ['stain', 'plaque'], accent: 'rust', density: 0.2 },
  ],
  // Hanoi: the old quarter's moss pots -> shop-house lanterns and posters -> the lake bank's reeds and benches -> the cool limestone's cairns
  hanoi: [
    { props: ['pot', 'paperLamp', 'crate'], wall: ['vine', 'poster'], accent: 'moss', hue: '#d8483e' },
    { props: ['paperLamp', 'planter', 'bench'], wall: ['poster', 'banner', 'bracket'], hue: '#e0a030', density: 0.2 },
    { props: ['reeds', 'bench', 'pot'], wall: ['vine'], accent: 'wet', hue: '#6a9a5a', density: 0.2 },
    { props: ['cairn', 'reeds', 'paperLamp'], wall: ['stain', 'vine'], accent: 'moss', hue: '#d8483e' },
    { props: ['bench', 'planter', 'pot'], wall: ['stain', 'vine'], accent: 'moss', hue: '#c8403a', density: 0.14 },
  ],
  // Isfahan: bazaar sacks -> the square's tiled planters -> the bridge's wet benches -> the pavilion's lanterns -> the minaret's bales
  isfahan: [
    { props: ['barrel', 'pot', 'crate'], wall: ['banner', 'poster'], hue: '#c8743c', density: 0.2 },
    { props: ['planter', 'pot', 'bench'], wall: ['banner', 'stain'], hue: '#3a6ab8' },
    { props: ['bench', 'bollard', 'railing'], wall: ['stain', 'bracket'], accent: 'wet' },
    { props: ['lantern', 'planter', 'pot'], wall: ['bracket', 'stain'], hue: '#2fa0a8' },
    { props: ['cairn', 'mound', 'pot'], wall: ['stain'], accent: 'dust', hue: '#c8a45a' },
  ],
  // Quebec: the lower town's lamps in the snow -> the funicular terrace's benches -> Frontenac's planters -> the walls' cairns -> Montmorency's wet mounds
  quebec: [
    { props: ['lantern', 'barrel', 'bollard'], wall: ['bracket', 'plaque'], hue: '#a85a46' },
    { props: ['bench', 'lantern', 'railing'], wall: ['banner', 'poster'], hue: '#c8a45a' },
    { props: ['bench', 'lantern', 'planter'], wall: ['banner', 'plaque'], hue: '#a85a46' },
    { props: ['cairn', 'crate', 'sack'], wall: ['stain', 'plaque'], hue: '#9a9486' },
    { props: ['mound', 'cairn', 'barrel'], wall: ['stain'], accent: 'wet', hue: '#7aa8c8', density: 0.2 },
  ],
  // Kopenhag: Nyhavn's wet barrels and railings -> Rundetaarn's brick planters -> Tivoli's moss and benches -> the Little Mermaid's rocks
  kopenhag: [
    { props: ['railing', 'barrel', 'bollard', 'crate'], wall: ['bracket', 'banner'], accent: 'wet', hue: '#3a86b0', density: 0.2 },
    { props: ['planter', 'pot', 'lantern'], wall: ['plaque', 'poster'], hue: '#b8503e' },
    { props: ['bench', 'planter', 'reeds'], wall: ['vine', 'banner'], accent: 'moss', hue: '#e0a030' },
    { props: ['cairn', 'reeds', 'bollard'], wall: ['stain'], accent: 'wet', density: 0.14 },
  ],
}

/** deterministic 0..1 from two ints and a salt: the same value as terrainDraw's `hash` */
export function hash01(a: number, b: number, k = 0): number {
  let h = (a * 374761393 + b * 668265263 + k * 2147483647) | 0
  h = (h ^ (h >>> 13)) * 1274126177
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

function strHash(key: string): number {
  let h = 7
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0
  return h
}

const POOLS: Record<string, readonly PropKind[]> = {
  street: ['planter', 'pot', 'crate', 'barrel', 'bollard', 'lantern', 'railing', 'bench', 'sack'],
  green: ['reeds', 'pot', 'bench', 'railing', 'crate', 'planter', 'lantern'],
  snow: ['cairn', 'crate', 'barrel', 'lantern', 'bollard', 'sack', 'mound'],
  dry: ['cairn', 'pot', 'sack', 'bale', 'crate', 'reeds', 'mound'],
  asia: ['paperLamp', 'pot', 'planter', 'bollard', 'bench', 'crate', 'railing'],
}
const WALLS: readonly WallKind[] = ['poster', 'banner', 'plaque', 'bracket', 'vine', 'stain']
const HUES = ['#c8743c', '#3e86a8', '#b85a64', '#d4a840', '#6a9a5a', '#8a6ab0']
const ACCENT_POOL: Record<string, readonly (Accent | undefined)[]> = {
  street: [undefined, 'wet', 'moss', 'rust'],
  green: [undefined, 'moss', 'wet', 'moss'],
  snow: [undefined, 'wet', undefined, 'wet'],
  dry: [undefined, 'dust', 'rust', 'dust'],
  asia: [undefined, 'moss', 'wet', 'rust'],
}

function poolOf(cap: string, mat: string): string {
  if (cap === 'snow') return 'snow'
  if (cap === 'grass' || cap === 'sakura') return 'green'
  if (cap === 'dry' || cap === 'geo' || cap === 'salt') return 'dry'
  if (cap === 'jade' || cap === 'dancheong' || cap === 'tamagaki') return 'asia'
  if (cap === 'stone' && (mat === 'sand' || mat === 'canyon' || mat === 'earth' || mat === 'strata')) return 'dry'
  return 'street'
}

/** the props of part j of a city without hand-written ones: three kinds from the pool of its cover and stone, two wall kinds, one accent; differs from part to part */
export function autoProps(city: string, j: number, cap: string, mat: string): PartProps {
  const h = strHash(city)
  const r = (k: number) => hash01(h, j, 800 + k)
  const pool = poolOf(cap, mat)
  const kinds = POOLS[pool]
  const s = Math.floor(r(0) * kinds.length)
  const props = [...new Set([kinds[s % kinds.length], kinds[(s + 2 + j) % kinds.length], kinds[(s + 5 + 2 * j) % kinds.length]])]
  const w0 = Math.floor(r(1) * WALLS.length)
  const wall = [...new Set([WALLS[w0], WALLS[(w0 + 2 + (j % 3)) % WALLS.length]])].filter((k) => !(pool === 'snow' && k === 'vine'))
  const acc = ACCENT_POOL[pool]
  return {
    props,
    wall,
    density: 0.11 + r(2) * 0.1,
    wallDensity: 0.04 + r(3) * 0.04,
    accent: acc[Math.floor(r(4) * acc.length)],
    hue: HUES[Math.floor(r(5) * HUES.length)],
  }
}

/** the part's kit: hand-written (`null` = nothing), else automatic */
export function kitOf(city: string, j: number, cap: string, mat: string): PartProps {
  const hand = PART_PROPS[city]
  const p = hand?.[j]
  if (p === null) return {}
  return p ?? autoProps(city, j, cap, mat)
}

/** the prop site at tile column tx: kind and span role (a railing spans three tiles: L, M = the site, R), or null. Pure: a site is a column whose draw is the lowest within two columns on both sides and under the density (sites are 3+ columns apart) */
export type Site = { kind: PropKind; role: 'solo' | 'L' | 'M' | 'R' }
const SALT = 701
export function siteAt(kit: PartProps, seed: number, tx: number): Site | null {
  const props = kit.props
  if (!props || !props.length) return null
  const d = kit.density ?? 0.16
  const v = (x: number) => hash01(x, seed, SALT)
  const own = (x: number): PropKind | null => {
    const a = v(x)
    if (a >= d) return null
    for (let k = 1; k <= 2; k++) if (v(x - k) < a || v(x + k) <= a) return null
    return props[Math.floor(hash01(x, seed, SALT + 1) * props.length) % props.length]
  }
  const here = own(tx)
  if (here) return { kind: here, role: here === 'railing' ? 'M' : 'solo' }
  // a railing site spans three tiles: its centre column and both neighbours
  const left = own(tx - 1)
  if (left === 'railing') return { kind: 'railing', role: 'R' }
  const right = own(tx + 1)
  if (right === 'railing') return { kind: 'railing', role: 'L' }
  return null
}

/** the wall accent at face tile (tx, ty): kind or null; rows are 3+ apart */
export function wallAt(kit: PartProps, seed: number, tx: number, ty: number): WallKind | null {
  const wall = kit.wall
  if (!wall || !wall.length) return null
  const d = kit.wallDensity ?? 0.05
  const v = (y: number) => hash01(tx, y, seed + 711)
  const a = v(ty)
  if (a >= d) return null
  for (let k = 1; k <= 2; k++) if (v(ty - k) < a || v(ty + k) <= a) return null
  return wall[Math.floor(hash01(tx, ty, seed + 712) * wall.length) % wall.length]
}

// ───────────────────────────── drawing ─────────────────────────────

export interface Ink {
  /** rich tier: volume, material marks, soft shadow layers, glows */
  rich: boolean
  hue: string
  hue2: string
  /** ground palette */
  tileLight: string
  tileDark: string
  /** snow cover on the city: props wear a snow cap */
  snow: boolean
}

function mixHex(a: string, b: string, t: number): string {
  const f = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16)
  let out = '#'
  for (let i = 0; i < 3; i++) out += Math.round(f(a, i) + (f(b, i) - f(a, i)) * t).toString(16).padStart(2, '0')
  return out
}
const LINE = '#1c1226'
const outline = (col: string) => mixHex(col, LINE, 0.55)

/** soft contact shadow on the ground under a prop of half width hw; stays inside the tile */
function contact(c: CanvasRenderingContext2D, x: number, y: number, hw: number, rich: boolean) {
  const w = Math.min(hw + 1.2, 7.4)
  if (rich) {
    c.fillStyle = 'rgba(22,12,32,0.1)'
    c.beginPath()
    c.ellipse(x, y + 1.1, w + 0.8, 1.7, 0, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = rich ? 'rgba(22,12,32,0.24)' : 'rgba(22,12,32,0.2)'
  c.beginPath()
  c.ellipse(x, y + 0.9, w, 1.05, 0, 0, Math.PI * 2)
  c.fill()
}

/** fills and outlines the current path (thin outline in the fill's own dark) */
function paint(c: CanvasRenderingContext2D, fill: string, line = outline(fill)) {
  c.fillStyle = fill
  c.fill()
  c.strokeStyle = line
  c.lineWidth = 0.7
  c.stroke()
}

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  // three flat translucent rings: a soft falloff without a gradient
  for (const [k, a] of [[1, 0.06], [0.72, 0.08], [0.46, 0.12]] as const) {
    c.fillStyle = `rgba(255,218,140,${a})`
    c.beginPath()
    c.arc(x, y, r * k, 0, Math.PI * 2)
    c.fill()
  }
}

function snowCap(c: CanvasRenderingContext2D, x: number, yTop: number, hw: number) {
  c.fillStyle = 'rgba(86,106,158,0.38)'
  c.beginPath()
  c.ellipse(x, yTop + 1.2, hw + 0.5, 1.1, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#eef5ff'
  c.beginPath()
  c.ellipse(x, yTop + 0.1, hw + 0.4, 1.35, 0, Math.PI, Math.PI * 2)
  c.lineTo(x + hw + 0.4, yTop + 0.7)
  c.quadraticCurveTo(x, yTop + 1.7, x - hw - 0.4, yTop + 0.7)
  c.closePath()
  c.fill()
}

const GREEN = '#4f8a4c'
const WOOD = '#a8764a'
const CLAY = '#b9704a'

// Shared light: warm from the upper left, a cool core shadow on the right, a thin bounce from the sky on the far edge.
const warm = (a: number) => `rgba(255,232,188,${a})`
const cool = (a: number) => `rgba(38,20,54,${a})`
const bounce = (a: number) => `rgba(176,194,238,${a})`

/** one or more ellipses [x, y, rx, ry, tilt?] in a single fill */
function dots(c: CanvasRenderingContext2D, fill: string, list: readonly (readonly number[])[]) {
  c.fillStyle = fill
  c.beginPath()
  for (const [x, y, rx, ry, a = 0] of list) {
    c.moveTo(x + rx * Math.cos(a), y + rx * Math.sin(a))
    c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2)
  }
  c.fill()
}

/** straight [x0, y0, x1, y1] or bent [x0, y0, cx, cy, x1, y1] marks in a single stroke */
function marks(c: CanvasRenderingContext2D, color: string, width: number, list: readonly (readonly number[])[]) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  for (const m of list) {
    c.moveTo(m[0], m[1])
    if (m.length > 4) c.quadraticCurveTo(m[2], m[3], m[4], m[5])
    else c.lineTo(m[2], m[3])
  }
  c.stroke()
}

/** fills the current path, rims it in its own dark and (rich) keeps drawing inside it until `c.restore()` */
function body(c: CanvasRenderingContext2D, fill: string, rich: boolean) {
  c.fillStyle = fill
  c.fill()
  c.strokeStyle = mixHex(fill, LINE, 0.62)
  c.lineWidth = rich ? 0.7 : 0.6
  c.stroke()
  if (!rich) return
  // the clip hides the outer half of later layers, so the lit side's line softens and the shaded side's stays heavy
  c.save()
  c.clip()
}

/** roundness of an upright form between top and bot: lit flank, two-step core shadow, bounced light, grounded foot */
function round(c: CanvasRenderingContext2D, x: number, hw: number, top: number, bot: number, k = 1) {
  const mid = (top + bot) / 2
  c.fillStyle = warm(0.19 * k)
  c.beginPath()
  c.ellipse(x - hw * 0.5, mid - (bot - top) * 0.08, hw * 0.46, (bot - top) * 0.46, 0, 0, Math.PI * 2)
  c.fill()
  for (const [from, bend, a] of [[0.16, 0.62, 0.17], [0.56, 0.94, 0.2]] as const) {
    c.fillStyle = cool(a * k)
    c.beginPath()
    c.moveTo(x + hw * from, top)
    c.quadraticCurveTo(x + hw * bend, mid, x + hw * (from - 0.16), bot)
    c.lineTo(x + hw, bot)
    c.lineTo(x + hw, top)
    c.fill()
  }
  marks(c, bounce(0.34 * k), 0.5, [[x + hw * 0.88, top + (bot - top) * 0.3, x + hw * 1, mid, x + hw * 0.86, bot - (bot - top) * 0.16]])
  c.fillStyle = cool(0.14 * k)
  c.fillRect(x - hw, bot - (bot - top) * 0.13, hw * 2, (bot - top) * 0.13)
}

/**
 * Draws one ground prop standing on the walked edge: x = tile centre, y = the walked line, v = a 0..1 draw for small variation.
 * `role` is the railing's slot (L, M, R) or 'solo'. Everything stays within `hw` (<= 6.5) of x and `MAX_PROP_H` above y.
 * The basic tier keeps silhouette, local colour and one or two identifying marks; volume and material belong to the rich tier.
 */
export function drawProp(c: CanvasRenderingContext2D, kind: PropKind, x: number, y: number, v: number, role: Site['role'], o: Ink) {
  const dk = o.tileDark
  const rich = o.rich
  switch (kind) {
    case 'planter': {
      contact(c, x, y, 5, rich)
      const clay = mixHex(o.hue2 || CLAY, dk, 0.12)
      c.beginPath()
      c.moveTo(x - 4.7, y - 5)
      c.lineTo(x + 4.7, y - 5)
      c.lineTo(x + 3.7, y)
      c.lineTo(x - 3.7, y)
      c.closePath()
      body(c, clay, rich)
      if (rich) {
        // pressed garland under the rim
        marks(c, cool(0.3), 0.5, [[x - 4, y - 3.3, x - 2.6, y - 1.5, x - 1.2, y - 3.3], [x - 1.2, y - 3.3, x + 0.2, y - 1.5, x + 1.6, y - 3.3], [x + 1.6, y - 3.3, x + 2.8, y - 1.6, x + 4, y - 3.3]])
        round(c, x, 4.8, y - 5, y)
        c.fillStyle = cool(0.3)
        c.fillRect(x - 5, y - 5, 10, 0.9)
        c.restore()
      }
      // foliage: one rim round the whole crown, then leaf light over leaf shade
      const g = mixHex(GREEN, dk, 0.24)
      const crown = [[x - 3, y - 7.6, 2.7, 2.4], [x + 0.2, y - 9, 3, 2.7], [x + 3.1, y - 7.7, 2.6, 2.3]]
      const rim = mixHex(g, LINE, 0.55)
      dots(c, rim, crown.map(([a, b, rx, ry]) => [a, b, rx + 0.4, ry + 0.4]))
      dots(c, g, crown)
      const leaf = mixHex(GREEN, '#dcec9c', 0.3)
      if (rich) {
        dots(c, cool(0.24), [[x + 3.4, y - 7, 2, 1.5]])
        dots(c, leaf, [[x - 3.4, y - 8.9, 1.25, 0.6, -0.5], [x - 1.4, y - 10.4, 1.3, 0.6, -0.6], [x + 0.9, y - 10.7, 1.2, 0.55, 0.4]])
      } else dots(c, leaf, [[x - 0.6, y - 9.9, 1.5, 0.9]])
      const fl = [[x - 2 - v * 0.8, y - 9], [x + 2.5, y - 8.2 - v * 0.6]]
      if (rich) {
        dots(c, o.hue, fl.flatMap(([a, b]) => [[a, b, 1.1, 0.5, 0.5], [a, b, 1.1, 0.5, 2.1]]))
        dots(c, mixHex(o.hue, '#fff4d0', 0.65), fl.map(([a, b]) => [a - 0.1, b - 0.1, 0.32, 0.3]))
      } else dots(c, o.hue, fl.map(([a, b]) => [a, b, 0.95, 0.95]))
      // the rolled rim lies over the lowest leaves
      c.beginPath()
      c.roundRect(x - 5.3, y - 6.1, 10.6, 1.6, 0.7)
      c.fillStyle = mixHex(clay, '#ffe8c4', 0.2)
      c.fill()
      if (rich) {
        c.strokeStyle = outline(clay)
        c.lineWidth = 0.4
        c.stroke()
        marks(c, warm(0.55), 0.45, [[x - 4.7, y - 5.6, x + 1.6, y - 5.6]])
      }
      if (o.snow) snowCap(c, x, y - 10.9, 3.4)
      return
    }
    case 'pot': {
      contact(c, x, y, 3.6, rich)
      const clay = mixHex(o.hue2 || CLAY, dk, 0.1)
      // stems first: they rise out of the mouth, behind the lip
      const lx = x - 3 + v * 2
      marks(c, mixHex(GREEN, dk, 0.35), 0.7, [[x - 0.3, y - 7, x - 1.6 + v, y - 9.6, lx, y - 11.8], [x + 0.2, y - 7, x + 1.6, y - 9.8, x + 3, y - 11], [x, y - 7, x + 0.2, y - 10, x + 0.6 - v, y - 13]])
      const leaves = [[lx, y - 11.8, 1.8, 0.85, 0.7], [x + 3, y - 11, 1.8, 0.85, -0.6], [x + 0.6 - v, y - 13, 0.9, 1.8, 0.1], [x + 1.6, y - 8.9, 1.5, 0.7, -0.4]].slice(0, rich ? 4 : 3)
      if (rich) dots(c, mixHex(GREEN, LINE, 0.4), leaves.map(([a, b, rx, ry, t]) => [a + 0.15, b + 0.2, rx + 0.25, ry + 0.25, t]))
      dots(c, mixHex(GREEN, '#dcec9c', 0.18), leaves)
      if (rich) marks(c, mixHex(GREEN, '#e8f4b0', 0.55), 0.35, [[lx - 1, y - 12.5, lx + 0.9, y - 11.1], [x + 0.5 - v, y - 14.3, x + 0.5 - v, y - 11.9]])
      c.beginPath()
      c.moveTo(x - 2.2, y)
      c.bezierCurveTo(x - 4.6, y - 2, x - 4.3, y - 5, x - 2.2, y - 6.4)
      c.lineTo(x + 2.2, y - 6.4)
      c.bezierCurveTo(x + 4.3, y - 5, x + 4.6, y - 2, x + 2.2, y)
      c.closePath()
      body(c, clay, rich)
      if (rich) {
        // glaze runs over the shoulder in an uneven hem; bare clay below carries the wheel's rings
        c.fillStyle = mixHex(o.hue, dk, 0.1)
        c.beginPath()
        c.moveTo(x - 4.4, y - 6.6)
        c.lineTo(x + 4.4, y - 6.6)
        c.lineTo(x + 4.4, y - 4)
        c.quadraticCurveTo(x + 3, y - 2.5, x + 1.9, y - 3.7)
        c.quadraticCurveTo(x + 1, y - 2, x - 0.2, y - 3.5)
        c.quadraticCurveTo(x - 2.2, y - 2.2, x - 4.4, y - 3.9)
        c.fill()
        marks(c, cool(0.22), 0.35, [[x - 3.4, y - 1.9, x, y - 1.3, x + 3.4, y - 1.9]])
        marks(c, cool(0.42), 0.35, [[x + 1, y - 3.1, x + 0.5, y - 2]])
        round(c, x, 4, y - 6.4, y)
        dots(c, 'rgba(255,248,226,0.62)', [[x - 2.3, y - 4.7, 0.42, 0.95, 0.35]])
        c.restore()
      } else {
        c.fillStyle = o.hue
        c.fillRect(x - 3.5, y - 4.4, 7, 1)
      }
      // lip
      c.fillStyle = mixHex(clay, LINE, 0.55)
      c.beginPath()
      c.roundRect(x - 3.1, y - 7.7, 6.2, 1.7, 0.7)
      c.fill()
      c.fillStyle = mixHex(clay, '#ffe8c4', 0.18)
      c.beginPath()
      c.roundRect(x - 2.8, y - 7.4, 5.6, 1.1, 0.5)
      c.fill()
      if (o.snow) snowCap(c, x, y - 7.8, 2.9)
      return
    }
    case 'crate': {
      contact(c, x, y, 4.8, rich)
      const wood = mixHex(mixHex(WOOD, o.hue, 0.1), dk, 0.08)
      const inner = mixHex(wood, LINE, 0.26)
      c.beginPath()
      c.roundRect(x - 4.5, y - 8.8, 9, 8.8, 0.4)
      body(c, rich ? inner : wood, rich)
      if (!rich) {
        marks(c, outline(wood), 0.6, [[x - 4.5, y - 4.3, x + 4.5, y - 4.3], [x - 3.6, y - 7.8, x + 3.6, y - 0.8]])
        c.fillStyle = warm(0.3)
        c.fillRect(x - 4.2, y - 8.4, 8.4, 0.8)
        if (o.snow) snowCap(c, x, y - 9, 4.4)
        return
      }
      // recessed boards, each its own tone, with grain and dark gaps
      c.fillStyle = mixHex(wood, LINE, 0.16)
      c.fillRect(x - 3.2, y - 7.3, 6.4, 1.8)
      c.fillStyle = mixHex(wood, LINE, 0.34)
      c.fillRect(x - 3.2, y - 3.3, 6.4, 1.9)
      marks(c, cool(0.45), 0.35, [[x - 3.2, y - 5.45, x + 3.2, y - 5.45], [x - 3.2, y - 3.35, x + 3.2, y - 3.35]])
      marks(c, cool(0.24), 0.3, [[x - 2.8, y - 6.5, x, y - 6.9, x + 2.6, y - 6.4], [x - 1.4, y - 4.2, x + 1, y - 4.8, x + 3, y - 4.3], [x - 3, y - 2.2, x, y - 2.7, x + 1.6, y - 2.2]])
      // the brace throws its shadow on the boards
      marks(c, cool(0.34), 1.7, [[x - 2.7, y - 6.6, x + 3.5, y - 1.1]])
      marks(c, mixHex(wood, LINE, 0.55), 1.7, [[x - 3.2, y - 7.3, x + 3.2, y - 1.4]])
      marks(c, mixHex(wood, '#ffe8c4', 0.06), 1.2, [[x - 3.2, y - 7.3, x + 3.2, y - 1.4]])
      marks(c, warm(0.3), 0.3, [[x - 2.8, y - 7.4, x + 3.1, y - 1.9]])
      // frame: lit rail and stile, shaded rail and stile
      c.fillStyle = cool(0.3)
      c.fillRect(x - 3.1, y - 7.2, 6.3, 0.6)
      c.fillRect(x - 3.1, y - 7.2, 0.5, 5.8)
      c.fillStyle = mixHex(wood, '#ffe0ac', 0.26)
      c.fillRect(x - 4.5, y - 8.8, 9, 1.5)
      c.fillStyle = mixHex(wood, '#ffe0ac', 0.1)
      c.fillRect(x - 4.5, y - 7.3, 1.3, 7.3)
      c.fillStyle = mixHex(wood, LINE, 0.14)
      c.fillRect(x - 4.5, y - 1.4, 9, 1.4)
      c.fillStyle = mixHex(wood, LINE, 0.24)
      c.fillRect(x + 3.2, y - 7.3, 1.3, 7.3)
      marks(c, cool(0.5), 0.3, [[x - 4.5, y - 7.3, x + 4.5, y - 7.3], [x - 3.2, y - 1.4, x + 3.2, y - 1.4], [x - 3.2, y - 7.3, x - 3.2, y], [x + 3.2, y - 7.3, x + 3.2, y]])
      marks(c, cool(0.2), 0.3, [[x - 2.4, y - 8, x + 1.4, y - 7.9], [x - 3.9, y - 5.6, x - 3.8, y - 2.8], [x - 1, y - 0.6, x + 2.2, y - 0.7]])
      marks(c, warm(0.5), 0.35, [[x - 4.1, y - 8.45, x + 3, y - 8.45]])
      const nails = [[-3.85, -8], [3.85, -8], [-3.85, -0.75], [3.85, -0.75]]
      dots(c, '#33242c', nails.map(([a, b]) => [x + a, y + b, 0.34, 0.34]))
      dots(c, warm(0.65), nails.slice(0, 3).map(([a, b]) => [x + a - 0.1, y + b - 0.12, 0.13, 0.13]))
      c.restore()
      if (o.snow) snowCap(c, x, y - 9, 4.4)
      return
    }
    case 'sack': {
      contact(c, x, y, 4.3, rich)
      const cloth = mixHex(mixHex('#c0a87c', o.hue, 0.1), dk, 0.08)
      // gathered ears above the cord
      c.beginPath()
      c.moveTo(x - 0.9, y - 6.3)
      c.quadraticCurveTo(x - 2.5, y - 7.6, x - 2, y - 8.5)
      c.quadraticCurveTo(x - 0.9, y - 7.7, x + 0.2, y - 8.4)
      c.quadraticCurveTo(x + 1.3, y - 7.6, x + 2.2, y - 8.1)
      c.quadraticCurveTo(x + 2.2, y - 7.2, x + 0.9, y - 6.3)
      c.closePath()
      paint(c, mixHex(cloth, LINE, 0.12))
      // slumped body, heavier on the right
      c.beginPath()
      c.moveTo(x - 3.7, y)
      c.bezierCurveTo(x - 5.4, y - 1.8, x - 4, y - 5, x - 1.1, y - 6.3)
      c.lineTo(x + 1.1, y - 6.3)
      c.bezierCurveTo(x + 4, y - 5.3, x + 5.6, y - 2, x + 3.9, y)
      c.closePath()
      body(c, cloth, rich)
      if (rich) {
        // coarse weave, then the folds that fall from the cord
        marks(c, cool(0.13), 0.28, [[x - 4.6, y - 1.5, x, y - 0.8, x + 4.8, y - 1.5], [x - 4.7, y - 2.6, x, y - 2, x + 4.9, y - 2.6], [x - 4.3, y - 3.7, x, y - 3.2, x + 4.5, y - 3.7], [x - 3.1, y, x - 3.4, y - 3, x - 1.4, y - 6], [x - 0.9, y, x - 1, y - 3, x - 0.4, y - 6], [x + 1.3, y, x + 1.4, y - 3, x + 0.5, y - 6], [x + 3.2, y, x + 3.6, y - 3, x + 1.3, y - 6]])
        round(c, x, 4.6, y - 6.3, y, 0.95)
        marks(c, cool(0.3), 0.6, [[x - 0.7, y - 6, x - 1.6, y - 4.8, x - 2.5, y - 3.8], [x + 0.2, y - 6, x + 0.3, y - 4.6, x - 0.1, y - 3.6], [x + 0.9, y - 6, x + 2, y - 4.9, x + 2.6, y - 3.4]])
        marks(c, warm(0.45), 0.45, [[x - 1, y - 5.8, x - 2.1, y - 4.8, x - 3, y - 3.6], [x - 0.2, y - 5.8, x - 0.3, y - 4.6, x - 0.6, y - 3.6]])
        // sewn patch in the part's colour
        c.fillStyle = mixHex(o.hue, cloth, 0.35)
        c.fillRect(x + 0.1, y - 3.1, 2.3, 1.9)
        marks(c, warm(0.6), 0.28, [[x + 0.4, y - 3.3, x + 0.4, y - 2.8], [x + 2.1, y - 3.3, x + 2.1, y - 2.8], [x + 0.4, y - 1.4, x + 0.4, y - 1], [x + 2.1, y - 1.4, x + 2.1, y - 1]])
        c.restore()
      }
      marks(c, outline(cloth), 1, [[x - 1.3, y - 6.3, x, y - 5.9, x + 1.3, y - 6.3]])
      if (rich) marks(c, mixHex('#8c6438', dk, 0.1), 0.55, [[x - 1.2, y - 6.4, x, y - 6, x + 1.2, y - 6.4], [x + 1.1, y - 6.3, x + 2.2, y - 5.6, x + 1.9, y - 4.6]])
      if (o.snow) snowCap(c, x, y - 8, 2.2)
      return
    }
    case 'barrel': {
      contact(c, x, y, 4.4, rich)
      const wood = mixHex('#8c5c38', o.hue, 0.08)
      c.beginPath()
      c.moveTo(x - 3.3, y)
      c.bezierCurveTo(x - 5, y - 3, x - 5, y - 7, x - 3.3, y - 10)
      c.lineTo(x + 3.3, y - 10)
      c.bezierCurveTo(x + 5, y - 7, x + 5, y - 3, x + 3.3, y)
      c.closePath()
      body(c, wood, rich)
      const iron = '#43343e'
      if (!rich) {
        marks(c, iron, 1, [[x - 4.2, y - 2.6, x + 4.2, y - 2.6], [x - 4.2, y - 7.4, x + 4.2, y - 7.4]])
        if (o.snow) snowCap(c, x, y - 10, 3.6)
        return
      }
      // staves: two odd boards, seams that bow with the belly, grain and a knot
      c.fillStyle = mixHex(wood, '#ffd8a0', 0.16)
      c.beginPath()
      c.moveTo(x - 1.3, y - 10)
      c.quadraticCurveTo(x - 1.8, y - 5, x - 1.3, y)
      c.lineTo(x + 0.5, y)
      c.quadraticCurveTo(x + 0.6, y - 5, x + 0.5, y - 10)
      c.fill()
      marks(c, cool(0.5), 0.35, [[x - 2.6, y - 10, x - 3.8, y - 5, x - 2.6, y], [x - 1.3, y - 10, x - 1.8, y - 5, x - 1.3, y], [x + 0.5, y - 10, x + 0.6, y - 5, x + 0.5, y], [x + 2.1, y - 10, x + 3, y - 5, x + 2.1, y]])
      marks(c, cool(0.2), 0.28, [[x - 0.7, y - 6.6, x - 0.9, y - 5, x - 0.6, y - 3.4], [x - 2.5, y - 6.2, x - 2.9, y - 5, x - 2.4, y - 3.6], [x + 1.4, y - 6.4, x + 1.8, y - 5, x + 1.3, y - 3.8]])
      dots(c, cool(0.32), [[x + 1.5, y - 5, 0.4, 0.6]])
      // hoops wrap the belly: shadow under, iron, lit upper edge, rivets
      for (const [hy, hw] of [[-2.4, 4.4], [-7.7, 4.4]] as const) {
        marks(c, cool(0.34), 0.7, [[x - hw, y + hy + 0.8, x, y + hy + 1.7, x + hw, y + hy + 0.8]])
        marks(c, iron, 1.15, [[x - hw, y + hy, x, y + hy + 0.9, x + hw, y + hy]])
        marks(c, 'rgba(214,206,214,0.5)', 0.3, [[x - hw + 0.4, y + hy - 0.35, x - 1.6, y + hy + 0.15, x + 0.4, y + hy + 0.1]])
      }
      dots(c, 'rgba(226,214,214,0.7)', [[x + 1.3, y - 1.9, 0.24, 0.24], [x + 1.3, y - 7.2, 0.24, 0.24]])
      // head rim
      c.fillStyle = mixHex(wood, '#ffe0ac', 0.22)
      c.fillRect(x - 3.6, y - 10, 7.2, 0.8)
      marks(c, cool(0.42), 0.35, [[x - 3.6, y - 9.1, x + 3.6, y - 9.1]])
      round(c, x, 4.5, y - 10, y, 1.05)
      c.restore()
      if (o.snow) snowCap(c, x, y - 10, 3.6)
      return
    }
    case 'lantern': {
      contact(c, x, y, 2.6, rich)
      const iron = mixHex('#433848', dk, 0.2)
      const rim = mixHex(iron, LINE, 0.6)
      // stepped foot and post
      c.fillStyle = iron
      if (!rich) {
        c.fillRect(x - 1.9, y - 1.6, 3.8, 1.6)
        c.fillRect(x - 0.6, y - 12, 1.2, 10.6)
      } else {
        c.beginPath()
        c.moveTo(x - 2.1, y)
        c.lineTo(x - 1.9, y - 1)
        c.lineTo(x - 1.1, y - 1.2)
        c.lineTo(x - 0.6, y - 2.6)
        c.lineTo(x - 0.5, y - 12)
        c.lineTo(x + 0.5, y - 12)
        c.lineTo(x + 0.6, y - 2.6)
        c.lineTo(x + 1.1, y - 1.2)
        c.lineTo(x + 1.9, y - 1)
        c.lineTo(x + 2.1, y)
        c.fill()
        c.strokeStyle = rim
        c.lineWidth = 0.35
        c.stroke()
        marks(c, bounce(0.5), 0.3, [[x - 0.2, y - 11, x - 0.25, y - 2.6], [x - 1.7, y - 0.8, x - 0.6, y - 1]])
        marks(c, iron, 0.75, [[x - 1, y - 7.4, x + 1, y - 7.4], [x - 1.1, y - 11.6, x + 1.1, y - 11.6]])
        marks(c, 'rgba(255,214,150,0.6)', 0.3, [[x - 0.7, y - 7.7, x + 0.5, y - 7.7], [x - 1, y - 11.2, x + 1, y - 11.2]])
      }
      // glass: wider at the top, warm with a hot core, held by iron bars
      c.beginPath()
      c.moveTo(x - 2.4, y - 17)
      c.lineTo(x + 2.4, y - 17)
      c.lineTo(x + 1.7, y - 12)
      c.lineTo(x - 1.7, y - 12)
      c.closePath()
      paint(c, '#f4b85c', rim)
      dots(c, '#ffe2a0', [[x, y - 14.2, 1.3, 2.1]])
      if (rich) {
        dots(c, '#fff6d8', [[x, y - 13.9, 0.55, 1.1]])
        marks(c, iron, 0.4, [[x - 0.9, y - 17, x - 0.7, y - 12], [x + 0.9, y - 17, x + 0.7, y - 12]])
        marks(c, 'rgba(255,252,232,0.7)', 0.3, [[x - 1.8, y - 16.2, x - 1.5, y - 13.6]])
      }
      // roof and finial
      c.beginPath()
      c.moveTo(x - 3.1, y - 16.8)
      c.quadraticCurveTo(x - 1.2, y - 17.5, x - 0.6, y - 19.2)
      c.lineTo(x + 0.6, y - 19.2)
      c.quadraticCurveTo(x + 1.2, y - 17.5, x + 3.1, y - 16.8)
      c.closePath()
      paint(c, iron, rim)
      if (rich) {
        dots(c, iron, [[x, y - 19.7, 0.55, 0.55]])
        marks(c, bounce(0.55), 0.35, [[x - 2.3, y - 17.3, x - 1, y - 17.8, x - 0.5, y - 19]])
        marks(c, 'rgba(255,206,130,0.7)', 0.3, [[x - 2.3, y - 16.75, x + 2.3, y - 16.75]])
        glow(c, x, y - 14.4, 6.4)
      }
      if (o.snow) snowCap(c, x, y - 19.3, 2.2)
      return
    }
    case 'paperLamp': {
      contact(c, x, y, 2.2, rich)
      const pole = mixHex('#7a5a3a', dk, 0.2)
      const poleLine = [[x - 1.4, y, x - 1.4, y - 14.2], [x - 1.4, y - 14.2, x - 1.1, y - 16.6, x + 1.6, y - 16.2]]
      if (rich) marks(c, mixHex(pole, LINE, 0.6), 1.4, poleLine)
      marks(c, pole, rich ? 0.85 : 1.1, poleLine)
      if (rich) {
        // bamboo: lit flank and a node
        marks(c, warm(0.45), 0.28, [[x - 1.65, y - 0.6, x - 1.65, y - 14]])
        marks(c, mixHex(pole, LINE, 0.55), 0.45, [[x - 1.9, y - 5, x - 0.9, y - 5]])
      }
      const red = mixHex(mixHex('#d04a3c', o.hue, 0.2), dk, 0.06)
      const lx = x + 1.6
      c.beginPath()
      c.moveTo(lx - 1.2, y - 15.3)
      c.bezierCurveTo(lx - 4.1, y - 14.4, lx - 4.1, y - 10, lx - 1.2, y - 9.1)
      c.lineTo(lx + 1.2, y - 9.1)
      c.bezierCurveTo(lx + 4.1, y - 10, lx + 4.1, y - 14.4, lx + 1.2, y - 15.3)
      c.closePath()
      body(c, red, rich)
      if (rich) {
        // the flame behind the paper, then the bamboo hoops that crease it
        dots(c, 'rgba(255,170,84,0.4)', [[lx - 0.2, y - 12, 2.3, 2.5]])
        dots(c, 'rgba(255,226,150,0.55)', [[lx - 0.2, y - 11.8, 1.1, 1.5]])
        const ribs = [-14, -12.5, -11]
        marks(c, cool(0.3), 0.3, ribs.map((r) => [lx - 3.2, y + r, lx, y + r + 0.8, lx + 3.2, y + r]))
        marks(c, warm(0.34), 0.28, ribs.map((r) => [lx - 3, y + r + 0.35, lx - 0.6, y + r + 1.1, lx + 1.4, y + r + 0.9]))
        round(c, lx, 3.3, y - 15.3, y - 9.1, 0.7)
        c.restore()
      } else marks(c, warm(0.5), 0.45, [[lx - 2.9, y - 13, lx + 2.9, y - 13], [lx - 2.9, y - 11.2, lx + 2.9, y - 11.2]])
      c.fillStyle = '#4a3030'
      c.fillRect(lx - 1.4, y - 15.9, 2.8, 0.9)
      c.fillRect(lx - 1.4, y - 9.4, 2.8, 0.9)
      if (rich) {
        marks(c, '#d8a850', 0.35, [[lx - 1.2, y - 15.7, lx + 1, y - 15.7], [lx - 1.2, y - 9.2, lx + 1, y - 9.2]])
        marks(c, '#a87838', 0.3, [[lx - 0.35, y - 7.8, lx - 0.5, y - 5.8], [lx + 0.35, y - 7.8, lx + 0.5, y - 5.8]])
        dots(c, '#d8a850', [[lx, y - 7.9, 0.5, 0.45]])
        glow(c, lx, y - 12.2, 5.6)
      } else marks(c, '#d0a048', 0.6, [[lx, y - 8.4, lx, y - 5.8]])
      return
    }
    case 'bollard': {
      contact(c, x, y, 2.9, rich)
      const metal = mixHex('#7c8290', dk, 0.22)
      c.beginPath()
      c.moveTo(x - 2.7, y)
      c.lineTo(x - 2.6, y - 1)
      c.lineTo(x - 2, y - 1.6)
      c.lineTo(x - 2, y - 5.9)
      c.lineTo(x - 2.5, y - 6.4)
      c.quadraticCurveTo(x - 2.3, y - 8.3, x, y - 8.3)
      c.quadraticCurveTo(x + 2.3, y - 8.3, x + 2.5, y - 6.4)
      c.lineTo(x + 2, y - 5.9)
      c.lineTo(x + 2, y - 1.6)
      c.lineTo(x + 2.6, y - 1)
      c.lineTo(x + 2.7, y)
      c.closePath()
      body(c, metal, rich)
      c.fillStyle = mixHex(o.hue, metal, 0.15)
      c.fillRect(x - 2, y - 4.7, 4, 1.4)
      if (rich) {
        // paint worn to the metal, cast collar and foot, rust in the joint
        c.fillStyle = metal
        c.fillRect(x - 0.9, y - 4.7, 0.7, 0.5)
        c.fillRect(x + 0.7, y - 3.7, 0.9, 0.4)
        marks(c, cool(0.46), 0.4, [[x - 2.5, y - 6.1, x, y - 5.6, x + 2.5, y - 6.1], [x - 2.5, y - 1.3, x, y - 0.9, x + 2.5, y - 1.3]])
        marks(c, warm(0.5), 0.35, [[x - 2.4, y - 6.6, x - 1, y - 6.3, x + 0.4, y - 6.3], [x - 2, y - 4.75, x + 0.8, y - 4.75]])
        dots(c, 'rgba(164,92,52,0.42)', [[x + 0.5, y - 1.7, 0.9, 0.45], [x + 1.2, y - 2.5, 0.25, 0.8]])
        round(c, x, 2.5, y - 8.3, y, 1.05)
        dots(c, 'rgba(255,246,226,0.55)', [[x - 1, y - 7.4, 0.7, 0.35, -0.4], [x - 1.2, y - 2.9, 0.2, 0.9]])
        c.restore()
      }
      if (o.snow) snowCap(c, x, y - 8.2, 2)
      return
    }
    case 'railing': {
      // one tile of a three-tile railing: rails run edge to edge so the slots join (opaque bands, no seam), posts stand at the slot ends
      const x0 = x - 8
      const wood = mixHex('#7e5e46', dk, 0.18)
      const rim = mixHex(wood, LINE, 0.6)
      for (const [ry, h] of [[-8.1, 1.7], [-4.7, 1.5]] as const) {
        c.fillStyle = rim
        c.fillRect(x0, y + ry, 16, h)
        c.fillStyle = wood
        c.fillRect(x0, y + ry + 0.3, 16, h - 0.65)
        if (!rich) continue
        c.fillStyle = mixHex(wood, '#ffe0ac', 0.34)
        c.fillRect(x0, y + ry + 0.25, 16, 0.35)
        c.fillStyle = mixHex(wood, LINE, 0.24)
        c.fillRect(x0, y + ry + h - 0.62, 16, 0.3)
        marks(c, rim, 0.22, [[x0 + 3 + v * 2, y + ry + 0.75, x0 + 6 + v * 2, y + ry + 0.85], [x0 + 9 + v * 2, y + ry + 0.9, x0 + 11.4 + v * 2, y + ry + 0.75]])
      }
      const posts = role === 'L' ? [x0 + 1.4] : role === 'R' ? [x0 + 14.6] : role === 'M' ? [x] : [x0 + 1.4, x0 + 14.6]
      for (const px of posts) {
        dots(c, 'rgba(22,12,32,0.26)', [[px + 0.2, y + 0.6, 1.9, 0.7]])
        // the post shades the rails to its right
        if (rich) {
          c.fillStyle = cool(0.3)
          c.fillRect(px + 1, y - 7.8, 0.6, 1.1)
          c.fillRect(px + 1, y - 4.4, 0.6, 0.9)
        }
        c.beginPath()
        c.moveTo(px - 1, y + 0.1)
        c.lineTo(px - 1, y - 8.8)
        c.lineTo(px, y - 9.5)
        c.lineTo(px + 1, y - 8.8)
        c.lineTo(px + 1, y + 0.1)
        c.closePath()
        paint(c, mixHex(wood, '#ffe0ac', 0.08), rim)
        if (!rich) continue
        c.fillStyle = cool(0.28)
        c.fillRect(px + 0.25, y - 8.6, 0.7, 8.6)
        marks(c, warm(0.5), 0.35, [[px - 0.6, y - 8.7, px - 0.6, y - 0.8], [px - 0.6, y - 8.8, px, y - 9.2]])
        dots(c, '#33242c', [[px - 0.05, y - 7.2, 0.34, 0.34], [px - 0.05, y - 3.9, 0.34, 0.34]])
        dots(c, warm(0.7), [[px - 0.15, y - 7.3, 0.13, 0.13], [px - 0.15, y - 4, 0.13, 0.13]])
      }
      if (o.snow) {
        c.fillStyle = '#eef5ff'
        c.fillRect(x0, y - 8.5, 16, 0.9)
      }
      return
    }
    case 'bench': {
      contact(c, x, y, 6, rich)
      const wood = mixHex('#9a6a44', o.hue, 0.1)
      const iron = mixHex('#433848', dk, 0.2)
      const rim = mixHex(wood, LINE, 0.6)
      if (rich) {
        // dim air under the seat, then cast legs with splayed feet and an arm scroll
        c.fillStyle = cool(0.16)
        c.fillRect(x - 4.4, y - 3, 8.8, 3)
        for (const s of [-1, 1]) {
          const lx = x + s * 4.7
          marks(c, mixHex(iron, LINE, 0.5), 1.15, [[lx, y - 8.6, lx - s * 0.5, y - 4, lx + s * 0.1, y - 0.3]])
          marks(c, mixHex(iron, LINE, 0.5), 0.9, [[lx - 0.9, y - 0.3, lx + 0.9, y - 0.3]])
          marks(c, bounce(0.45), 0.3, [[lx - 0.3, y - 3, lx - 0.2, y - 0.8]])
        }
      } else {
        c.fillStyle = iron
        c.fillRect(x - 5.2, y - 8.4, 1, 8.4)
        c.fillRect(x + 4.2, y - 8.4, 1, 8.4)
      }
      // slats: two in the back, a deep seat with a lit top and a shaded nose
      for (const [sy, h, t] of [[-9, 1.35, 0.06], [-7, 1.35, 0], [-4.5, 1.7, 0.1]] as const) {
        c.beginPath()
        c.roundRect(x - 6, y + sy, 12, h, 0.35)
        paint(c, mixHex(wood, '#ffe0ac', t), rim)
        c.fillStyle = warm(rich ? 0.42 : 0.3)
        c.fillRect(x - 5.7, y + sy + 0.15, 11.4, 0.4)
        if (!rich) continue
        c.fillStyle = cool(0.26)
        c.fillRect(x - 5.8, y + sy + h - 0.5, 11.6, 0.4)
        c.fillRect(x + 3.6, y + sy + 0.1, 2.2, h - 0.2)
        marks(c, cool(0.28), 0.25, [[x - 3.4 + t * 20, y + sy + 0.8, x - 0.6 + t * 10, y + sy + 0.7], [x + 1, y + sy + 0.75, x + 3, y + sy + 0.85]])
      }
      if (rich) dots(c, '#33242c', [[x - 4.7, y - 8.35, 0.3, 0.3], [x + 4.7, y - 8.35, 0.3, 0.3], [x - 4.7, y - 6.35, 0.3, 0.3], [x + 4.7, y - 6.35, 0.3, 0.3]])
      if (o.snow) {
        snowCap(c, x, y - 9.1, 5.8)
        snowCap(c, x, y - 4.7, 5.8)
      }
      return
    }
    case 'cairn': {
      contact(c, x, y, 4.4, rich)
      const st = mixHex('#8a8680', dk, 0.15)
      // three split stones, each with its own tilt and tone; the upper one shades the one below
      let top = y + 0.1
      let i = 0
      for (const [w, h, dx, t] of [[4.5, 4, 0, 0], [3.3, 3.3, 0.6 - v, 0.12], [2.1, 2.8, v - 0.4, 0.04]] as const) {
        const cx = x + dx
        const sk = (i % 2 ? -1 : 1) * 0.5
        const fill = mixHex(st, i === 1 ? '#f4dcb8' : '#b8bccc', t + 0.06)
        if (!rich) {
          c.beginPath()
          c.ellipse(cx, top - h / 2, w, h / 2, 0, 0, Math.PI * 2)
          paint(c, fill)
          top -= h * 0.93
          i++
          continue
        }
        c.beginPath()
        c.moveTo(cx - w, top - h * 0.38)
        c.quadraticCurveTo(cx - w * 0.92, top - h * 0.92 - sk * 0.4, cx - w * 0.35, top - h)
        c.lineTo(cx + w * 0.42, top - h + sk * 0.5)
        c.quadraticCurveTo(cx + w * 0.98, top - h * 0.8, cx + w, top - h * 0.34)
        c.quadraticCurveTo(cx + w * 0.86, top, cx + w * 0.4, top)
        c.lineTo(cx - w * 0.55, top)
        c.quadraticCurveTo(cx - w, top, cx - w, top - h * 0.38)
        c.closePath()
        body(c, fill, true)
        // lit crown plane, broken face turned away from the light, shade where it sits
        c.fillStyle = warm(0.34)
        c.beginPath()
        c.moveTo(cx - w, top - h * 0.5)
        c.lineTo(cx - w * 0.5, top - h * 0.66)
        c.lineTo(cx + w * 0.5, top - h * 0.7)
        c.lineTo(cx + w * 0.4, top - h)
        c.lineTo(cx - w, top - h)
        c.fill()
        c.fillStyle = cool(0.22)
        c.beginPath()
        c.moveTo(cx + w * 0.5, top - h * 0.72)
        c.lineTo(cx + w * 0.2, top)
        c.lineTo(cx + w, top)
        c.lineTo(cx + w, top - h * 0.7)
        c.fill()
        c.fillStyle = cool(0.24)
        c.fillRect(cx - w, top - h * 0.2, w * 2, h * 0.2)
        c.restore()
        top -= h * 0.93
        i++
      }
      if (rich) dots(c, mixHex(GREEN, '#dcec9c', 0.25), [[x - 3.1, y - 3, 0.8, 0.32, -0.5], [x - 2.3, y - 3.5, 0.5, 0.25]])
      if (o.snow) snowCap(c, x + v - 0.4, top + 0.3, 1.9)
      return
    }
    case 'reeds': {
      // tapered blades, never a pale spike: a dark back row, a leaf-green front row lit on the left edge
      const base = mixHex(GREEN, dk, 0.4)
      const n = rich ? 7 : 5
      if (rich) dots(c, 'rgba(22,12,32,0.22)', [[x + 0.3, y + 0.5, 4.8, 0.9]])
      const tips: number[][] = []
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1)
        const bx = x - 3.2 + u * 6.4
        const h = 5.6 + hash01(i, Math.floor(v * 977), 55) * 4.2
        const lean = (u - 0.5) * 4 + (v - 0.5) * 1.6
        const back = i % 2 === 1
        c.fillStyle = back ? base : mixHex(base, '#90b45c', 0.42)
        c.beginPath()
        c.moveTo(bx - 0.65, y + 0.3)
        c.quadraticCurveTo(bx - 0.5 + lean * 0.25, y - h * 0.6, bx + lean, y - h)
        c.quadraticCurveTo(bx + 0.75 + lean * 0.3, y - h * 0.5, bx + 0.65, y + 0.3)
        c.fill()
        if (!back) tips.push([bx - 0.2, y - 0.4, bx - 0.1 + lean * 0.3, y - h * 0.55, bx + lean * 0.85, y - h * 0.88])
      }
      if (rich) marks(c, 'rgba(206,222,134,0.5)', 0.28, tips)
      // cattails on their own stalks
      marks(c, mixHex('#7a8444', dk, 0.3), 0.45, [[x - 0.6, y, x - 1, y - 5, x - 0.9, y - 11.2], [x + 1.4, y, x + 1.7, y - 5, x + 2.2, y - 10.4]])
      const heads = [[x - 0.95, y - 8.5, 0.85, 1.9, 0], [x + 2.05, y - 7.8, 0.8, 1.8, 0.08]]
      dots(c, '#5c3826', heads)
      if (rich) {
        dots(c, '#8c5c3c', heads.map(([a, b, , ry, t]) => [a - 0.22, b - 0.1, 0.42, ry - 0.4, t]))
        c.fillStyle = cool(0.2)
        c.fillRect(x - 3.9, y - 1, 7.8, 1.1)
      }
      return
    }
    case 'bale': {
      contact(c, x, y, 5.4, rich)
      const straw = mixHex(mixHex('#cca850', o.hue, 0.06), dk, 0.06)
      // loose ends first, so the block sits over them
      if (rich) marks(c, mixHex(straw, LINE, 0.28), 0.4, [[x - 5, y - 1, x - 6.3, y - 0.2], [x - 5, y - 5.2, x - 6.1, y - 6], [x + 5, y - 2, x + 6.2, y - 2.6], [x + 4.6, y - 0.6, x + 6.3, y + 0.1], [x - 2.6, y - 7.3, x - 3.4, y - 8.3], [x + 3.4, y - 7.3, x + 4.4, y - 8.1]])
      c.beginPath()
      c.roundRect(x - 5.2, y - 7.5, 10.4, 7.5, 1.5)
      body(c, straw, rich)
      const cord = mixHex('#7c5428', dk, 0.2)
      if (!rich) {
        marks(c, cord, 0.7, [[x - 1.8, y - 7.4, x - 1.8, y], [x + 2, y - 7.4, x + 2, y]])
        marks(c, 'rgba(255,238,170,0.5)', 0.5, [0, 1, 2, 3].map((i) => [x - 4.4 + i * 2.8, y - 6.4 + (i % 2), x - 3.4 + i * 2.8, y - 5 + (i % 2)]))
        if (o.snow) snowCap(c, x, y - 7.6, 5)
        return
      }
      // packed straw: short stalks in two tones
      const dark: number[][] = []
      const light: number[][] = []
      for (let i = 0; i < 14; i++) {
        const sx = x - 5 + (i % 4) * 2.6 + hash01(i, 3, 61)
        const sy = y - 6.5 + Math.floor(i / 4) * 1.8 + hash01(i, 5, 62) * 0.7
        ;(i % 2 ? light : dark).push([sx, sy, sx + 1.7, sy + (hash01(i, 7, 63) - 0.5) * 1.1])
      }
      marks(c, cool(0.26), 0.35, dark)
      marks(c, 'rgba(255,242,184,0.6)', 0.35, light)
      c.fillStyle = warm(0.28)
      c.fillRect(x - 5.2, y - 7.5, 10.4, 1.3)
      round(c, x, 5.2, y - 7.5, y, 0.85)
      // cords bite into the block
      marks(c, cool(0.3), 1.2, [[x - 1.5, y - 7.5, x - 1, y - 3.8, x - 1.5, y], [x + 2.3, y - 7.5, x + 2.8, y - 3.8, x + 2.3, y]])
      marks(c, cord, 0.6, [[x - 1.9, y - 7.5, x - 1.4, y - 3.8, x - 1.9, y], [x + 1.9, y - 7.5, x + 2.4, y - 3.8, x + 1.9, y]])
      marks(c, warm(0.45), 0.25, [[x - 2.1, y - 7.2, x - 1.6, y - 3.8, x - 2.1, y - 1.4], [x + 1.7, y - 7.2, x + 2.2, y - 3.8, x + 1.7, y - 1.4]])
      c.restore()
      if (o.snow) snowCap(c, x, y - 7.6, 5)
      return
    }
    case 'mound': {
      // snow or sand drift against the edge
      const snowy = o.snow
      const col = snowy ? '#e6effb' : mixHex(mixHex(o.tileLight, '#e0c488', 0.5), dk, 0.06)
      dots(c, snowy ? 'rgba(86,106,158,0.3)' : 'rgba(40,24,30,0.22)', [[x, y + 0.6, 6, 1.2]])
      c.beginPath()
      c.moveTo(x - 6.2, y + 0.2)
      c.bezierCurveTo(x - 4.2, y - 0.8, x - 3, y - 4.4, x - 0.4, y - 4.4)
      c.bezierCurveTo(x + 2, y - 4.4, x + 2.8, y - 1, x + 6.2, y + 0.2)
      c.closePath()
      if (!rich) {
        paint(c, col, snowy ? '#9aaed0' : outline(col))
        return
      }
      const shade = snowy ? 'rgba(84,104,164,' : 'rgba(58,28,48,'
      c.fillStyle = col
      c.fill()
      c.strokeStyle = snowy ? '#8ea2c8' : mixHex(col, LINE, 0.5)
      c.lineWidth = 0.7
      c.stroke()
      c.save()
      c.clip()
      // slip face falls away from a soft crest; wind ripples follow the slope
      for (const [k, a] of [[0, 0.16], [1.5, 0.16]] as const) {
        c.fillStyle = `${shade}${a})`
        c.beginPath()
        c.moveTo(x - 0.2 + k * 0.8, y - 4.6)
        c.bezierCurveTo(x + 1.8 + k * 0.4, y - 3, x - 0.4 + k, y - 1.6, x + 1.4 + k, y + 0.3)
        c.lineTo(x + 6.2, y + 0.3)
        c.lineTo(x + 2, y - 4.6)
        c.fill()
      }
      marks(c, `${shade}0.3)`, 0.35, [[x - 4, y - 1.2, x - 2, y - 0.5, x + 0.6, y - 1.3], [x - 3.2, y - 2.4, x - 1.6, y - 1.8, x + 0.3, y - 2.6], [x - 5, y - 0.2, x - 2, y + 0.2, x + 1, y - 0.3]])
      marks(c, 'rgba(255,248,222,0.7)', 0.45, [[x - 3.6, y - 2.1, x - 2.4, y - 4, x - 0.5, y - 4.1], [x - 3.2, y - 1.3, x - 1.8, y - 0.8, x - 0.2, y - 1.4]])
      if (snowy) dots(c, '#ffffff', [[x - 2.2, y - 2.7, 0.25, 0.25], [x - 0.9, y - 1.9, 0.2, 0.2], [x + 1.4, y - 2.5, 0.2, 0.2]])
      c.restore()
      if (!snowy) {
        const peb = [[x + 3.5, y - 0.3, 0.8, 0.55], [x + 4.7, y, 0.5, 0.4], [x - 4.2, y - 0.1, 0.6, 0.4]]
        dots(c, mixHex(col, LINE, 0.5), peb)
        dots(c, mixHex(col, LINE, 0.18), peb.map(([a, b, rx, ry]) => [a - 0.12, b - 0.14, rx * 0.7, ry * 0.6]))
      }
      return
    }
  }
}

/** surface accent of one walked tile (x0 = tile left, y = walked line); drawn before the prop so the prop stands on it */
export function drawAccent(c: CanvasRenderingContext2D, accent: Accent, x0: number, y: number, v: number, o: Ink) {
  const cx = x0 + 8
  switch (accent) {
    case 'wet': {
      const w = 4.2 + v * 2.2
      c.fillStyle = 'rgba(98,142,190,0.34)'
      c.beginPath()
      c.ellipse(cx, y + 1.7, w, 1.15, 0, 0, Math.PI * 2)
      c.fill()
      if (o.rich) {
        c.strokeStyle = 'rgba(236,246,255,0.6)'
        c.lineWidth = 0.55
        c.beginPath()
        c.moveTo(cx - w * 0.6, y + 1.3)
        c.quadraticCurveTo(cx - w * 0.1, y + 0.9, cx + w * 0.3, y + 1.2)
        c.stroke()
      }
      return
    }
    case 'moss': {
      c.fillStyle = 'rgba(70,118,64,0.55)'
      c.beginPath()
      c.ellipse(cx, y + 0.9, 4.6 + v * 2, 1.2, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = 'rgba(132,176,92,0.6)'
      c.beginPath()
      c.ellipse(cx - 0.8, y + 0.5, 2.4 + v, 0.6, 0, 0, Math.PI * 2)
      c.fill()
      if (o.rich) {
        c.strokeStyle = 'rgba(40,84,44,0.7)'
        c.lineWidth = 0.5
        c.beginPath()
        for (const dx of [-3, 0.5, 3.4]) {
          c.moveTo(cx + dx, y + 0.4)
          c.quadraticCurveTo(cx + dx + 0.5, y - 0.8, cx + dx + 1, y - 1.5)
        }
        c.stroke()
      }
      return
    }
    case 'rust': {
      // iron-stained run down the stone face under the walked edge
      c.fillStyle = 'rgba(168,90,48,0.3)'
      c.beginPath()
      c.roundRect(cx - 1.4, y + 1.2, 2.8, 8 + v * 5, 1.4)
      c.fill()
      c.fillStyle = 'rgba(196,112,60,0.28)'
      c.fillRect(cx - 0.4, y + 1.2, 0.8, 7 + v * 4)
      return
    }
    case 'dust': {
      c.fillStyle = 'rgba(218,188,132,0.62)'
      c.beginPath()
      c.ellipse(cx, y + 0.5, 5.4 + v * 1.4, 1.5, 0, Math.PI, Math.PI * 2)
      c.fill()
      if (o.rich) {
        c.fillStyle = 'rgba(248,226,170,0.6)'
        c.fillRect(cx - 2.6, y - 0.4, 2.2, 0.5)
        c.fillRect(cx + 1, y - 0.1, 1.4, 0.5)
      }
      return
    }
  }
}

/**
 * Wall accent painted onto a vertical stone face: x0, y0 = the tile's top-left; everything stays inside the tile (2 px inset) so the owning
 * cell draws it whole and translucent bits cannot double at a seam.
 */
export function drawWall(c: CanvasRenderingContext2D, kind: WallKind, x0: number, y0: number, v: number, o: Ink) {
  const cx = x0 + 8
  const rich = o.rich
  switch (kind) {
    case 'poster': {
      c.save()
      c.translate(cx, y0 + 8)
      c.rotate((v - 0.5) * 0.14)
      if (rich) {
        c.fillStyle = cool(0.26)
        c.fillRect(-2.8, -3.8, 6.7, 8.8)
      }
      // paper, its lower right corner peeled up
      c.beginPath()
      c.moveTo(-3.2, -4.4)
      c.lineTo(3.2, -4.4)
      c.lineTo(3.2, 2.6)
      c.lineTo(1.5, 4.4)
      c.lineTo(-3.2, 4.4)
      c.closePath()
      paint(c, '#e6dabe', '#6a5a48')
      c.fillStyle = mixHex(o.hue, '#3a2434', 0.12)
      c.fillRect(-2.5, -3.7, 5, 3.9)
      c.fillStyle = 'rgba(60,44,40,0.55)'
      c.fillRect(-2.5, 0.9, 5, 0.6)
      c.fillRect(-2.5, 2.2, 3.2, 0.5)
      if (rich) {
        // printed sun over two ridges
        dots(c, mixHex(o.hue, '#fff0c8', 0.72), [[0.9, -2.5, 0.8, 0.8]])
        c.fillStyle = mixHex(o.hue, '#2c1c38', 0.5)
        c.beginPath()
        c.moveTo(-2.5, 0.2)
        c.lineTo(-2.5, -0.9)
        c.lineTo(-1.1, -2.2)
        c.lineTo(0.2, -0.9)
        c.lineTo(1.2, -1.5)
        c.lineTo(2.5, -0.5)
        c.lineTo(2.5, 0.2)
        c.fill()
        // fold lines: a dark valley with a lit shoulder; the right half turns from the light
        marks(c, cool(0.2), 0.3, [[0, -4.3, 0, 4.3], [-3.1, 0.5, 3.1, 0.5]])
        marks(c, 'rgba(255,252,236,0.3)', 0.28, [[-0.3, -4.1, -0.3, 4.1], [-2.9, 0.2, 2.9, 0.2]])
        c.fillStyle = cool(0.09)
        c.fillRect(0, -4.3, 3.1, 6.9)
        c.fillStyle = '#b8a684'
        c.beginPath()
        c.moveTo(3.2, 2.6)
        c.quadraticCurveTo(1.7, 2.5, 1.5, 4.4)
        c.lineTo(1.1, 3)
        c.fill()
        dots(c, '#4a3a3c', [[-2.7, -4, 0.32, 0.32], [2.7, -4, 0.32, 0.32], [-2.7, 3.9, 0.32, 0.32]])
      } else {
        c.fillStyle = 'rgba(255,248,214,0.55)'
        c.fillRect(-3.6, -4.8, 1.8, 1)
        c.fillRect(1.8, -4.8, 1.8, 1)
      }
      c.restore()
      return
    }
    case 'banner': {
      const cloth = mixHex(o.hue, '#3a2434', 0.06)
      if (rich) {
        c.fillStyle = cool(0.24)
        c.fillRect(cx - 2.8, y0 + 3, 7.3, 8.6)
      }
      c.beginPath()
      c.moveTo(cx - 3.6, y0 + 2.8)
      c.lineTo(cx + 3.6, y0 + 2.8)
      c.quadraticCurveTo(cx + 3.3, y0 + 8, cx + 3.6, y0 + 12.8)
      c.lineTo(cx, y0 + 10.7)
      c.lineTo(cx - 3.6, y0 + 12.8)
      c.quadraticCurveTo(cx - 3.8, y0 + 8, cx - 3.6, y0 + 2.8)
      c.closePath()
      body(c, cloth, rich)
      // woven border and a lozenge
      const pale = mixHex(o.hue, '#ffeecb', 0.6)
      marks(c, pale, 0.5, [[cx - 3, y0 + 11.3, cx, y0 + 9.6], [cx, y0 + 9.6, cx + 3, y0 + 11.3]])
      c.fillStyle = pale
      c.beginPath()
      c.moveTo(cx, y0 + 4.6)
      c.lineTo(cx + 1.4, y0 + 6.6)
      c.lineTo(cx, y0 + 8.6)
      c.lineTo(cx - 1.4, y0 + 6.6)
      c.fill()
      if (rich) {
        dots(c, cloth, [[cx, y0 + 6.6, 0.5, 0.75]])
        // cloth falls in folds from the rod
        marks(c, cool(0.2), 1, [[cx - 1.9, y0 + 3, cx - 2.3, y0 + 7, cx - 1.8, y0 + 12], [cx + 1.1, y0 + 3, cx + 0.8, y0 + 7, cx + 1.3, y0 + 11.4], [cx + 3.3, y0 + 3, cx + 2.9, y0 + 8, cx + 3.4, y0 + 12.6]])
        marks(c, warm(0.3), 0.7, [[cx - 2.9, y0 + 3.4, cx - 3.1, y0 + 7, cx - 2.9, y0 + 11.6], [cx - 0.3, y0 + 3.4, cx - 0.6, y0 + 6, cx - 0.3, y0 + 9.6]])
        c.fillStyle = cool(0.26)
        c.fillRect(cx - 3.7, y0 + 2.8, 7.4, 0.8)
        c.restore()
      }
      c.fillStyle = '#4c3226'
      c.beginPath()
      c.roundRect(cx - 4.6, y0 + 1.9, 9.2, 1.1, 0.5)
      c.fill()
      if (rich) {
        marks(c, warm(0.42), 0.3, [[cx - 4, y0 + 2.2, cx + 3.6, y0 + 2.2]])
        dots(c, '#b88a48', [[cx - 4.7, y0 + 2.45, 0.75, 0.75], [cx + 4.7, y0 + 2.45, 0.75, 0.75]])
      }
      return
    }
    case 'plaque': {
      const stone = mixHex(o.tileLight, o.tileDark, 0.3)
      if (rich) {
        c.fillStyle = cool(0.3)
        c.beginPath()
        c.roundRect(cx - 4.1, y0 + 6.1, 8.9, 5.6, 0.9)
        c.fill()
      }
      c.beginPath()
      c.roundRect(cx - 4.3, y0 + 5.2, 8.6, 5.8, 0.8)
      paint(c, stone, mixHex(stone, LINE, 0.62))
      if (rich) {
        // bevel: lit top and left, shaded bottom and right, a sunk field
        marks(c, warm(0.55), 0.5, [[cx - 3.8, y0 + 5.7, cx + 3.7, y0 + 5.7], [cx - 3.8, y0 + 5.9, cx - 3.8, y0 + 10.3]])
        marks(c, cool(0.34), 0.5, [[cx - 3.5, y0 + 10.5, cx + 3.8, y0 + 10.5], [cx + 3.8, y0 + 6, cx + 3.8, y0 + 10.3]])
        c.fillStyle = cool(0.13)
        c.fillRect(cx - 3.1, y0 + 6.4, 6.2, 3.4)
        marks(c, warm(0.4), 0.28, [[cx - 2.2, y0 + 7.65, cx + 2.2, y0 + 7.65], [cx - 2.2, y0 + 9.25, cx + 0.8, y0 + 9.25]])
        c.fillStyle = warm(0.1)
        c.beginPath()
        c.moveTo(cx - 2.4, y0 + 6.4)
        c.lineTo(cx - 0.6, y0 + 6.4)
        c.lineTo(cx - 2.2, y0 + 9.8)
        c.lineTo(cx - 3.1, y0 + 9.8)
        c.fill()
      }
      c.fillStyle = cool(0.55)
      c.fillRect(cx - 2.3, y0 + 7, 4.6, 0.5)
      c.fillRect(cx - 2.3, y0 + 8.6, 3.1, 0.5)
      if (rich) {
        const pins = [[cx - 3.6, y0 + 5.95], [cx + 3.6, y0 + 5.95], [cx - 3.6, y0 + 10.25], [cx + 3.6, y0 + 10.25]]
        dots(c, '#3a2c34', pins.map(([a, b]) => [a, b, 0.36, 0.36]))
        dots(c, warm(0.7), pins.map(([a, b]) => [a - 0.1, b - 0.12, 0.14, 0.14]))
      }
      return
    }
    case 'bracket': {
      const iron = '#43363f'
      const edge = '#1f1622'
      if (rich) {
        // wall plate with two bolts
        c.fillStyle = edge
        c.fillRect(cx - 6, y0 + 3.6, 1.5, 7)
        c.fillStyle = iron
        c.fillRect(cx - 5.8, y0 + 3.9, 1, 6.4)
        dots(c, 'rgba(220,206,206,0.65)', [[cx - 5.35, y0 + 4.7, 0.28, 0.28], [cx - 5.35, y0 + 9.4, 0.28, 0.28]])
      }
      const arm = [[cx - 5, y0 + 4.9, cx + 1.2, y0 + 4.9], [cx - 4.8, y0 + 9.2, cx - 3.6, y0 + 7.6, cx - 1.4, y0 + 5]]
      marks(c, edge, 1.1, arm)
      if (rich) {
        marks(c, iron, 0.6, arm)
        marks(c, warm(0.45), 0.25, [[cx - 4.6, y0 + 4.65, cx + 0.8, y0 + 4.65]])
        marks(c, edge, 0.5, [[cx + 1, y0 + 4.9, cx + 2, y0 + 4.2, cx + 1.3, y0 + 3.7], [cx, y0 + 4.9, cx, y0 + 6]])
      }
      // lamp: roof, tapered glass, foot
      c.beginPath()
      c.moveTo(cx - 1.9, y0 + 7.1)
      c.lineTo(cx + 1.9, y0 + 7.1)
      c.lineTo(cx + 1.3, y0 + 11)
      c.lineTo(cx - 1.3, y0 + 11)
      c.closePath()
      paint(c, '#f4b85c', edge)
      dots(c, '#ffe6a8', [[cx, y0 + 9.2, 0.8, 1.3]])
      c.fillStyle = edge
      c.beginPath()
      c.moveTo(cx - 2.4, y0 + 7.3)
      c.lineTo(cx - 0.5, y0 + 5.7)
      c.lineTo(cx + 0.5, y0 + 5.7)
      c.lineTo(cx + 2.4, y0 + 7.3)
      c.fill()
      if (rich) {
        c.fillStyle = edge
        c.fillRect(cx - 1.5, y0 + 10.8, 3, 0.6)
        glow(c, cx, y0 + 9, 5.6)
      }
      return
    }
    case 'vine': {
      const stem = mixHex(mixHex('#6a7a44', o.tileDark, 0.4), LINE, 0.1)
      const sx = (t: number) => cx - 1.6 + v * 2 + Math.sin(t * 4.2 + v) * 2
      const run = [[sx(0), y0, sx(0.14), y0 + 2, sx(0.3), y0 + 4], [sx(0.3), y0 + 4, sx(0.45), y0 + 6, sx(0.62), y0 + 8.2], [sx(0.62), y0 + 8.2, sx(0.8), y0 + 10.6, sx(0.96), y0 + 12.8]]
      marks(c, stem, 0.75, run)
      const n = rich ? 7 : 5
      const deep: number[][] = []
      const fill: number[][] = []
      const lit: number[][] = []
      for (let i = 0; i < n; i++) {
        const t = (i + 0.4) / n
        const s = i % 2 ? 1 : -1
        const r = 1.75 - t * 0.5
        const lx = sx(t) + s * 1.6
        const ly = y0 + 1.5 + t * 11
        deep.push([lx + 0.35, ly + 0.45, r + 0.2, r * 0.62 + 0.2, s * 0.55])
        fill.push([lx, ly, r, r * 0.62, s * 0.55])
        lit.push([lx - s * r * 0.55, ly - s * r * 0.3, lx + s * r * 0.75, ly + s * r * 0.42])
      }
      if (rich) dots(c, mixHex(mixHex(GREEN, o.tileDark, 0.5), LINE, 0.3), deep)
      dots(c, mixHex(mixHex(GREEN, '#c8e08a', 0.16), o.tileDark, 0.1), rich ? fill.filter((_, i) => i % 3 !== 0) : fill)
      if (rich) {
        // every third leaf catches the sun; a pale midrib on each
        dots(c, mixHex(GREEN, '#d8ec94', 0.42), fill.filter((_, i) => i % 3 === 0))
        marks(c, 'rgba(226,240,170,0.5)', 0.28, lit)
      }
      return
    }
    case 'stain': {
      c.fillStyle = 'rgba(32,22,40,0.17)'
      c.beginPath()
      c.roundRect(cx - 1.3 + v * 2 - 1, y0, 2.6, 11 + v * 4, 1.3)
      c.fill()
      c.fillStyle = 'rgba(32,22,40,0.1)'
      c.fillRect(cx + 1.2 + v * 2 - 1, y0, 1.1, 7)
      return
    }
  }
}
