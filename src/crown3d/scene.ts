import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Scene, SphereGeometry, TorusGeometry, WebGLRenderer,
} from 'three'

const FLAMES = 7, WALL = 0.05, TAU = Math.PI * 2
const seeded = (i: number) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }

/** Rim height at an angle: leaning, flame-shaped points of slightly different sizes. */
function rim(theta: number) {
  const f = (((theta / TAU) * FLAMES) % FLAMES + FLAMES) % FLAMES, i = Math.floor(f)
  const lean = 0.08 * (seeded(i + 9) - 0.3)
  const x = Math.abs(f - i - 0.5 - lean) / (0.5 + Math.abs(lean))
  const tall = 0.72 + 0.34 * seeded(i) + (i % 2 ? 0 : 0.2)
  return 0.42 + tall * Math.pow(Math.max(0, 1 - x), 1.35)
}
/** The dent: one side was clearly sat on at some point. */
const dent = (theta: number, y: number) => -0.13 * Math.exp(-(((theta - 1.05) / 0.3) ** 2)) * Math.exp(-(((y - 0.42) / 0.3) ** 2))

function wall(): BufferGeometry {
  const COLS = 280, ROWS = 26, pos: number[] = [], index: number[] = []
  const point = (c: number, v: number, inset: number) => {
    const t = (c / COLS) * TAU, h = rim(t), y = v * h
    const thin = inset * (1 - 0.75 * v)
    const r = 1 + 0.2 * Math.pow(y, 1.25) + 0.045 * Math.sin(v * Math.PI) - thin + dent(t, y)
    pos.push(Math.sin(t) * r, y, Math.cos(t) * r)
  }
  // outside up, over the rim, inside down: one closed ribbon
  const LOOP = ROWS * 2
  for (let c = 0; c <= COLS; c++) for (let k = 0; k < LOOP; k++) point(c, k < ROWS ? k / (ROWS - 1) : (LOOP - 1 - k) / (ROWS - 1), k < ROWS ? 0 : WALL)
  for (let c = 0; c < COLS; c++) for (let k = 0; k < LOOP - 1; k++) {
    const a = c * LOOP + k, b = a + LOOP
    index.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

/** A tiny studio: warm fire below, big soft lights above. Only used to light the gold. */
function studio(renderer: WebGLRenderer) {
  const s = new Scene()
  const box = new Mesh(new BoxGeometry(12, 12, 12), new MeshBasicMaterial({ color: '#8a6242', side: BackSide }))
  s.add(box)
  const lamp = (color: string, power: number, x: number, y: number, z: number, w: number, h: number) => {
    const m = new Mesh(new BoxGeometry(w, h, 0.1), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  lamp('#fff3d6', 9, -3.5, 4, 4, 3.4, 3.4); lamp('#ffd9a0', 6, 4.5, 2.5, 3, 1.2, 5); lamp('#ff9a3c', 3, 0, -5, 2.5, 6, 1.5); lamp('#e8255b', 2, 5, -1, -4, 2, 2); lamp('#fff0cc', 3.2, 0, 1.2, 5.5, 5, 1.6); lamp('#fff6e5', 5, -5, 1, -3, 1, 6)
  const gen = new PMREMGenerator(renderer)
  const target = gen.fromScene(s, 0.035)
  gen.dispose()
  s.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose() } })
  return target
}

export type CrownScene = { render: (rx: number, ry: number, rz: number, lift: number) => void; resize: (w: number, h: number) => void; dispose: () => void }

export function createCrown(canvas: HTMLCanvasElement): CrownScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const env = studio(renderer)
  const scene = new Scene()
  scene.environment = env.texture
  const camera = new PerspectiveCamera(26, 1, 0.1, 20)
  camera.position.set(0, 0.95, 6.1)
  camera.lookAt(0, 0.02, 0)

  const gold = new MeshStandardMaterial({ color: '#ffc850', metalness: 1, roughness: 0.27, side: DoubleSide })
  const deep = new MeshStandardMaterial({ color: '#ffa632', metalness: 1, roughness: 0.32 })
  const ruby = new MeshPhysicalMaterial({ color: '#e8255b', metalness: 0.1, roughness: 0.08, clearcoat: 1, flatShading: true })
  const mint = new MeshPhysicalMaterial({ color: '#4fe0b0', metalness: 0.1, roughness: 0.1, clearcoat: 1 })
  const crown = new Group()
  crown.add(new Mesh(wall(), gold))
  for (const [y, r, tube] of [[0.03, 1.005, 0.062], [0.36, 1.05, 0.04]] as const) {
    const ring = new Mesh(new TorusGeometry(r, tube, 14, 120), deep)
    ring.rotation.x = Math.PI / 2; ring.position.y = y; crown.add(ring)
  }
  for (let i = 0; i < 10; i++) {
    const t = (i / 10) * TAU, big = i % 2 === 0
    const gem = new Mesh(big ? new IcosahedronGeometry(0.115, 0) : new SphereGeometry(0.072, 18, 14), big ? ruby : mint)
    const r = 1.035 + dent(t, 0.2); gem.position.set(Math.sin(t) * r, 0.195, Math.cos(t) * r); gem.scale.set(1, 1, 0.75); gem.lookAt(0, 0.195, 0); crown.add(gem)
  }
  // a ball on the tip of every flame
  for (let i = 0; i < FLAMES; i++) {
    let best = 0, at = 0
    for (let k = 0; k < 40; k++) { const t = ((i + k / 40) / FLAMES) * TAU; if (rim(t) > best) { best = rim(t); at = t } }
    const r = 1 + 0.2 * Math.pow(best, 1.25) - WALL * 0.12, ball = new Mesh(new SphereGeometry(0.062, 16, 12), gold)
    ball.position.set(Math.sin(at) * r, best + 0.01, Math.cos(at) * r); crown.add(ball)
  }
  crown.position.y = -0.62
  const pivot = new Group()
  pivot.add(crown); scene.add(pivot)
  return {
    render(rx, ry, rz, lift) { pivot.rotation.set(rx, ry, rz); pivot.position.y = lift; renderer.render(scene, camera) },
    resize(w, h) { renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() },
    dispose() {
      scene.traverse((o) => { if (o instanceof Mesh) o.geometry.dispose() })
      for (const m of [gold, deep, ruby, mint]) m.dispose()
      env.dispose(); renderer.dispose(); renderer.forceContextLoss()
    },
  }
}
