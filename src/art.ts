import type { Rig } from './model'
const seq = (n: number, f: (n: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
// Device illustrations are built from small reusable hardware parts.
export function art(r: Rig) {
  const { model: m, tint: t } = r
  const id = 'u' + r.id
  const ink = '#0b0c1b',
    rim = '#434663',
    dark = '#202239',
    hi = '#eeeefc'
  const metal = 'url(#' + id + 'm)',
    glass = 'url(#' + id + 'g)',
    rgb = 'url(#' + id + 'r)'
  function rect(x: number, y: number, w: number, h: number, fill: string, rx = 0, stroke = 'none') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`
  }
  const dot = (x: number, y: number, d: number, f: string, s = 'none') =>
    `<circle cx="${x}" cy="${y}" r="${d}" fill="${f}" stroke="${s}"/>`
  const path = (d: string, f: string, s = 'none') => `<path d="${d}" fill="${f}" stroke="${s}"/>`
  const group = (x: number, y: number, body: string, scale = 1) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`
  const stick = (x: number, y: number) =>
    dot(x, y, 10, ink, '#6c6d89') + dot(x, y, 8, metal) + dot(x, y, 5.6, dark, '#111424')
  const cross = (x: number, y: number) => group(x, y, path('M-3 -10h6v7h7v6H3v7h-6V3h-7v-6h7z', ink, rim))
  const keys = (x: number, y: number) =>
    group(
      x,
      y,
      seq(
        4,
        (i) =>
          dot(Math.cos(i * 1.571) * 7, Math.sin(i * 1.571) * 7, 3.8, ink, rim) +
          dot(Math.cos(i * 1.571) * 7, Math.sin(i * 1.571) * 7, 1, [t, '#a6f5ce', '#ff99aa', '#ffcc75'][i]),
      ),
    )
  const screen = (x: number, y: number, w: number, h: number) =>
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 128 72" preserveAspectRatio="none">` +
    rect(0, 0, 128, 72, glass) +
    dot(81, 31, 16, '#ffecb6') +
    seq(7, (i) => rect(0, 32 + i * 2, 128, 1, t)) +
    path('M0 19L13 28H18L23 34L34 31L49 42L64 36H68L83 43L105 23H112L128 8V72H0Z', '#473079') +
    path('M0 33L24 45L33 42L54 50L66 48L78 51L115 35L128 25V72H0Z', '#21194c') +
    path('M0 45L63 54L128 42V72H0Z', '#0e1233') +
    path('M73 53L8 72H128L84 53Z', t) +
    path('M74 53L16 72H121L83 53Z', '#30265f') +
    seq(12, (i) => rect(63 + i * 2, 53 + Math.pow(i / 3, 2), 1 + i / 3, 1, hi)) +
    path('M0 0H63L26 72H0Z', '#ffffff13') +
    '</svg>'
  const hand = ['lite', 'ns', 'ns2', 'deck', 'ally'].includes(m)
  const pad = (x: number, y: number, body: string) =>
    group(
      x,
      y,
      path('M5 10Q8 2 17 2H50Q60 2 63 12L71 38Q72 50 62 47L48 34H22L8 47Q-3 50-2 37Z', body, ink) +
        stick(14, 15) +
        cross(27, 26) +
        keys(54, 15) +
        stick(43, 26) +
        rect(29, 9, 10, 4, t, 2),
      0.9,
    )
  const fan = (x: number, y: number, size: number) =>
    group(
      x,
      y,
      dot(0, 0, 21, ink, rim) +
        dot(0, 0, 19, rgb) +
        dot(0, 0, 16, '#272240') +
        seq(
          8,
          (i) =>
            `<g transform="rotate(${i * 45})">` +
            path('M0 -3Q-22 -8 -6 -15Q-7 -8 2 -4Z', i % 2 ? t : '#e6d9ff') +
            '</g>',
        ) +
        dot(0, 0, 5, ink, t),
      size,
    )
  let body = ''
  if (hand) {
    const deck = m === 'deck' || m === 'ally',
      small = m === 'lite'
    const l = m === 'ns' ? '#38cfef' : m === 'ns2' ? dark : small ? t : m === 'ally' ? hi : metal
    const other = m === 'ns' ? '#ff5362' : l
    body =
      rect(21, 27, 218, 87, ink, 18) +
      rect(21, 21, 218, 89, metal, 18) +
      rect(21, 22, 47, 85, l, 17) +
      rect(192, 22, 47, 85, other, 17) +
      rect(54, 21, 152, 88, small ? t : deck ? dark : ink, 3)
    if (deck)
      body +=
        rect(15, 21, 43, 100, l, 19) + rect(202, 21, 43, 100, other, 19) + rect(59, 19, 142, 92, dark, 7)
    body +=
      rect(63, 24, 134, 81, ink, 6, rim) +
      screen(68, 29, 124, 71) +
      stick(39, 44) +
      keys(221, 45) +
      stick(219, deck ? 70 : 78) +
      cross(40, deck ? 70 : 77) +
      dot(42, 95, 3, ink, rim) +
      dot(218, 96, 4, ink, rim) +
      rect(50, 29, 7, 2, ink) +
      rect(203, 29, 7, 2, ink) +
      rect(205, 27, 2, 6, ink)
    if (deck) body += rect(26, 83, 24, 19, dark, 4, rim) + rect(210, 83, 24, 19, dark, 4, rim)
    if (small) body = group(12, 9, body, 0.91)
  } else if (m === 'tower') {
    body =
      rect(68, 122, 130, 6, ink, 3) +
      rect(56, 15, 148, 108, ink, 5, rim) +
      path('M56 15L86 5H178L204 15Z', rim) +
      rect(62, 21, 95, 96, dark, 2) +
      rect(69, 26, 83, 72, ink, 3, rim)
    body +=
      seq(9, (i) => rect(122 + i * 3, 34, 1, 28, i % 2 ? t : rim)) +
      fan(95, 49, 0.97) +
      rect(69, 73, 80, 18, metal, 2, rim) +
      rect(73, 76, 71, 2, t) +
      rect(82, 81, 51, 5, ink, 2) +
      rect(64, 100, 91, 16, metal, 2) +
      seq(3, (i) => fan(181, 34 + i * 35, 0.805)) +
      rect(160, 20, 1, 94, t) +
      rect(165, 119, 32, 1, hi)
    body += path('M62 21H123L73 117H62Z', '#ffffff0e') + path('M134 21H154L100 117H80Z', '#ffffff09')
  } else if (m === 'series') {
    body =
      path('M80 20H155V128L80 121Z', metal) +
      path('M155 20L183 12V117L155 128Z', '#101224') +
      path('M80 20L109 9H183L155 24Z', '#245348') +
      seq(14, (i) => rect(98 + i * 4, 17, 2, 4, ink)) +
      rect(89, 82, 2, 30, ink) +
      rect(93, 92, 2, 22, rim) +
      dot(93, 34, 4, t) +
      rect(143, 33, 1, 80, rim) +
      pad(148, 85, dark)
  } else if (m === 'mini' || m === 'retro') {
    body =
      path('M56 57L87 29H176L204 57Z', m === 'mini' ? rim : hi) +
      rect(56, 56, 148, 46, m === 'mini' ? metal : '#a8aaca', 6, ink) +
      rect(68, 66, 34, 8, ink, 3) +
      rect(115, 66, 14, 7, ink, 2) +
      rect(134, 66, 14, 7, ink, 2) +
      dot(184, 75, 7, ink, t) +
      rect(71, 86, 71, 4, ink, 1) +
      rect(60, 55, 139, 2, t)
    if (m === 'retro') body += pad(150, 79, hi)
  } else if (m === 'pocket') {
    body =
      rect(90, 9, 80, 124, ink, 12) +
      rect(90, 5, 80, 124, t, 12) +
      rect(97, 13, 66, 63, dark, 7) +
      screen(102, 18, 56, 51) +
      cross(109, 95) +
      keys(149, 92) +
      rect(121, 113, 15, 3, dark, 2)
  } else if (m === 'ps5') {
    body =
      path('M86 10Q105 76 93 124H165Q151 48 183 10Z', metal) +
      path('M83 3L113 18L119 125H90Q106 80 83 3Z', hi) +
      path('M149 18L181 4Q158 67 178 122L138 128Z', hi) +
      path('M114 17L120 125H124L116 20Z', t) +
      path('M149 15L135 125L132 122L146 16Z', t) +
      rect(149, 69, 2, 44, ink) +
      pad(145, 84, hi)
  } else if (m === 'seriesS') {
    body =
      rect(61, 30, 138, 88, hi, 5) +
      dot(111, 73, 37, ink) +
      seq(10, (i) => rect(94, 50 + i * 5, 34, 1, dark)) +
      dot(186, 42, 4, ink) +
      pad(145, 86, hi)
  } else
    body =
      path('M62 42H201L189 69H50ZM62 73H201L189 100H50Z', metal, rim) +
      rect(61, 69, 130, 4, t) +
      pad(143, 81, dark)
  return `<svg viewBox="0 0 260 140" aria-hidden="true" class="hardware"><defs>
 <linearGradient id="${id}m" x2="0.35" y2="1"><stop stop-color="#565a73"/><stop offset=".37" stop-color="#303246"/><stop offset="1" stop-color="#151727"/></linearGradient>
 <linearGradient id="${id}g" x2=".28" y2="1"><stop stop-color="#5a36cb"/><stop offset=".46" stop-color="${t}"/><stop offset=".77" stop-color="#ffa671"/><stop offset="1" stop-color="#ff6c92"/></linearGradient>
 <linearGradient id="${id}r"><stop stop-color="#8eefff"/><stop offset=".55" stop-color="${t}"/><stop offset="1" stop-color="#ff6dd4"/></linearGradient>
 </defs><ellipse cx="130" cy="126" fill="#0608156b" rx="91" ry="6"/>${body}</svg>`
}

// A little pixel skyline, painted once per rank or resize. No idle animation loop.
export function skyline(canvas: HTMLCanvasElement, stage: number) {
  const c = canvas.getContext('2d')!
  canvas.width = 540
  canvas.height = 132
  let seed = 341
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function box(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.fillStyle = color
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  const grad = c.createLinearGradient(0, 0, 0, 122)
  ;['#231965', '#5140b8', '#9860e7', '#ea77b3', '#febd83', '#ff8895'].forEach((col, i) =>
    grad.addColorStop(i / 5, col),
  )
  box(0, 0, 540, 132, grad)
  for (let i = 0; i < 180; i++) {
    const x = rnd() * 540,
      y = rnd() * 70
    box(x, y, 1, 1, '#ffffff8a')
    if (!(i % 15)) {
      box(x - 1, y, 3, 1, '#ffffdb')
      box(x, y - 1, 1, 3, '#ffffdb')
    }
  }
  const sun = c.createRadialGradient(361, 59, 15, 361, 59, 76)
  sun.addColorStop(0, '#ffb57d')
  sun.addColorStop(1, '#ffa66500')
  box(280, 0, 160, 119, sun)
  for (let y = -39; y <= 39; y++) {
    const a = Math.round(Math.sqrt(39 * 39 - y * y))
    if (y < 4 || y % 6 > Math.floor((y - 4) / 13))
      box(361 - a, 60 + y, 2 * a, 1, y < 0 ? '#fff5b7' : y < 16 ? '#ffdc90' : '#ffaf77')
  }
  for (let i = 0; i < 27; i++) {
    const x = rnd() * 540,
      y = 14 + rnd() * 58
    for (let n = 0; n < 6; n++) box(x + rnd() * 30, y + rnd() * 4, 5 + rnd() * 33, 1, '#ffd3c54d')
  }
  function tower(x: number, y: number, w: number, fill: string, light: string) {
    box(x, y, w, 132 - y, fill)
    if (rnd() > 0.48) {
      box(x + 2, y - 3, w - 4, 4, fill)
      box(x + w * 0.6, y - 9, 1, 7, fill)
      box(x + w * 0.6, y - 10, 1, 1, '#fc9eaa')
    }
    box(x, y, w, 1, light)
    for (let j = 2; j < w - 2; j += 3)
      for (let k = y + 4; k < 132; k += 4)
        if (rnd() > 0.6) box(x + j, k, 1, 2, rnd() > 0.8 ? '#ffd19d' : light)
  }
  for (let pass = 0; pass < 3; pass++) {
    let x = 0
    while (x < 540) {
      const w = 4 + Math.floor(rnd() * (7 + pass * 4)),
        y = 101 - 22 * rnd() + pass * 13 - Math.min(60, Math.abs(355 - x) * 0.235 * rnd())
      tower(x, y, w, ['#8751bc', '#553989', '#31205f'][pass], ['#ff94bc', '#c377f8', '#7872d9'][pass])
      x += w + Math.floor(rnd() * 3)
    }
  }
  tower(249, 45, 17, '#30226b', '#ed8abb')
  tower(253, 35, 10, '#362870', '#c294ff')
  box(258, 18, 1, 17, '#483082')
  box(258, 17, 1, 2, '#ff9b94')
  for (let x = 0; x < 540; x += 15) box(x, 128 - rnd() * 7, 16, 18, '#181431')
  box(371, 112, 169, 22, '#171532')
  box(380, 110, 160, 2, '#41347b')
  for (let i = 0; i < 12; i++) box(386 + rnd() * 158, 114 + rnd() * 17, rnd() * 12, 1, '#30225b')
  // A tiny pilot in an oversized exosuit overlooking the city.
  const ink = '#150f39',
    shadow = '#392a75',
    plate = '#7262ba',
    silver = '#e8dcff',
    edge = '#ffc7a6'
  const led = [
    '#9ce5ff',
    '#5feacc',
    '#74ffff',
    '#ffd160',
    '#ff9aac',
    '#a0fff0',
    '#fff087',
    '#fa9263',
    '#ff92f0',
    '#c7ff88',
  ][stage]
  function b(x: number, y: number, w: number, h: number, col: string) {
    box(412 + x, 25 + y, w, h, col)
  }
  for (let i = 0; i < 2; i++) {
    const x = i ? 25 : 3
    b(x, 54, 15, 30, ink)
    b(x - 3, 65, 21, 15, ink)
    b(x - 5, 80, 21, 6, ink)
    b(x, 61, 13, 15, shadow)
    b(x - 2, 66, 9, 11, plate)
    b(x - 3, 79, 11, 2, plate)
    b(x, 64, 5, 2, led)
  }
  b(-1, 34, 47, 22, ink)
  b(5, 54, 34, 6, ink)
  b(3, 36, 39, 12, plate)
  b(3, 42, 35, 12, shadow)
  b(6, 37, 24, 4, silver)
  b(6, 42, 17, 9, ink)
  b(9, 43, 10, 4, led)
  b(10, 43, 7, 1, 'white')
  for (const x of [-10, 34]) {
    b(x, 32, 21, 17, ink)
    b(x + 2, 29, 16, 8, ink)
    b(x + 2, 34, 14, 9, plate)
    b(x + 3, 31, 12, 5, silver)
    b(x + 2, 34, 2, 10, edge)
    b(x + 3, 45, 14, 23, ink)
    b(x + 2, 51, 16, 13, ink)
    b(x + 3, 50, 12, 9, shadow)
    b(x + 3, 50, 5, 10, plate)
    b(x + 5, 53, 6, 2, led)
  }
  b(0, 6, 38, 23, ink)
  b(4, 3, 29, 28, ink)
  b(8, 1, 21, 6, ink)
  b(-2, 12, 4, 13, ink)
  b(3, 8, 32, 18, plate)
  b(5, 6, 25, 11, silver)
  b(8, 3, 19, 6, silver)
  b(3, 8, 10, 4, edge)
  b(0, 13, 29, 13, ink)
  b(3, 16, 21, 5, led)
  b(4, 16, 17, 2, '#fffcea')
  b(27, 17, 4, 9, shadow)
  b(32, 13, 7, 12, ink)
  b(33, 14, 4, 8, silver)
  b(9, 24, 14, 3, plate)
  b(10, 26, 10, 2, silver)
  b(35, -5, 2, 18, ink)
  b(35, -6, 2, 3, led)
  b(6, 29, 29, 4, '#e73b65')
  b(11, 30, 21, 1, '#ffab80')
  for (let i = 0; i < 61; i += 3) {
    const y = 27 + Math.sin(i * 0.115) * 4 - i * 0.2
    b(32 + i, y, 4, Math.max(1, 7 - i / 10), '#ef4573')
    b(32 + i, y, 4, 1, '#ff9b89')
  }
  for (let x = 0; x < 8; x++) b(-15 + x * 10, 89, 8, 1, shadow)
}
