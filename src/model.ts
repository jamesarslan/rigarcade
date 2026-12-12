// Ratings and token prices are game rules. No benchmarks, currency or power estimates.
export type Kind = 'PC' | 'Console' | 'Handheld'
export const devices = [
  ['tower', 'Gaming PC', 'PC', 0, 0, 0, '#9573ff'],
  ['mini', 'Compact PC', 'PC', 0, 0, 0, '#65ccfa'],
  ['deck', 'Steam Deck', 'Handheld', 54, 96, 59, '#5edaff'],
  ['ns', 'Nintendo Switch', 'Handheld', 37, 87, 95, '#ff778c'],
  ['lite', 'Switch Lite', 'Handheld', 36, 100, 51, '#ffc25e'],
  ['ns2', 'Nintendo Switch 2', 'Handheld', 65, 85, 96, '#ff8262'],
  ['series', 'Xbox Series X', 'Console', 82, 13, 91, '#73e8a7'],
  ['seriesS', 'Xbox Series S', 'Console', 62, 25, 90, '#bac8ff'],
  ['ps5', 'PlayStation 5', 'Console', 82, 14, 92, '#809eff'],
  ['ps4', 'PlayStation 4', 'Console', 45, 17, 85, '#70a6ed'],
  ['ally', 'ROG Ally', 'Handheld', 62, 92, 55, '#9b93ff'],
  ['pocket', 'Retro handheld', 'Handheld', 18, 100, 35, '#eb85bd'],
  ['retro', 'Retro console', 'Console', 22, 37, 77, '#ee9881'],
] as const
export type Model = (typeof devices)[number][0]
export type Rig = {
  id: string
  model: Model
  name: string
  tint: string
  cpu: string
  gpu: string
  ram: number
  storage: number
  board: string
  notes: string
  customCPU: number
  customGPU: number
}
export const cpus = [
  ['Ryzen 7 7735HS', 51, 0],
  ['Ryzen 5 9600X', 78, 43],
  ['Ryzen 5 3600', 40, 14],
  ['Core i5-10400', 38, 14],
  ['Ryzen 5 5600', 54, 20],
  ['Core i5-12400F', 55, 22],
  ['Ryzen 7 5800X3D', 73, 41],
  ['Core i7-13700K', 78, 48],
  ['Ryzen 5 7600', 70, 32],
  ['Ryzen 7 7800X3D', 89, 60],
  ['Core i9-14900K', 90, 75],
  ['Ryzen 7 9800X3D', 98, 79],
  ['Ryzen 9 9950X3D', 100, 96],
] as const
export const gpus = [
  ['Radeon 680M', 21, 0],
  ['RX 9070 XT', 84, 88],
  ['Integrated', 12, 0],
  ['GTX 1660', 28, 18],
  ['RTX 2060', 35, 24],
  ['RX 6600', 41, 27],
  ['RTX 3060', 45, 31],
  ['RTX 4060', 51, 38],
  ['RX 7700 XT', 62, 51],
  ['RTX 3080', 67, 60],
  ['RTX 4070', 68, 58],
  ['RX 7900 XTX', 81, 83],
  ['RTX 4080', 83, 90],
  ['RTX 5070', 76, 67],
  ['RTX 4090', 93, 124],
  ['RTX 5080', 91, 104],
  ['RTX 5090', 100, 160],
] as const
export function spec(m: Model) {
  return devices.find((d) => d[0] === m)!
}
export function create(model: Model, id: string, name = ''): Rig {
  const s = spec(model)
  return {
    id,
    model,
    name: name || s[1],
    tint: s[6],
    cpu: '',
    gpu: '',
    ram: 0,
    storage: 0,
    board: '',
    notes: '',
    customCPU: 0,
    customGPU: 0,
  }
}
export const pc = (r: Rig) => spec(r.model)[2] === 'PC'
export const sample = () => [
  {
    ...create('tower', 'demo1', 'Aurora'),
    cpu: 'Ryzen 7 7800X3D',
    gpu: 'RTX 4080',
    ram: 32,
    storage: 2000,
  },
  create('deck', 'demo2'),
  create('series', 'demo3'),
  create('ns', 'demo4'),
  create('ps5', 'demo5'),
  create('lite', 'demo6'),
  { ...create('mini', 'demo7', 'Sidekick'), cpu: 'Ryzen 5 5600', gpu: 'RX 6600', ram: 16, storage: 1000 },
  create('pocket', 'demo8'),
]
export const grades = (r: Rig) => {
  const c = cpus.find((t) => t[0] === r.cpu)?.[1] ?? (r.cpu ? r.customCPU : 0)
  const g = gpus.find((t) => t[0] === r.gpu)?.[1] ?? (r.gpu ? r.customGPU : 0)
  const m = Math.round(Math.min(100, Math.sqrt(r.ram / 64) * 100))
  return [c, g, m] as const
}
export function stats(r: Rig) {
  const s = spec(r.model)
  const [c, g, m] = grades(r)
  const enough = !pc(r) || !!(c && g && m)
  const speed = pc(r)
    ? enough
      ? Math.round(0.49 * g + 0.26 * c + 0.1 * m + 0.15 * Math.min(c, g, m))
      : 0
    : s[3]
  const travel = pc(r) ? (r.model === 'mini' ? 38 : 6) : s[4]
  const party = pc(r) ? 64 : s[5]
  const xp = enough ? Math.round(7 * speed + 1.6 * travel + 1.4 * party) : 0
  return { speed, travel, party, xp, enough, kind: s[2] }
}
export function level(sum: number) {
  const stages = [0, 800, 1800, 3000, 4200, 6000, 9000, 14000, 24000, 40000]
  const names = [
    'Rookie',
    'Scout',
    'Pilot',
    'Ace',
    'Commander',
    'Champion',
    'Legend',
    'Titan',
    'Mythic',
    'Infinite',
  ]
  const current = stages.findLastIndex((i) => sum >= i)
  return {
    name: names[current],
    next: names[current + 1],
    remaining: stages[current + 1] - sum,
    progress:
      current === names.length - 1 ? 1 : (sum - stages[current]) / (stages[current + 1] - stages[current]),
    index: current,
  }
}
export const roles = ['High detail', 'On the move', 'Couch co-op', 'All-rounder'] as const
export type Seat = { role: number; kind: Kind | 'Any' }
export function fit(r: Rig, role: number) {
  const { speed, travel, party } = stats(r)
  const [a, b, c] = [
    [0.9, 0, 0.1],
    [0.18, 0.82, 0],
    [0.24, 0, 0.76],
    [0.5, 0.25, 0.25],
  ][role]
  return Math.round(speed * a + travel * b + party * c)
}
// One pass per physical device. Descending masks mean a unit can never be assigned twice.
export function arrange(list: Rig[], seats: Seat[]) {
  if (seats.length > 8) throw Error('Use up to eight seats.')
  const dp = Array<{ score: number; ids: (string | null)[] } | undefined>(1 << seats.length)
  dp[0] = { score: 0, ids: seats.map(() => null) }
  for (const item of list) {
    const s = stats(item)
    if (!s.enough) continue
    const matches = seats.map(({ kind, role }) => (kind === 'Any' || kind === s.kind ? fit(item, role) : 0))
    for (let mask = dp.length - 1; mask >= 0; mask--) {
      const src = dp[mask]
      if (!src) continue
      for (let i = 0; i < seats.length; i++) {
        const target = mask | (1 << i)
        if (!matches[i] || mask === target) continue
        const score = src.score + matches[i]
        if (score <= (dp[target]?.score ?? -1)) continue
        const ids = src.ids.slice()
        ids[i] = item.id
        dp[target] = { score, ids }
      }
    }
  }
  const plans = dp
    .filter((d) => !!d)
    .sort((a, b) => b.ids.filter(Boolean).length - a.ids.filter(Boolean).length || b.score - a.score)
  return plans[0]
}
// Exhaustive search over component swaps, with no credit for selling old parts.
export function upgrades(base: Rig, budget: number) {
  const before = stats(base)
  if (!before.enough || !pc(base)) return { best: [], checked: 0 }
  const choices = new Map<number, { rig: Rig; cost: number; value: number }>()
  let checked = 0
  const [c, g] = grades(base)
  for (const [cpu, cp] of [
    [base.cpu, 0] as const,
    ...cpus.filter((x) => x[1] > c && x[2] > 0).map((x) => [x[0], x[2]] as const),
  ]) {
    for (const [gpu, gp] of [
      [base.gpu, 0] as const,
      ...gpus.filter((x) => x[1] > g && x[2] > 0).map((x) => [x[0], x[2]] as const),
    ]) {
      for (const ram of [base.ram, ...[8, 16, 32, 64].filter((q) => q > base.ram)]) {
        checked++
        const cost = cp + gp + (base.ram === ram ? 0 : Math.ceil(0.58 * ram))
        if (cost > budget || !cost) continue
        const rig = { ...base, cpu, gpu, ram }
        const value = stats(rig).xp - before.xp
        if (value > 0 && value > (choices.get(cost)?.value ?? 0)) choices.set(cost, { rig, cost, value })
      }
    }
  }
  let highest = 0
  const best = [...choices.values()]
    .sort((a, b) => a.cost - b.cost)
    .filter((x) => {
      if (x.value <= highest) return false
      highest = x.value
      return true
    })
    .reverse()
  return { best, checked }
}
export type Collection = { rigs: Rig[]; sample: boolean }
export function read(raw: unknown): Collection {
  const bad = () => {
    throw Error('Choose a valid Rigarcade v1 collection with up to 64 devices.')
  }
  if (!raw || typeof raw !== 'object') return bad()
  const { version, rigs, sample: demo } = raw as { version: number; rigs: Rig[]; sample?: boolean }
  if (version !== 1) return bad()
  if (demo === true && rigs === undefined) return { sample: true, rigs: sample() }
  if (!Array.isArray(rigs) || rigs.length > 64) return bad()
  const ids = new Set<string>()
  const clean = rigs.map((r) => {
    if (
      !r ||
      !spec(r.model) ||
      typeof r.id !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,60}$/.test(r.id) ||
      ids.has(r.id)
    )
      return bad()
    ids.add(r.id)
    const obj = create(r.model, r.id)
    for (const k of ['name', 'tint', 'cpu', 'gpu', 'board', 'notes'] as const) {
      const x = r[k] ?? obj[k]
      if (typeof x !== 'string' || x.length > (k === 'notes' ? 500 : k === 'name' ? 48 : 128)) return bad()
      obj[k] = x.trim()
    }
    if (!obj.name || !/^#[0-9a-f]{6}$/i.test(obj.tint)) return bad()
    for (const k of ['ram', 'storage', 'customCPU', 'customGPU'] as const) {
      const x = r[k] ?? 0
      if (!Number.isInteger(x) || x < 0 || x > (k === 'ram' ? 8192 : k === 'storage' ? 1e7 : 100))
        return bad()
      obj[k] = x
    }
    return obj
  })
  return { rigs: clean, sample: demo === true }
}
