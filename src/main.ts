import './style.css'
import {
  createIcons,
  Gamepad2,
  Cpu,
  UsersRound,
  Plus,
  ChevronRight,
  ChevronDown,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Archive,
  Save,
  Undo2,
  Zap,
  Info,
  Monitor,
  Wallet,
  ArrowRight,
  Copy,
  X,
  Trash2,
  Pencil,
  Download,
  Upload,
  Star,
  RotateCcw,
  RefreshCw,
  Check,
  ChartNoAxesColumn,
  Settings2,
  Sparkles,
  ArrowUpRight,
  MonitorSmartphone,
} from 'lucide'
import {
  arrange,
  cpus,
  create,
  devices,
  fit,
  gpus,
  grades,
  level,
  pc,
  read,
  roles,
  sample,
  spec,
  stats,
  upgrades,
  type Rig,
  type Collection,
  type Model,
  type Seat,
} from './model.ts'
import { art, skyline } from './art.ts'

const icons = {
  Gamepad2,
  Cpu,
  UsersRound,
  Plus,
  ChevronRight,
  ChevronDown,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Archive,
  Save,
  Undo2,
  Zap,
  Info,
  Monitor,
  Wallet,
  ArrowRight,
  Copy,
  X,
  Trash2,
  Pencil,
  Download,
  Upload,
  Star,
  RotateCcw,
  RefreshCw,
  Check,
  ChartNoAxesColumn,
  Settings2,
  Sparkles,
  ArrowUpRight,
  MonitorSmartphone,
}
const paint = () => createIcons({ icons, attrs: { 'aria-hidden': 'true' } })
const icon = (s: string) => `<i data-lucide="${s}"></i>`
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const root = $('root'),
  dialog = $<HTMLDialogElement>('dialog')
const esc = (x: string) =>
  x
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const act = (id: string, label: string, symbol = '', style = '', data = '') =>
  `<button type="button" class="${style}" data-action="${id}" data-value="${esc(data)}" title="${esc(label)}" aria-label="${esc(label)}">${symbol ? icon(symbol) : ''}${style.includes('iconOnly') ? '' : esc(label)}</button>`
const opt = (v: string | number, s: string, sel: string | number) =>
  `<option value="${esc(String(v))}" ${sel === v ? 'selected' : ''}>${esc(s)}</option>`
const uid = () => crypto.getRandomValues(new Uint32Array(2)).join('-')
const fmt = (n: number) => n.toLocaleString('en-US')
const key = 'rigarcade.v1'
let data: Collection = { rigs: sample(), sample: true },
  starter = data,
  history: Collection[] = []
let mode = 0,
  kind = 'All',
  query = '',
  sort = 'shelf',
  rows = false,
  timer = 0
let seats: Seat[] = [
  { role: 0, kind: 'Any' },
  { role: 2, kind: 'Any' },
  { role: 1, kind: 'Any' },
]
let lab = '',
  budget = 85,
  imported: Collection | undefined
function notify(s: string) {
  $('notice').hidden = false
  $('notice').textContent = s
  clearTimeout(timer)
  timer = window.setTimeout(() => ($('notice').hidden = true), 3300)
}
function store(next: Collection, msg: string, undo = false) {
  if (!undo) {
    history.push(data)
    if (history.length > 15) history.shift()
  }
  data = next
  try {
    localStorage.setItem(key, JSON.stringify({ version: 1, ...data }))
  } catch {
    msg = 'Browser storage is unavailable. Export your collection before leaving.'
  }
  if (dialog.open) dialog.close()
  query = ''
  kind = 'All'
  render()
  notify(msg)
}
function update(r: Rig) {
  const exists = data.rigs.some((x) => x.id === r.id)
  if (pc(r) && mode === 2) lab = r.id
  if (!exists && data.rigs.length >= 64) {
    return open(
      'Collection full',
      '<p>Free up a slot before adding another device. This shelf holds 64.</p>',
    )
  }
  const rigs = exists ? data.rigs.map((x) => (x.id === r.id ? r : x)) : [r, ...data.rigs]
  store({ sample: false, rigs }, exists ? 'Device updated' : 'Added to your collection')
}
function open(title: string, html: string) {
  dialog.innerHTML = `<div class="bar"><h2 id="modalName">${esc(title)}</h2>${act('close', 'Close', 'x', 'iconOnly')}</div><div class="paper">${html}</div>`
  if (!dialog.open) dialog.showModal()
  paint()
  dialog.scrollTop = 0
}
dialog.onclick = (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close()
  }
}
const byId = (id: string) => data.rigs.find((r) => r.id === id)!
const total = () => data.rigs.reduce((a, r) => a + stats(r).xp, 0)
const navigation = ['Collection', 'Game night', 'PC lab']
const summary = (r: Rig) =>
  pc(r)
    ? [r.gpu || 'No GPU', r.ram ? r.ram + ' GB RAM' : 'Add specs'].join(' · ')
    : spec(r.model)[1] === r.name
      ? spec(r.model)[2]
      : spec(r.model)[1]
const image = (r: Rig, prefix = '') =>
  `<div class="art" style="--t:${r.tint}">${art({ ...r, id: prefix + r.id })}</div>`
function render() {
  const { rigs } = data
  const xp = total(),
    tier = level(xp)
  root.innerHTML = `<header><div class="wrap head"><button id="brand" data-action="tab" data-value="0"><img width="40" height="40" src="./logo.svg" alt="">Rigarcade</button><nav aria-label="Workspace">${navigation.map((name, i) => act('tab', name, ['gamepad-2', 'users-round', 'cpu'][i], mode === i ? 'on' : '', String(i))).join('')}</nav>
 <div class="tools">${history.length ? act('undo', 'Undo last change', 'undo-2', 'iconOnly') : ''}${act('files', 'Collection settings', 'settings-2', 'iconOnly')}${act('add', 'Add device', 'plus', 'primary')}</div></div></header>
 <main class="wrap">${
   mode === 0
     ? `<section class="banner">
 <canvas id="skyline" aria-hidden="true"></canvas>
 <div class="copy">
 <div class="over">${icon('zap')}Power level ${act('rating', 'How scoring works', 'info', 'iconOnly')}</div>
 <button class="score" data-action="report" aria-label="View power report" title="View power report">${fmt(xp)} <span>XP</span></button>
 <div class="rank"><strong>${icon('star')} ${tier.name}</strong>${tier.next ? `<span>${fmt(tier.remaining)} XP to ${tier.next}</span>` : '<span>Top rank</span>'}</div>
 <div class="meter"><div style="width:${tier.progress * 100}%"></div></div></div>
 </section>
 <div class="shelfTitle"><h1>My collection <small>${rigs.length}</small></h1>
 <div class="filters"><label id="lookup">${icon('search')}<input type="search" aria-label="Search devices" placeholder="Search gear" value="${esc(query)}" id="search"></label>
 <label class="sorting">${icon('sliders-horizontal')}<span>Sort</span>${icon('chevron-down')}<select id="sort" aria-label="Sort devices">${['Shelf order', 'Power level', 'Name', 'Portability', 'Co-op'].map((l, i) => opt(['shelf', 'xp', 'name', 'travel', 'party'][i], l, sort)).join('')}</select></label>
 <div class="layout">${act('grid', 'Grid', 'layout-grid', 'iconOnly ' + (!rows ? 'on' : ''))}${act('list', 'List', 'list', 'iconOnly ' + (rows ? 'on' : ''))}</div></div></div>
 <div class="kinds">${['All', 'PC', 'Console', 'Handheld'].map((k) => act('filter', (k === 'All' ? 'All gear' : k + 's') + '  ' + rigs.filter((r) => k === 'All' || spec(r.model)[2] === k).length, '', kind === k ? 'on' : '', k)).join('')}
 <div class="reportBtn">${data.sample ? act('files', 'Sample collection', 'archive', 'sample') : ''}${act('report', 'Power report', 'chart-no-axes-column', 'report')}</div></div>
 <div id="cards"></div>`
     : mode === 1
       ? party()
       : laboratory()
 }
 <footer><span>Rigarcade · ${data.sample ? 'Demo gear' : 'Saved in this browser'}</span><div>${act('rating', 'Scoring guide', 'info')}<a href="https://github.com/jamesarslan/rigarcade">GitHub ${icon('arrow-up-right')}</a><a href="./licenses.txt">Licenses</a></div></footer></main>`
  if (!mode) {
    skyline($<HTMLCanvasElement>('skyline'), tier.index)
    cards()
    $<HTMLInputElement>('search').oninput = (e) => {
      query = (e.target as HTMLInputElement).value
      cards()
    }
    $<HTMLSelectElement>('sort').onchange = (e) => {
      sort = (e.target as HTMLSelectElement).value
      cards()
    }
  }
  if (mode === 2 && $('budget'))
    $<HTMLInputElement>('budget').oninput = (e) => {
      budget = +(e.target as HTMLInputElement).value
      $('credits').textContent = budget + ' tokens'
      $('matches').innerHTML = offers()
      paint()
    }
  paint()
}
function cards() {
  const visible = data.rigs.filter(
    (r) =>
      (kind === 'All' || spec(r.model)[2] === kind) &&
      [r.name, r.cpu, r.gpu, r.board, spec(r.model)[1], spec(r.model)[2]]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  if (sort === 'name') visible.sort((a, b) => a.name.localeCompare(b.name))
  else if (sort !== 'shelf') {
    const k = sort as 'xp' | 'travel' | 'party'
    visible.sort((a, b) => stats(b)[k] - stats(a)[k])
  }
  $('cards').className = rows ? 'aslist' : ''
  $('cards').innerHTML =
    visible
      .map((r) => {
        const s = stats(r)
        return `<button class="card" data-action="detail" data-value="${r.id}">${image(r)}<div class="details"><div><strong>${esc(r.name)}</strong><small>${esc(summary(r))}</small></div><b>${icon('zap')}${s.enough ? s.xp : '—'}</b></div></button>`
      })
      .join('') ||
    `<section class="empty"><h2>${data.rigs.length ? 'No matching gear' : 'Your shelf is ready'}</h2>${data.rigs.length ? act('clear', 'Show all') : act('add', 'Add your first device', 'plus', 'primary')}</section>`
  paint()
}
function breakdown(r: Rig) {
  const s = stats(r)
  return `<div class="break"><div class="xp">${icon('zap')} ${s.enough ? fmt(s.xp) + ' XP' : 'Unrated'}</div>${[
    ['Performance', s.speed],
    ['Portability', s.travel],
    ['Couch co-op', s.party],
  ]
    .map(
      ([label, n]) =>
        `<div class="meterRow">${label}<span class="meter"><i style="width:${n}%"></i></span><b>${!s.enough && label === 'Performance' ? '—' : n}</b></div>`,
    )
    .join('')}</div>`
}
function details(r: Rig) {
  open(
    r.name,
    `${image(r, 'detail')}<h3>${spec(r.model)[1]}</h3>${breakdown(r)}
 ${
   pc(r)
     ? `<dl>${[
         ['CPU', r.cpu],
         ['GPU', r.gpu],
         ['RAM', r.ram ? r.ram + ' GB' : ''],
         ['Storage', r.storage ? fmt(r.storage) + ' GB' : ''],
         ['Board', r.board],
       ]
         .map(([k, v]) => `<dt>${k}</dt><dd>${esc(v || 'Unknown')}</dd>`)
         .join('')}</dl>`
     : ''
 }
 ${r.notes ? `<p class="notes">${esc(r.notes)}</p>` : ''}
 <div class="buttons">${act('edit', 'Edit', 'pencil', 'primary', r.id)}${pc(r) ? act('lab', 'PC lab', 'cpu', 'secondary', r.id) : ''}${act('copy', 'Duplicate', 'copy', 'secondary', r.id)}${act('delete', 'Remove', 'trash-2', 'danger', r.id)}</div>`,
  )
}
function pick() {
  open(
    'Add device',
    `<p>Pick a starting point. Add as many copies as you own.</p><div class="models">${devices.map(([model, name]) => `<button data-action="pick" data-value="${model}">${image(create(model, 'pick' + model))}${name}</button>`).join('')}</div>`,
  )
}
function editor(item: Rig) {
  const r = { ...item }
  const part = (type: 'cpu' | 'gpu', library: typeof cpus | typeof gpus, k: 'customCPU' | 'customGPU') => {
    const custom = r[type] && !library.some((row) => row[0] === r[type])
    return `<label>${type.toUpperCase()}<select name="${type}">${opt('', 'Unknown', r[type])}${library.map(([name, grade]) => opt(name, name + ' · ' + grade, r[type])).join('')}${opt('other', 'Other model', custom ? 'other' : '')}</select></label>
  <div class="pair" id="${type}custom" ${custom ? '' : 'hidden'}><label>Model<input name="${type}name" maxlength="128" value="${custom ? esc(r[type]) : ''}"></label><label>Arcade rating (0–100)<input name="${k}" type="number" min="0" max="100" value="${r[k]}"></label></div>`
  }
  open(
    byId(r.id) ? 'Edit device' : 'New ' + spec(r.model)[1],
    `<form id="edit">
 <div class="pair intro"><label>Device name<input name="name" maxlength="48" required value="${esc(r.name)}"></label><label>Color<input type="color" name="tint" value="${r.tint}"></label></div>
 ${
   pc(r)
     ? `<p>Choose parts or rate a custom model. Unknown parts stay unscored.</p>
 ${part('cpu', cpus, 'customCPU')}${part('gpu', gpus, 'customGPU')}
 <div class="pair"><label>RAM (GB)<input type="number" name="ram" min="0" max="8192" value="${r.ram}"></label><label>Storage (GB)<input name="storage" type="number" min="0" max="10000000" value="${r.storage}"></label></div>
 <label>Motherboard<input name="board" maxlength="128" value="${esc(r.board)}"></label>`
     : ''
 }
 <label>Notes<textarea name="notes" rows="2" maxlength="500">${esc(r.notes)}</textarea></label>
 <div id="preview"></div><div class="buttons">${act('close', 'Cancel', '', 'secondary')}<button class="primary">${icon('check')}Save device</button></div></form>`,
  )
  const form = $<HTMLFormElement>('edit')
  function sync() {
    const fields = new FormData(form)
    const val = (k: string) => String(fields.get(k) ?? '').trim()
    r.name = val('name')
    r.notes = val('notes')
    r.tint = val('tint')
    if (pc(r)) {
      for (const k of ['cpu', 'gpu'] as const) {
        const custom = val(k) === 'other'
        $(k + 'custom').hidden = !custom
        r[k] = custom ? val(k + 'name') : val(k)
      }
      for (const k of ['customCPU', 'customGPU', 'storage', 'ram'] as const) r[k] = +val(k)
      r.board = val('board')
    }
    $('preview').innerHTML = `${image(r, 'edit')}${breakdown(r)}`
    paint()
  }
  sync()
  form.oninput = sync
  form.onsubmit = (e) => {
    e.preventDefault()
    sync()
    if (!r.name) return form.querySelector('input')!.focus()
    update(r)
  }
}
function party() {
  const plan = arrange(data.rigs, seats)
  const count = plan.ids.filter(Boolean).length
  return `<section class="pageTitle"><span class="over">${icon('users-round')} Multiplayer</span><h1>Game night</h1><p>Give each player a priority. The planner fills as many seats as possible, then maximizes the combined fit.</p></section>
 <div class="workspace"><section class="pane"><div class="bar"><h2>Players</h2>${seats.length < 8 ? act('seat', 'Add player', 'plus', 'secondary') : ''}</div>
 ${seats.map((s, i) => `<div class="player"><b>P${i + 1}</b><select aria-label="Player ${i + 1} priority" data-seat="${i}" data-attr="role">${roles.map((name, n) => opt(n, name, s.role)).join('')}</select><select aria-label="Player ${i + 1} device" data-seat="${i}" data-attr="kind">${['Any', 'PC', 'Handheld', 'Console'].map((k) => opt(k, k, s.kind)).join('')}</select>${seats.length > 1 ? act('drop', 'Remove player ' + (i + 1), 'x', 'iconOnly', String(i)) : ''}</div>`).join('')}
 <p>Each device gets one player. Match scores reflect arcade ratings. Check game support, displays and multiplayer access separately.</p></section>
 <section class="pane result"><div class="bar"><h2>Best lineup</h2><strong>${count}/${seats.length} ready</strong></div>
 ${plan.ids
   .map((id, i) => {
     const r = id ? byId(id) : null
     return `<div class="match"><b>P${i + 1}</b>${r ? image(r) : ''}<div><strong>${r ? esc(r.name) : 'No eligible device'}</strong><small>${roles[seats[i].role]}</small></div>${r ? `<b>${fit(r, seats[i].role)}%</b>` : ''}</div>`
   })
   .join('')}
 <p>${count < seats.length ? 'Try “Any”, add devices or complete missing PC specs.' : `Total fit · ${plan.score} / ${count * 100} points. Try swapping a priority to see the lineup rebalance.`}</p>${act('rating', 'How it works', 'info', 'secondary')}</section></div>`
}
function offers() {
  const base = byId(lab)
  if (!stats(base).enough)
    return `<p>Choose a CPU, GPU and memory size to start.</p>${act('edit', 'Complete specs', 'pencil', 'secondary', lab)}`
  const { checked, best } = upgrades(base, budget)
  const ids = [0, Math.floor(best.length / 2), best.length - 1]
  return `<p>${checked} combinations checked · ${best.length} efficient upgrades</p>${
    best.length
      ? [...new Set(ids)]
          .map((i) => {
            const { rig, cost, value } = best[i]
            const changes = [
              base.cpu !== rig.cpu ? rig.cpu : '',
              base.gpu !== rig.gpu ? rig.gpu : '',
              base.ram !== rig.ram ? rig.ram + ' GB RAM' : '',
            ]
              .filter(Boolean)
              .join(' + ')
            return `<div class="offer"><div class="bar"><strong>${i === 0 ? 'Highest gain' : i === best.length - 1 ? 'Lowest cost' : 'Middle ground'}</strong><b>+${value} XP</b></div><h3>${esc(changes)}</h3><div class="bar"><small>${cost} tokens · ${stats(rig).xp} XP total</small>${act('variant', 'Try build', 'arrow-right', 'secondary', String(i))}</div></div>`
          })
          .join('')
      : `<p>${budget < 300 ? 'No higher-scoring build at this budget. Increase the token limit.' : 'You’re at the top of the parts catalog.'}</p>`
  }`
}
function laboratory() {
  const computers = data.rigs.filter(pc)
  if (!computers.some((r) => r.id === lab))
    lab = computers.find((r) => stats(r).enough && stats(r).speed < 95)?.id || computers[0]?.id || ''
  const base = byId(lab)
  const [c, g, m] = base ? grades(base) : []
  return `<section class="pageTitle"><span class="over">${icon('cpu')} Workshop</span><h1>PC lab</h1><p>Give a computer an arcade budget. Compare upgrades that trade fewer tokens for a smaller boost.</p></section>
 <div class="workspace"><section class="pane"><div class="bar"><h2>Current build</h2>${act('build', 'Build PC', 'plus', 'secondary')}</div>
 ${
   base
     ? `<label><select aria-label="Select a PC" id="machine">${computers.map((x) => opt(x.id, x.name + ' · ' + x.gpu, lab)).join('')}</select></label>${image(base)}
 <dl><dt>CPU</dt><dd>${esc(base.cpu || 'Unknown')} · ${c}/100</dd><dt>GPU</dt><dd>${esc(base.gpu || 'Unknown')} · ${g}/100</dd><dt>RAM</dt><dd>${base.ram} GB · ${m}/100</dd></dl>
 ${breakdown(base)}${act('edit', 'Edit components', 'pencil', 'secondary', lab)}`
     : '<p>Add a PC to try the lab.</p>'
 }
 </section><section class="pane result"><h2>Upgrade search</h2>${base ? `<label><span class="bar">Budget <strong id="credits">${budget} tokens</strong></span><input id="budget" type="range" min="0" max="300" step="5" value="${budget}"></label><div id="matches">${offers()}</div>` : ''}<p>This is a fantasy parts market. Scores and prices are fictional. Physical fit, power, sockets and soldered parts are outside the model. Trying a build makes a separate draft.</p></section></div>`
}
function report() {
  const { rigs } = data,
    pcs = rigs.filter(pc),
    xp = total(),
    tier = level(xp)
  const ram = pcs.reduce((n, r) => n + r.ram, 0),
    disk = pcs.reduce((n, r) => n + r.storage, 0)
  const items = rigs.map((r) => ({ ...stats(r), r })).sort((a, b) => b.xp - a.xp)
  open(
    'Power report',
    `<canvas id="postcard" width="1080" height="596" aria-label="Arcade rank and collection counts"></canvas>
 <div class="buttons">${act('poster', 'Save card', 'download', 'primary')}${act('rating', 'Scoring guide', 'info', 'secondary')}</div>
 <p>The PNG shows your rank, XP and device counts. Device names, notes and components stay private.</p>
 <h3>PC inventory</h3><dl><dt>Computers</dt><dd>${pcs.length}</dd><dt>Recorded memory</dt><dd>${fmt(ram)} GB</dd><dt>Recorded storage</dt><dd>${fmt(disk)} GB</dd></dl>
 <p>Totals across separate PCs. Raw capacity includes drives before formatting and redundancy.</p>
 <h3>Power by device</h3>
 ${items.map(({ r, xp: points, enough }) => `<button class="ranking" data-action="detail" data-value="${r.id}"><span>${esc(r.name)}</span><span class="meter"><i style="width:${points / 10}%;background:${r.tint}"></i></span><b>${enough ? points : '—'}</b></button>`).join('')}`,
  )
  const card = $<HTMLCanvasElement>('postcard'),
    c = card.getContext('2d')!
  c.imageSmoothingEnabled = false
  c.fillStyle = '#191431'
  c.fillRect(0, 0, 1080, 596)
  c.drawImage($('skyline') as HTMLCanvasElement, 0, 0, 1080, 264)
  c.fillStyle = '#c2aaff'
  c.font = '28px Pixel'
  c.fillText('RIGARCADE', 54, 336)
  c.fillStyle = '#fff'
  c.font = '62px Pixel'
  c.fillText(fmt(xp), 50, 449)
  c.font = 'bold 54px Space'
  c.fillStyle = '#ffcb74'
  c.textAlign = 'right'
  c.fillText(tier.name, 1020, 449)
  c.font = '30px Plex'
  c.textAlign = 'left'
  c.fillStyle = '#ded1fe'
  c.fillText('XP', 64 + fmt(xp).length * 62, 449)
  c.fillText(
    pcs.length +
      ' PC  /  ' +
      items.filter((x) => x.kind === 'Console').length +
      ' CONSOLE  /  ' +
      items.filter((x) => x.kind === 'Handheld').length +
      ' HANDHELD',
    54,
    539,
  )
}
function scoring() {
  open(
    'Scoring guide',
    `<p>These are fictional arcade points. They do not measure performance in games, electrical power or the combined computing capacity of your machines.</p>
 <h3>Collection rank</h3><p>Each device earns up to 1,000 XP. Multiply its performance rating by 7, portability by 1.6 and couch co-op by 1.4. Round the sum to the nearest point. Each physical copy counts once.</p>
 <h3>PC parts</h3><p>CPU and graphics ratings are hand-tuned for the game. RAM gets 100 points at 64 GB and scales with the square root below that. Performance weights graphics at 49%, CPU at 26%, memory at 10% and the lowest of the three at 15%. Missing parts give zero XP. Board and storage are for reference.</p>
 <h3>Game night</h3><p>High detail favors performance (90%). On the move favors portability (82%). Couch co-op favors group play (76%). An all-rounder balances performance (50%) with both other traits (25% each).</p>
 <h3>PC lab</h3><p>The search checks every allowed upgrade in the catalog under your token limit. An option is efficient if no cheaper build scores as well. Mini PCs can take fantasy parts too.</p>`,
  )
}
function files() {
  open(
    'Collection settings',
    `<p>${data.sample ? 'This is a sample collection. Start empty to build your own.' : 'Your collection lives in this browser. Download a backup before changing devices.'}</p>
 <div class="filegrid">${act('export', 'Export JSON', 'download', 'secondary')}${act('import', 'Import JSON', 'upload', 'secondary')}${act('blank', 'Start empty', 'plus', 'secondary')}${act('reload', 'Restore starter', 'rotate-ccw', 'secondary')}</div><input hidden type="file" id="input" accept=".json,application/json"><p>Up to 64 devices. Import replaces the shelf after confirmation. Undo works until you reload the page.</p>`,
  )
  $<HTMLInputElement>('input').onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    try {
      if (file.size > 500000) throw Error()
      imported = read(JSON.parse(await file.text()))
      confirmReplace()
    } catch {
      open(
        'Cannot load collection',
        '<p>Choose a Rigarcade JSON backup under 500 KB. Your current devices are unchanged.</p>',
      )
    }
  }
}
function confirmReplace() {
  open(
    'Replace this collection?',
    `<p>This replaces ${data.rigs.length} devices with ${imported!.rigs.length}. You can undo it until you reload.</p><div class="buttons">${act('close', 'Cancel', '', 'secondary')}${act('replace', 'Replace collection', 'check', 'primary')}</div>`,
  )
}
document.addEventListener('change', (e) => {
  const target = e.target as HTMLSelectElement
  if (target.id === 'machine') {
    lab = target.value
    render()
    $('machine').focus()
  }
  if (target.dataset.seat) {
    const n = +target.dataset.seat
    if (target.dataset.attr === 'role') seats[n].role = +target.value
    else seats[n].kind = target.value as Seat['kind']
    render()
    root.querySelector<HTMLElement>(`[data-seat="${n}"][data-attr="${target.dataset.attr}"]`)?.focus()
  }
})
document.addEventListener('click', (e) => {
  const bt = (e.target as HTMLElement).closest<HTMLElement>('[data-action]')
  if (!bt) return
  const v = bt.dataset.value || '',
    r = byId(v)
  switch (bt.dataset.action) {
    case 'tab':
      mode = +v
      render()
      break
    case 'filter':
      kind = v
      render()
      break
    case 'clear':
      query = ''
      kind = 'All'
      render()
      break
    case 'grid':
    case 'list':
      rows = bt.dataset.action === 'list'
      render()
      break
    case 'close':
      dialog.close()
      break
    case 'add':
      pick()
      break
    case 'pick':
      editor(create(v as Model, uid()))
      break
    case 'build':
      editor(create('tower', uid()))
      break
    case 'detail':
      details(r)
      break
    case 'report':
      report()
      break
    case 'poster': {
      const a = document.createElement('a')
      a.href = $<HTMLCanvasElement>('postcard').toDataURL()
      a.download = 'rigarcade-' + total() + '.png'
      a.click()
      break
    }
    case 'rating':
      scoring()
      break
    case 'edit':
      editor(r)
      break
    case 'copy':
      editor({ ...r, id: uid(), name: r.name.slice(0, 40) + ' copy' })
      break
    case 'delete':
      open(
        'Remove device?',
        `<p>Remove ${esc(r.name)} from the shelf and the game night lineup?</p><div class="buttons">${act('close', 'Cancel', '', 'secondary')}${act('remove', 'Remove', 'trash-2', 'danger', v)}</div>`,
      )
      break
    case 'remove':
      store({ sample: false, rigs: data.rigs.filter((x) => x.id !== v) }, 'Device removed')
      break
    case 'lab':
      dialog.close()
      lab = v
      mode = 2
      render()
      break
    case 'variant': {
      const next = upgrades(byId(lab), budget).best[+v]
      editor({
        ...next.rig,
        id: uid(),
        name: next.rig.name.slice(0, 37) + ' Mk II',
        board: '',
        notes: 'Fantasy build · ' + next.cost + ' tokens. Compatibility unverified.',
      })
      break
    }
    case 'seat':
      if (seats.length < 8) seats.push({ role: 3, kind: 'Any' })
      render()
      break
    case 'drop':
      seats.splice(+v, 1)
      render()
      break
    case 'undo':
      if (history.length) store(history.pop()!, 'Change undone', true)
      break
    case 'files':
      files()
      break
    case 'export': {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify({ version: 1, ...data }, null, 2)], { type: 'application/json' }),
      )
      a.download = 'rigarcade.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      break
    }
    case 'import':
      $('input').click()
      break
    case 'blank':
      imported = { sample: false, rigs: [] }
      confirmReplace()
      break
    case 'reload':
      imported = starter
      confirmReplace()
      break
    case 'replace':
      mode = 0
      if (imported) store(imported, 'Collection replaced')
      break
  }
})
async function start() {
  try {
    const res = await fetch('./starter.json')
    if (!res.ok) throw Error()
    starter = read(await res.json())
  } catch {
    notify('Unable to load the starter collection. Showing sample gear.')
  }
  data = starter
  try {
    const saved = localStorage.getItem(key)
    if (saved) data = read(JSON.parse(saved))
  } catch {
    notify('Browser data unavailable. Loaded the starter collection.')
  }
  const hash = location.hash
  mode = hash === '#lab' ? 2 : hash === '#party' ? 1 : 0
  render()
}
void start()
