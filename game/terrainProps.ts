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
 *  - cheap: a handful of path calls per prop; the rich tier (`o.rich`) adds contact-shadow layers, glints and glows only.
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
  // Shanghai: the Bund's lamps and benches -> the site's barrels, crates and rust -> lilong paper lamps, pots and sacks -> the Pearl's railings and lanterns -> Yu Garden's rocks, reeds and moss -> maglev bollards and railings
  sanghay: [
    { props: ['lantern', 'bench', 'bollard', 'railing'], wall: ['poster', 'banner'], accent: 'wet', hue: '#e8305a' },
    { props: ['barrel', 'crate', 'bollard'], wall: ['stain', 'bracket'], accent: 'rust', hue: '#e8a43a' },
    { props: ['paperLamp', 'pot', 'planter', 'sack'], wall: ['vine', 'stain', 'poster'], hue: '#d8302e' },
    { props: ['railing', 'planter', 'lantern'], wall: ['plaque', 'banner'], hue: '#c88aaa', density: 0.14 },
    { props: ['cairn', 'pot', 'reeds', 'bench'], wall: ['vine', 'plaque'], accent: 'moss', hue: '#3aa088' },
    { props: ['bollard', 'railing', 'crate'], wall: ['plaque', 'bracket'], hue: '#6a9ad0', density: 0.12 },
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
    { props: ['paperLamp', 'planter', 'sack'], wall: ['poster', 'banner', 'bracket'], hue: '#e0a030', density: 0.2 },
    { props: ['reeds', 'bench', 'pot'], wall: ['vine'], accent: 'wet', hue: '#6a9a5a', density: 0.2 },
    { props: ['cairn', 'reeds', 'paperLamp'], wall: ['stain', 'plaque'], accent: 'moss', hue: '#d8483e' },
  ],
  // Isfahan: bazaar sacks -> the square's tiled planters -> the bridge's wet benches -> the pavilion's lanterns -> the minaret's bales
  isfahan: [
    { props: ['sack', 'barrel', 'crate'], wall: ['banner', 'poster'], hue: '#c8743c', density: 0.2 },
    { props: ['planter', 'pot', 'bench'], wall: ['plaque', 'banner'], hue: '#3a6ab8' },
    { props: ['bench', 'bollard', 'railing'], wall: ['stain', 'plaque'], accent: 'wet' },
    { props: ['lantern', 'planter', 'pot'], wall: ['bracket', 'plaque'], hue: '#2fa0a8' },
    { props: ['bale', 'sack', 'cairn'], wall: ['stain'], accent: 'dust', hue: '#c8a45a' },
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
  /** rich tier: soft shadow layers, glints, glows */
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

function glint(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, a = 0.4) {
  c.strokeStyle = `rgba(255,238,200,${a})`
  c.lineWidth = 0.6
  c.beginPath()
  c.moveTo(x0, y0)
  c.lineTo(x1, y1)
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

/**
 * Draws one ground prop standing on the walked edge: x = tile centre, y = the walked line, v = a 0..1 draw for small variation.
 * `role` is the railing's slot (L, M, R) or 'solo'. Everything stays within `hw` (<= 6.5) of x and `MAX_PROP_H` above y.
 */
export function drawProp(c: CanvasRenderingContext2D, kind: PropKind, x: number, y: number, v: number, role: Site['role'], o: Ink) {
  const dk = o.tileDark
  switch (kind) {
    case 'planter': {
      contact(c, x, y, 5, o.rich)
      const clay = mixHex(o.hue2 || CLAY, dk, 0.12)
      c.beginPath()
      c.moveTo(x - 4.8, y - 5)
      c.lineTo(x + 4.8, y - 5)
      c.lineTo(x + 3.8, y)
      c.lineTo(x - 3.8, y)
      c.closePath()
      paint(c, clay)
      c.fillStyle = mixHex(clay, '#fff0d0', 0.28)
      c.fillRect(x - 5.3, y - 5.9, 10.6, 1.5)
      const g = mixHex(GREEN, dk, 0.18)
      for (const [dx, dy, r] of [[-3, -7.4, 2.7], [0.2, -8.8, 3], [3.1, -7.5, 2.6]] as const) {
        c.beginPath()
        c.arc(x + dx, y + dy, r, 0, Math.PI * 2)
        paint(c, g)
      }
      c.fillStyle = mixHex(GREEN, '#e8f4b0', 0.45)
      c.beginPath()
      c.arc(x - 0.6, y - 9.6, 1.2, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = o.hue
      for (const dx of [-2, 2.4]) {
        c.beginPath()
        c.arc(x + dx, y - 9 - (dx > 0 ? -0.8 : 0.4), 0.95, 0, Math.PI * 2)
        c.fill()
      }
      if (o.snow) snowCap(c, x, y - 10.8, 3.4)
      return
    }
    case 'pot': {
      contact(c, x, y, 3.6, o.rich)
      const clay = mixHex(o.hue2 || CLAY, dk, 0.1)
      c.beginPath()
      c.moveTo(x - 2.2, y)
      c.bezierCurveTo(x - 4.4, y - 2, x - 4.2, y - 5, x - 2.4, y - 6.4)
      c.lineTo(x - 2.8, y - 7.4)
      c.lineTo(x + 2.8, y - 7.4)
      c.lineTo(x + 2.4, y - 6.4)
      c.bezierCurveTo(x + 4.2, y - 5, x + 4.4, y - 2, x + 2.2, y)
      c.closePath()
      paint(c, clay)
      c.fillStyle = o.hue
      c.fillRect(x - 3.6, y - 4.2, 7.2, 0.9)
      if (o.rich) glint(c, x - 2.7, y - 5.8, x - 3, y - 3.2)
      c.strokeStyle = mixHex(GREEN, dk, 0.3)
      c.lineWidth = 0.8
      c.beginPath()
      c.moveTo(x, y - 7.4)
      c.quadraticCurveTo(x - 2 + v * 2, y - 10, x - 3 + v * 3, y - 12)
      c.moveTo(x, y - 7.4)
      c.quadraticCurveTo(x + 2, y - 10, x + 3.2, y - 11)
      c.stroke()
      c.fillStyle = mixHex(GREEN, '#e8f4b0', 0.3)
      c.beginPath()
      c.ellipse(x - 2.6 + v * 2.6, y - 11.8, 1.6, 0.9, -0.5, 0, Math.PI * 2)
      c.ellipse(x + 3.2, y - 11, 1.5, 0.85, 0.5, 0, Math.PI * 2)
      c.fill()
      if (o.snow) snowCap(c, x, y - 7.6, 2.9)
      return
    }
    case 'crate': {
      contact(c, x, y, 4.8, o.rich)
      const wood = mixHex(WOOD, o.hue, 0.1)
      c.beginPath()
      c.rect(x - 4.5, y - 8.6, 9, 8.6)
      paint(c, wood)
      c.strokeStyle = outline(wood)
      c.lineWidth = 0.6
      c.beginPath()
      c.moveTo(x - 4.5, y - 4.3)
      c.lineTo(x + 4.5, y - 4.3)
      c.moveTo(x - 3.6, y - 7.8)
      c.lineTo(x + 3.6, y - 0.8)
      c.stroke()
      c.fillStyle = 'rgba(255,238,200,0.32)'
      c.fillRect(x - 4.2, y - 8.3, 8.4, 0.8)
      c.fillStyle = 'rgba(30,16,30,0.22)'
      c.fillRect(x - 4.2, y - 1.6, 8.4, 1.2)
      if (o.snow) snowCap(c, x, y - 8.9, 4.4)
      return
    }
    case 'sack': {
      contact(c, x, y, 4.3, o.rich)
      const cloth = mixHex('#c8b48a', o.hue, 0.12)
      c.beginPath()
      c.moveTo(x - 3.6, y)
      c.bezierCurveTo(x - 5.2, y - 2.4, x - 4.2, y - 5.2, x - 1.8, y - 6.2)
      c.lineTo(x - 1.2, y - 7.6)
      c.lineTo(x + 1.2, y - 7.6)
      c.lineTo(x + 1.8, y - 6.2)
      c.bezierCurveTo(x + 4.2, y - 5.2, x + 5.2, y - 2.4, x + 3.6, y)
      c.closePath()
      paint(c, cloth)
      c.strokeStyle = outline(cloth)
      c.lineWidth = 0.8
      c.beginPath()
      c.moveTo(x - 1.5, y - 6.1)
      c.lineTo(x + 1.5, y - 6.1)
      c.stroke()
      if (o.rich) glint(c, x - 2.6, y - 4.8, x - 3.3, y - 2.2, 0.3)
      if (o.snow) snowCap(c, x, y - 7.7, 2.2)
      return
    }
    case 'barrel': {
      contact(c, x, y, 4.4, o.rich)
      const wood = mixHex('#8c5c38', o.hue, 0.08)
      c.beginPath()
      c.moveTo(x - 3.3, y)
      c.bezierCurveTo(x - 5, y - 3, x - 5, y - 7, x - 3.3, y - 10)
      c.lineTo(x + 3.3, y - 10)
      c.bezierCurveTo(x + 5, y - 7, x + 5, y - 3, x + 3.3, y)
      c.closePath()
      paint(c, wood)
      c.strokeStyle = '#3a2a30'
      c.lineWidth = 0.9
      c.beginPath()
      c.moveTo(x - 4.3, y - 2.6)
      c.lineTo(x + 4.3, y - 2.6)
      c.moveTo(x - 4.3, y - 7.4)
      c.lineTo(x + 4.3, y - 7.4)
      c.stroke()
      if (o.rich) glint(c, x - 3.2, y - 8.6, x - 3.7, y - 3.4, 0.34)
      if (o.snow) snowCap(c, x, y - 10, 3.6)
      return
    }
    case 'lantern': {
      contact(c, x, y, 2.6, o.rich)
      const iron = mixHex('#3a3040', dk, 0.2)
      c.fillStyle = iron
      c.fillRect(x - 1.7, y - 2, 3.4, 2)
      c.fillRect(x - 0.6, y - 12, 1.2, 10.2)
      c.beginPath()
      c.rect(x - 2.4, y - 17.2, 4.8, 5.4)
      paint(c, iron, outline(iron))
      c.fillStyle = '#ffd98a'
      c.fillRect(x - 1.6, y - 16.4, 3.2, 3.8)
      c.fillStyle = 'rgba(255,255,236,0.7)'
      c.fillRect(x - 0.8, y - 15.6, 1.4, 2)
      c.beginPath()
      c.moveTo(x - 3, y - 17.2)
      c.lineTo(x + 3, y - 17.2)
      c.lineTo(x, y - 19.4)
      c.closePath()
      paint(c, iron, outline(iron))
      if (o.rich) glow(c, x, y - 14.4, 6.4)
      if (o.snow) snowCap(c, x, y - 19.3, 2.2)
      return
    }
    case 'paperLamp': {
      contact(c, x, y, 2.2, o.rich)
      c.strokeStyle = mixHex('#5a3a2a', dk, 0.2)
      c.lineWidth = 1.1
      c.beginPath()
      c.moveTo(x - 1, y)
      c.lineTo(x - 1, y - 14.4)
      c.quadraticCurveTo(x - 0.8, y - 15.8, x + 1.6, y - 15.6)
      c.stroke()
      const red = mixHex('#d8483e', o.hue, 0.2)
      c.beginPath()
      c.ellipse(x + 1.6, y - 12.2, 3.1, 3.5, 0, 0, Math.PI * 2)
      paint(c, red)
      c.strokeStyle = 'rgba(255,200,140,0.5)'
      c.lineWidth = 0.5
      c.beginPath()
      c.ellipse(x + 1.6, y - 12.2, 1.4, 3.4, 0, 0, Math.PI * 2)
      c.moveTo(x - 1.2, y - 12.2)
      c.lineTo(x + 4.4, y - 12.2)
      c.stroke()
      c.fillStyle = '#e0b04a'
      c.fillRect(x + 0.6, y - 16, 2, 0.9)
      c.fillRect(x + 0.6, y - 8.6, 2, 0.9)
      c.fillStyle = '#e0b04a'
      c.fillRect(x + 1.3, y - 7.8, 0.6, 2.4)
      if (o.rich) glow(c, x + 1.6, y - 12.2, 6)
      return
    }
    case 'bollard': {
      contact(c, x, y, 2.9, o.rich)
      const body = mixHex('#8a8f9c', dk, 0.18)
      c.beginPath()
      c.moveTo(x - 2.3, y)
      c.lineTo(x - 2.3, y - 5.6)
      c.quadraticCurveTo(x - 2.3, y - 7.6, x, y - 7.6)
      c.quadraticCurveTo(x + 2.3, y - 7.6, x + 2.3, y - 5.6)
      c.lineTo(x + 2.3, y)
      c.closePath()
      paint(c, body)
      c.fillStyle = o.hue
      c.fillRect(x - 2.3, y - 4.6, 4.6, 1.2)
      if (o.rich) glint(c, x - 1.5, y - 6.6, x - 1.6, y - 1, 0.34)
      if (o.snow) snowCap(c, x, y - 7.6, 2)
      return
    }
    case 'railing': {
      // one tile of a three-tile railing: rails run edge to edge so the slots join, posts stand at the slot ends
      const x0 = x - 8
      const wood = mixHex('#7a5a44', dk, 0.18)
      c.strokeStyle = outline(wood)
      c.lineWidth = 1.7
      c.beginPath()
      c.moveTo(x0, y - 7.4)
      c.lineTo(x0 + 16, y - 7.4)
      c.moveTo(x0, y - 4.2)
      c.lineTo(x0 + 16, y - 4.2)
      c.stroke()
      c.strokeStyle = wood
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(x0, y - 7.4)
      c.lineTo(x0 + 16, y - 7.4)
      c.moveTo(x0, y - 4.2)
      c.lineTo(x0 + 16, y - 4.2)
      c.stroke()
      const posts = role === 'L' ? [x0 + 1.4] : role === 'R' ? [x0 + 14.6] : role === 'M' ? [x] : [x0 + 1.4, x0 + 14.6]
      for (const px of posts) {
        c.fillStyle = mixHex(wood, '#fff0d0', 0.12)
        c.fillRect(px - 0.8, y - 8.6, 1.6, 8.6)
        c.strokeStyle = outline(wood)
        c.lineWidth = 0.5
        c.strokeRect(px - 0.8, y - 8.6, 1.6, 8.6)
        c.fillStyle = 'rgba(22,12,32,0.26)'
        c.fillRect(px - 1.3, y - 0.2, 2.6, 1)
      }
      if (o.rich) glint(c, x0, y - 7.9, x0 + 16, y - 7.9, 0.28)
      if (o.snow) {
        c.fillStyle = '#eef5ff'
        c.fillRect(x0, y - 8.3, 16, 1)
      }
      return
    }
    case 'bench': {
      contact(c, x, y, 6, o.rich)
      const wood = mixHex('#9a6a44', o.hue, 0.1)
      const iron = mixHex('#3a3040', dk, 0.2)
      c.fillStyle = iron
      c.fillRect(x - 5.4, y - 8, 1, 8)
      c.fillRect(x + 4.4, y - 8, 1, 8)
      c.beginPath()
      c.rect(x - 6, y - 4.6, 12, 1.6)
      paint(c, wood)
      c.beginPath()
      c.rect(x - 6, y - 8.2, 12, 1.5)
      paint(c, wood)
      c.fillStyle = 'rgba(255,238,200,0.3)'
      c.fillRect(x - 5.6, y - 8, 11.2, 0.5)
      if (o.snow) {
        snowCap(c, x, y - 8.3, 5.8)
        snowCap(c, x, y - 4.7, 5.8)
      }
      return
    }
    case 'cairn': {
      contact(c, x, y, 4.2, o.rich)
      const st = mixHex('#8a8680', dk, 0.15)
      let top = y
      for (const [w, h, dx] of [[4.2, 2.5, 0], [3.2, 2.2, 0.5 - v], [2.1, 1.9, v - 0.4]] as const) {
        c.beginPath()
        c.ellipse(x + dx, top - h, w, h, 0, 0, Math.PI * 2)
        paint(c, mixHex(st, '#fff0d0', 0.08 * (top === y ? 0 : 1)))
        top -= h * 1.7
      }
      if (o.rich) glint(c, x - 2.4, y - 3.4, x - 1.2, y - 4.8, 0.32)
      if (o.snow) snowCap(c, x, top + 1.2, 1.9)
      return
    }
    case 'reeds': {
      // soft curved blades, never a pale spike: dark green with a lighter edge
      const base = mixHex(GREEN, dk, 0.35)
      const n = 5
      for (let i = 0; i < n; i++) {
        const bx = x - 3.4 + i * 1.7
        const h = 5.5 + hash01(i, Math.floor(v * 977), 55) * 4
        const lean = (i - 2) * 0.9 + (v - 0.5) * 2
        c.strokeStyle = i % 2 ? base : mixHex(base, '#a8c870', 0.3)
        c.lineWidth = 1
        c.beginPath()
        c.moveTo(bx, y + 0.2)
        c.quadraticCurveTo(bx + lean * 0.4, y - h * 0.6, bx + lean, y - h)
        c.stroke()
      }
      c.fillStyle = '#7a5036'
      for (const dx of [-0.9, 1.9]) {
        c.beginPath()
        c.ellipse(x + dx, y - 8.6 + dx * 0.2, 0.9, 2, 0, 0, Math.PI * 2)
        c.fill()
      }
      return
    }
    case 'bale': {
      contact(c, x, y, 5.4, o.rich)
      const straw = mixHex('#d8b860', o.hue, 0.06)
      c.beginPath()
      c.roundRect(x - 5.2, y - 7.4, 10.4, 7.4, 1.6)
      paint(c, straw)
      c.strokeStyle = mixHex('#8a6a32', dk, 0.2)
      c.lineWidth = 0.7
      c.beginPath()
      c.moveTo(x - 1.6, y - 7.4)
      c.lineTo(x - 1.6, y)
      c.moveTo(x + 2.2, y - 7.4)
      c.lineTo(x + 2.2, y)
      c.stroke()
      c.strokeStyle = 'rgba(255,238,170,0.5)'
      c.lineWidth = 0.5
      c.beginPath()
      for (let i = 0; i < 4; i++) {
        const sx = x - 4.4 + i * 2.8
        c.moveTo(sx, y - 6.4 + (i % 2))
        c.lineTo(sx + 1, y - 5 + (i % 2))
      }
      c.stroke()
      if (o.snow) snowCap(c, x, y - 7.5, 5)
      return
    }
    case 'mound': {
      // snow or sand drift against the edge
      const snowy = o.snow
      const col = snowy ? '#eef5ff' : mixHex(o.tileLight, '#e8d098', 0.5)
      c.fillStyle = snowy ? 'rgba(86,106,158,0.3)' : 'rgba(40,24,30,0.22)'
      c.beginPath()
      c.ellipse(x, y + 0.6, 6, 1.2, 0, 0, Math.PI * 2)
      c.fill()
      c.beginPath()
      c.moveTo(x - 6, y)
      c.bezierCurveTo(x - 4, y - 3.6, x - 1, y - 4.6, x + 1, y - 4.2)
      c.bezierCurveTo(x + 3.4, y - 3.8, x + 5, y - 2, x + 6, y)
      c.closePath()
      paint(c, col, snowy ? '#9aaed0' : outline(col))
      if (o.rich) glint(c, x - 3.4, y - 3, x - 1, y - 4.1, 0.5)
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
  switch (kind) {
    case 'poster': {
      c.save()
      c.translate(cx, y0 + 8)
      c.rotate((v - 0.5) * 0.14)
      c.beginPath()
      c.rect(-3.2, -4.4, 6.4, 8.8)
      paint(c, '#eee4cc', '#6a5a48')
      c.fillStyle = o.hue
      c.fillRect(-2.5, -3.7, 5, 3.2)
      c.fillStyle = 'rgba(60,44,40,0.55)'
      c.fillRect(-2.5, 0.2, 5, 0.6)
      c.fillRect(-2.5, 1.6, 3.4, 0.6)
      c.fillStyle = 'rgba(255,248,214,0.55)'
      c.fillRect(-3.6, -4.8, 1.8, 1)
      c.fillRect(1.8, -4.8, 1.8, 1)
      c.restore()
      return
    }
    case 'banner': {
      c.fillStyle = '#5a3a2a'
      c.fillRect(cx - 4.6, y0 + 2, 9.2, 1)
      c.beginPath()
      c.moveTo(cx - 3.6, y0 + 3)
      c.lineTo(cx + 3.6, y0 + 3)
      c.lineTo(cx + 3.6, y0 + 12.6)
      c.lineTo(cx, y0 + 10.6)
      c.lineTo(cx - 3.6, y0 + 12.6)
      c.closePath()
      paint(c, o.hue)
      c.fillStyle = 'rgba(255,238,200,0.4)'
      c.fillRect(cx - 3.6, y0 + 3, 7.2, 1)
      c.fillRect(cx - 0.5, y0 + 4.4, 1, 4.4)
      return
    }
    case 'plaque': {
      const stone = mixHex(o.tileLight, o.tileDark, 0.25)
      c.beginPath()
      c.roundRect(cx - 4, y0 + 5.6, 8, 5, 0.8)
      paint(c, stone, outline(o.tileDark))
      c.fillStyle = 'rgba(30,20,34,0.45)'
      c.fillRect(cx - 2.8, y0 + 7, 5.6, 0.55)
      c.fillRect(cx - 2.8, y0 + 8.6, 3.6, 0.55)
      c.fillStyle = 'rgba(255,240,208,0.4)'
      c.fillRect(cx - 3.8, y0 + 5.8, 7.6, 0.5)
      return
    }
    case 'bracket': {
      const iron = '#3a3040'
      c.strokeStyle = iron
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(cx - 5, y0 + 5.4)
      c.lineTo(cx, y0 + 5.4)
      c.moveTo(cx - 4, y0 + 8.4)
      c.lineTo(cx - 1, y0 + 5.4)
      c.stroke()
      c.beginPath()
      c.rect(cx - 1.6, y0 + 5.4, 3.2, 4.4)
      paint(c, iron)
      c.fillStyle = '#ffd98a'
      c.fillRect(cx - 0.9, y0 + 6.2, 1.8, 2.8)
      if (o.rich) glow(c, cx, y0 + 7.6, 5.6)
      return
    }
    case 'vine': {
      const col = mixHex(GREEN, o.tileDark, 0.3)
      c.strokeStyle = col
      c.lineWidth = 0.7
      c.beginPath()
      c.moveTo(cx - 3 + v * 3, y0)
      c.bezierCurveTo(cx - 5 + v * 4, y0 + 4, cx + 2, y0 + 7, cx - 1 + v * 2, y0 + 12.5)
      c.stroke()
      c.fillStyle = mixHex(GREEN, '#c8e08a', 0.3)
      for (let i = 0; i < 5; i++) {
        const t = i / 4
        c.beginPath()
        c.ellipse(cx - 2 + v * 2 + Math.sin(t * 3.4) * 2.4 + (i % 2 ? 1.6 : -1.6), y0 + 1.5 + t * 10.5, 1.5, 0.9, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2)
        c.fill()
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
