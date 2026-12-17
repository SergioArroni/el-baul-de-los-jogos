// First batch of covers for the own catalog: well-known games anyone may add. Original
// drawings of what each game is about, with no logos or box art.
import { burst, card, cover, die, gem, sparkle } from './frame.mjs';

const hex = (cx, cy, r, fill, extra = '') =>
  `<path d="${Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${(cx + r * Math.cos((Math.PI / 3) * i + Math.PI / 6)).toFixed(1)} ${(cy + r * Math.sin((Math.PI / 3) * i + Math.PI / 6)).toFixed(1)}`).join('')}z" fill="${fill}" ${extra}/>`;
const disc = (cx, cy, r, fill, ring = '#0002') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="none" stroke="${ring}" stroke-width="3"/>`;
const tile = (x, y, w, h, fill, inner = '', rotate = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotate})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="${fill}"/>${inner}</g>`;
const letter = (text, size, fill, y = size * 0.35) =>
  `<text y="${y}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${size}" fill="${fill}">${text}</text>`;
const pips = (n, r = 4, fill = '#22223b') => ({
  1: [[0, 0]], 2: [[-9, -9], [9, 9]], 3: [[-10, -10], [0, 0], [10, 10]], 4: [[-9, -9], [9, -9], [-9, 9], [9, 9]],
  5: [[-10, -10], [10, -10], [0, 0], [-10, 10], [10, 10]], 6: [[-9, -12], [9, -12], [-9, 0], [9, 0], [-9, 12], [9, 12]],
}[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join(''));
const domino = (x, y, a, b, rotate) =>
  tile(x, y, 52, 100, '#fffdf7', `<path d="M-20 0h40" stroke="#22223b" stroke-width="3"/><g transform="translate(0 -25)">${pips(a)}</g><g transform="translate(0 25)">${pips(b)}</g>`, rotate);
const grid = (x, y, cols, rows, step, draw) =>
  Array.from({ length: cols * rows }, (_, i) => draw(x + (i % cols) * step, y + Math.floor(i / cols) * step, i % cols, Math.floor(i / cols))).join('');
const tree = (x, y, s, fill, trunk = '#6b4226') =>
  `<rect x="${x - s * 0.08}" y="${y}" width="${s * 0.16}" height="${s * 0.4}" fill="${trunk}"/><path d="M${x} ${y - s}l${s * 0.45} ${s * 0.6}h${-s * 0.2}l${s * 0.3} ${s * 0.45}H${x - s * 0.55}l${s * 0.3} ${-s * 0.45}h${-s * 0.2}z" fill="${fill}"/>`;
const tower = (x, y, w, h, fill, roof) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${fill}"/><path d="M${x - w / 2 - 6} ${y - h}L${x} ${y - h - w}L${x + w / 2 + 6} ${y - h}z" fill="${roof}"/><rect x="${x - 5}" y="${y - h + 14}" width="10" height="16" rx="5" fill="#22223b" opacity="0.5"/>`;
const chip = (cx, cy, r, fill) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff" stroke-width="${r * 0.22}" stroke-dasharray="${r * 0.5} ${r * 0.55}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="none" stroke="#fff" stroke-width="2"/>`;
const meeple = (x, y, s, fill) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-22" r="10" fill="${fill}"/><path d="M-26-6c8-6 44-6 52 0l-8 10-8-4 8 30h-14l-4-12-4 12h-14l8-30-8 4z" fill="${fill}"/></g>`;

export default {
  catan: cover({ from: '#f4a259', to: '#bc4b51', light: '#ffe8a3' }, `
    ${hex(150, 150, 44, '#e9c46a')}${hex(74, 150, 44, '#588157')}${hex(226, 150, 44, '#a44a3f')}
    ${hex(112, 84, 44, '#8d99ae')}${hex(188, 84, 44, '#90be6d')}${hex(112, 216, 44, '#d4a373')}${hex(188, 216, 44, '#588157')}
    <circle cx="150" cy="150" r="17" fill="#fffdf7"/>${letter('8', 22, '#bc4b51').replace('<text', '<text x="150"').replace(`y="${22 * 0.35}"`, 'y="158"')}
    <path d="M100 150l12-14 12 14v14h-24z" fill="#fffdf7"/><path d="M196 196h26" stroke="#1d3557" stroke-width="8" stroke-linecap="round"/>`),

  'aventureros-al-tren': cover({ from: '#2a6f97', to: '#012a4a', light: '#ffd166' }, `
    <path d="M10 236c70-40 210-40 280 0" stroke="#fffdf7" stroke-width="5" stroke-dasharray="18 10" fill="none" opacity="0.7"/>
    <g transform="translate(46 112)"><rect x="0" y="30" width="150" height="62" rx="10" fill="#d62828"/><rect x="100" y="0" width="64" height="92" rx="10" fill="#9d0208"/>
    <rect x="112" y="14" width="40" height="30" rx="5" fill="#ffd166"/><rect x="18" y="4" width="22" height="30" fill="#22223b"/><rect x="12" y="-4" width="34" height="12" rx="5" fill="#22223b"/>
    <path d="M-2 92l-24 18h30z" fill="#ffd166"/><circle cx="30" cy="100" r="19" fill="#22223b"/><circle cx="82" cy="100" r="19" fill="#22223b"/><circle cx="134" cy="100" r="19" fill="#22223b"/>
    <circle cx="30" cy="100" r="7" fill="#ffd166"/><circle cx="82" cy="100" r="7" fill="#ffd166"/><circle cx="134" cy="100" r="7" fill="#ffd166"/></g>
    <circle cx="86" cy="80" r="16" fill="#fff" opacity="0.8"/><circle cx="112" cy="58" r="22" fill="#fff" opacity="0.6"/><circle cx="150" cy="40" r="26" fill="#fff" opacity="0.4"/>`),

  pandemic: cover({ from: '#1d3557', to: '#0b132b', light: '#a8dadc' }, `
    <circle cx="150" cy="150" r="96" fill="#457b9d"/><path d="M92 96c26-14 40 6 30 26s-40 22-48 6 2-24 18-32zM160 76c30-6 56 14 62 38s-16 20-32 14-40-30-30-52zM120 178c22-6 50 6 54 28s-22 34-42 28-30-48-12-56z" fill="#90be6d"/>
    ${[[110, 110, '#e63946'], [196, 102, '#ffd166'], [146, 204, '#22223b'], [214, 176, '#3a86ff']].map(([x, y, c]) => `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="3" fill="${c}" stroke="#fff" stroke-width="2"/>`).join('')}
    <path d="M110 110L196 102M196 102L214 176M146 204L214 176M110 110L146 204" stroke="#fff" stroke-width="2" stroke-dasharray="5 5" opacity="0.8"/>
    <circle cx="150" cy="150" r="96" fill="none" stroke="#a8dadc" stroke-width="4"/>`),

  wingspan: cover({ from: '#a8dadc', to: '#457b9d', light: '#fffdf7' }, `
    <path d="M40 236c60-20 160-20 220 0" stroke="#6b4226" stroke-width="10" stroke-linecap="round" fill="none"/>
    <g transform="translate(150 150)"><ellipse cx="0" cy="14" rx="62" ry="46" fill="#e76f51"/><circle cx="48" cy="-30" r="30" fill="#e76f51"/>
    <path d="M-10 6c-40-10-80 6-104 40 40 6 84-2 110-26z" fill="#264653"/><path d="M74-32l30 8-30 10z" fill="#ffd166"/><circle cx="56" cy="-36" r="5" fill="#22223b"/>
    <path d="M-58 24l-50 26 40 4z" fill="#264653"/><path d="M-6 58v24M14 58v24" stroke="#6b4226" stroke-width="5" stroke-linecap="round"/></g>
    <ellipse cx="62" cy="88" rx="15" ry="20" fill="#fffdf7"/><ellipse cx="244" cy="70" rx="12" ry="16" fill="#ffd166"/>`),

  'terraforming-mars': cover({ from: '#3d1308', to: '#0b0c10', light: '#ff9f1c' }, `
    <circle cx="150" cy="156" r="100" fill="#c1440e"/><path d="M70 120c40-20 70 10 110-6s50 20 60 30" stroke="#8c2f0b" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="112" cy="184" r="16" fill="#8c2f0b"/><circle cx="196" cy="206" r="10" fill="#8c2f0b"/><path d="M96 92a100 100 0 0 1 120 0" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.5" fill="none"/>
    ${hex(176, 150, 26, '#90be6d')}${hex(132, 140, 20, '#4cc9f0')}
    ${sparkle(46, 60, 14, '#fff')}${sparkle(256, 90, 10, '#fff')}${sparkle(240, 250, 8, '#fff')}`),

  dixit: cover({ from: '#5a189a', to: '#240046', light: '#ffd6ff' }, `
    <circle cx="206" cy="84" r="46" fill="#fff3b0"/><circle cx="226" cy="72" r="40" fill="#3c096c"/>
    <path d="M96 260L150 70" stroke="#ffd6ff" stroke-width="6" stroke-linecap="round"/><path d="M130 260L184 70" stroke="#ffd6ff" stroke-width="6" stroke-linecap="round"/>
    ${[232, 196, 160, 124, 88].map((y, i) => `<path d="M${104 + i * 10.4} ${y}h34" stroke="#ffd6ff" stroke-width="6" stroke-linecap="round"/>`).join('')}
    <path d="M52 250c-6-30 16-34 14-58 10 4 16 14 14 26 12-4 20 16 10 32z" fill="#ff9e00"/><circle cx="60" cy="206" r="3" fill="#240046"/>
    ${sparkle(60, 70, 12, '#fff')}${sparkle(250, 180, 10, '#ffd6ff')}${sparkle(110, 40, 7, '#fff')}`),

  monopoly: cover({ from: '#52b788', to: '#1b4332', light: '#fff3b0' }, `
    <g transform="translate(92 176)"><path d="M-46 0L0-40l46 40v52h-92z" fill="#2d6a4f"/><path d="M-56 2L0-48l56 50" stroke="#fffdf7" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="-10" y="20" width="20" height="32" fill="#fffdf7"/></g>
    <g transform="translate(208 150)"><rect x="-44" y="-50" width="88" height="128" rx="6" fill="#d62828"/><path d="M-52-50L0-82l52 32z" fill="#9d0208"/>
    ${grid(-28, -34, 3, 3, 22, (x, y) => `<rect x="${x}" y="${y}" width="12" height="14" fill="#ffd166"/>`)}<rect x="-10" y="50" width="20" height="28" fill="#fffdf7"/></g>
    <circle cx="150" cy="70" r="30" fill="#ffd166"/><circle cx="150" cy="70" r="22" fill="none" stroke="#b08900" stroke-width="3"/>`),

  risk: cover({ from: '#bc4749', to: '#370617', light: '#ffd166' }, `
    <path d="M150 50l92 30v74c0 60-44 96-92 116-48-20-92-56-92-116V80z" fill="#fffdf7"/><path d="M150 50l92 30v74c0 60-44 96-92 116z" fill="#e9ecef"/>
    <path d="M100 110c20-12 44 0 40 20s-30 26-42 12-8-26 2-32zM160 150c24-8 46 8 40 30s-34 20-44 6-6-32 4-36zM112 190c16-4 30 8 26 22s-24 14-30 4-4-22 4-26z" fill="#bc4749"/>
    <path d="M140 130L160 170M136 200L162 180" stroke="#22223b" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8"/>
    ${sparkle(150, 96, 10, '#ffd166')}`),

  cluedo: cover({ from: '#3a0ca3', to: '#10002b', light: '#f1c40f' }, `
    <circle cx="130" cy="130" r="72" fill="#a8dadc" fill-opacity="0.35" stroke="#f1c40f" stroke-width="14"/>
    <path d="M182 184l60 64" stroke="#6b4226" stroke-width="22" stroke-linecap="round"/><path d="M180 182l12 12" stroke="#f1c40f" stroke-width="22" stroke-linecap="round"/>
    <g fill="#fffdf7"><ellipse cx="112" cy="140" rx="14" ry="22" transform="rotate(-18 112 140)"/><circle cx="96" cy="106" r="6"/><circle cx="110" cy="100" r="6"/><circle cx="124" cy="102" r="5"/><circle cx="135" cy="110" r="4.5"/>
    <ellipse cx="156" cy="158" rx="10" ry="15" transform="rotate(14 156 158)" opacity="0.7"/></g>
    <path d="M92 86a56 56 0 0 1 60-14" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.7"/>`),

  scrabble: cover({ from: '#2a9d8f', to: '#1d3557', light: '#fefae0' }, `
    ${[['J', 60, 120, -8], ['O', 120, 112, 4], ['G', 180, 118, -4], ['O', 240, 110, 7], ['C', 150, 190, -3]].map(([l, x, y, r]) => tile(x, y, 54, 54, '#f2cc8f', letter(l, 34, '#3d2c2e'), r)).join('')}
    ${tile(90, 196, 54, 54, '#e9c46a', letter('O', 34, '#3d2c2e'), 6)}${tile(210, 190, 54, 54, '#e9c46a', letter('A', 34, '#3d2c2e'), -6)}
    ${sparkle(40, 60, 10, '#fff')}${sparkle(262, 240, 12, '#fefae0')}`),

  ajedrez: cover({ from: '#495057', to: '#161a1d', light: '#f8f9fa' }, `
    ${grid(30, 200, 6, 2, 40, (x, y, c, r) => `<rect x="${x}" y="${y}" width="40" height="40" fill="${(c + r) % 2 ? '#f8f9fa' : '#343a40'}" opacity="0.6"/>`)}
    <g transform="translate(150 150)" fill="#f8f9fa"><path d="M-34 70h68l-8-22h-52z"/><path d="M-22 48c0-40 10-50-6-70 4-22 26-40 50-34l10-14 4 20c18 12 24 40 20 58l-26-8-10 14c6 10 10 20 8 34z"/><circle cx="12" cy="-34" r="4" fill="#161a1d"/></g>
    <g transform="translate(64 196) scale(0.6)" fill="#adb5bd"><circle cx="0" cy="-40" r="18"/><path d="M-16-22h32l-6 14c8 14 12 30 12 46h-44c0-16 4-32 12-46z"/><rect x="-28" y="38" width="56" height="14" rx="4"/></g>`),

  damas: cover({ from: '#9d0208', to: '#370617', light: '#ffba08' }, `
    <g transform="translate(150 150) rotate(-10)">${grid(-100, -100, 5, 5, 40, (x, y, c, r) => `<rect x="${x}" y="${y}" width="40" height="40" fill="${(c + r) % 2 ? '#22223b' : '#f2e9e4'}"/>`)}
    ${[[-80, -80, '#e63946'], [0, -80, '#e63946'], [-40, -40, '#e63946'], [40, 40, '#f8f9fa'], [-40, 40, '#f8f9fa'], [0, 80, '#f8f9fa'], [80, 0, '#e63946']].map(([x, y, c]) => disc(x, y, 15, c)).join('')}
    <path d="M32 32l8-10 8 10 8-10 0 16h-24z" fill="#ffba08" transform="translate(-40 -32)"/></g>`),

  parchis: cover({ from: '#fefae0', to: '#e9c46a', light: '#ffffff' }, `
    <g transform="translate(150 150)"><rect x="-104" y="-104" width="208" height="208" rx="14" fill="#fffdf7"/>
    <rect x="-104" y="-104" width="74" height="74" rx="12" fill="#e63946"/><rect x="30" y="-104" width="74" height="74" rx="12" fill="#3a86ff"/><rect x="-104" y="30" width="74" height="74" rx="12" fill="#ffbe0b"/><rect x="30" y="30" width="74" height="74" rx="12" fill="#06a77d"/>
    <path d="M-30-30L0 0L30-30z" fill="#3a86ff"/><path d="M30-30L0 0L30 30z" fill="#06a77d"/><path d="M30 30L0 0L-30 30z" fill="#ffbe0b"/><path d="M-30 30L0 0L-30-30z" fill="#e63946"/>
    ${[[-67, -67], [67, -67], [-67, 67], [67, 67]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="#fffdf7"/>`).join('')}
    <rect x="-104" y="-104" width="208" height="208" rx="14" fill="none" stroke="#3d2c2e" stroke-width="5"/></g>${die(238, 236, 44, 14, 5)}`),

  uno: cover({ from: '#22223b', to: '#0b090a', light: '#ffffff', glowY: 160 }, `
    ${[['#e63946', -26, 92, '7'], ['#ffbe0b', -9, 128, '2'], ['#06a77d', 9, 170, '+2'], ['#3a86ff', 26, 208, '0']].map(([c, r, x, t]) =>
    card(x, 156, 92, 138, r, '#fffdf7', `<rect x="-38" y="-61" width="76" height="122" rx="8" fill="${c}"/>${letter(t, 44, '#fffdf7')}`)).join('')}`),

  domino: cover({ from: '#264653', to: '#14213d', light: '#e9c46a' }, `
    ${domino(92, 150, 6, 3, -16)}${domino(160, 140, 3, 5, 6)}${domino(226, 164, 5, 1, 24)}
    ${sparkle(44, 56, 10, '#e9c46a')}${sparkle(258, 60, 8, '#fff')}`),

  backgammon: cover({ from: '#7f4f24', to: '#3c1f0d', light: '#ffe6a7' }, `
    <rect x="34" y="46" width="232" height="214" rx="10" fill="#582f0e"/><rect x="46" y="58" width="208" height="190" fill="#ddb892"/><rect x="144" y="58" width="12" height="190" fill="#582f0e"/>
    ${[0, 1, 2, 3, 4, 5].map(i => { const x = 46 + (i < 3 ? i : i + 0.38) * 33 + 16; return `<path d="M${x - 15} 58h30l-15 80z" fill="${i % 2 ? '#9d0208' : '#22223b'}"/><path d="M${x - 15} 248h30l-15-80z" fill="${i % 2 ? '#22223b' : '#9d0208'}"/>`; }).join('')}
    ${disc(62, 72, 13, '#fffdf7')}${disc(62, 98, 13, '#fffdf7')}${disc(240, 234, 13, '#22223b', '#fff3')}${disc(240, 208, 13, '#22223b', '#fff3')}${disc(95, 234, 13, '#fffdf7')}`),

  go: cover({ from: '#dda15e', to: '#bc6c25', light: '#fefae0' }, `
    <g transform="translate(150 150) rotate(-6)"><rect x="-108" y="-108" width="216" height="216" rx="6" fill="#e9c46a"/>
    ${[-80, -40, 0, 40, 80].map(v => `<path d="M-96 ${v}H96M${v}-96V96" stroke="#3d2c2e" stroke-width="2"/>`).join('')}
    ${[[-40, -40, 1], [0, -40, 0], [40, -40, 1], [-40, 0, 0], [0, 0, 1], [40, 0, 0], [0, 40, 0], [-80, 40, 1], [80, 80, 1], [40, 40, 1], [-40, 80, 0]].map(([x, y, w]) => `<circle cx="${x}" cy="${y}" r="16" fill="${w ? '#fffdf7' : '#1b1b1e'}"/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#fff" opacity="${w ? 0 : 0.25}"/>`).join('')}</g>`),

  stratego: cover({ from: '#1d3557', to: '#780000', light: '#fdf0d5' }, `
    <path d="M150 36v224" stroke="#fdf0d5" stroke-width="4" stroke-dasharray="10 8" opacity="0.6"/>
    <g transform="translate(86 150)"><rect x="-4" y="-80" width="8" height="160" rx="4" fill="#fdf0d5"/><path d="M4-78c30-12 40 14 66 2v52c-26 12-36-14-66-2z" fill="#669bbc"/><rect x="-22" y="74" width="44" height="12" rx="6" fill="#fdf0d5"/></g>
    <g transform="translate(214 160)"><circle r="46" fill="#22223b"/><rect x="-10" y="-62" width="20" height="22" rx="4" fill="#22223b"/><path d="M0-62c8-22 26-22 34-14" stroke="#fdf0d5" stroke-width="5" fill="none" stroke-linecap="round"/>${burst(36, -80, 18, '#ffb703', 8)}<path d="M-22-14a30 30 0 0 1 20-18" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.5"/></g>`),

  rummikub: cover({ from: '#0077b6', to: '#03045e', light: '#caf0f8' }, `
    ${[['7', '#e63946', 66, 104, -6], ['8', '#e63946', 122, 100, 0], ['9', '#e63946', 178, 100, 3], ['10', '#e63946', 234, 106, 8]].map(([t, c, x, y, r]) => tile(x, y, 50, 72, '#fffdf7', letter(t, 30, c, 6) + `<circle cy="24" r="6" fill="none" stroke="${c}" stroke-width="2"/>`, r)).join('')}
    ${[['4', '#1b1b1e', 94, 200, 4], ['4', '#f4a261', 150, 204, -3], ['4', '#0077b6', 206, 200, 5]].map(([t, c, x, y, r]) => tile(x, y, 50, 72, '#fffdf7', letter(t, 30, c, 6) + `<circle cy="24" r="6" fill="none" stroke="${c}" stroke-width="2"/>`, r)).join('')}`),

  mastermind: cover({ from: '#343a40', to: '#0b090a', light: '#ffd166' }, `
    <rect x="62" y="40" width="176" height="226" rx="16" fill="#6c584c"/>
    ${grid(96, 72, 4, 5, 36, (x, y, c, r) => `<circle cx="${x}" cy="${y}" r="13" fill="${r === 4 ? '#3d2c2e' : ['#e63946', '#ffbe0b', '#06a77d', '#3a86ff', '#f72585', '#fffdf7'][(c * 3 + r * 5 + c * r) % 6]}"/>`)}
    <rect x="78" y="226" width="144" height="30" rx="10" fill="#3d2c2e"/>${[100, 134, 168, 202].map(x => letter('?', 20, '#ffd166', 0).replace('<text', `<text x="${x}"`).replace('y="0"', 'y="248"')).join('')}`),

  poker: cover({ from: '#1b4332', to: '#081c15', light: '#d8f3dc' }, `
    ${card(116, 130, 86, 124, -14, '#fffdf7', letter('A', 40, '#22223b', -18) + `<path d="M0 8c-14 14-26 20-26 32 0 12 14 14 22 6l-4 14h16l-4-14c8 8 22 6 22-6 0-12-12-18-26-32z" fill="#22223b"/>`)}
    ${card(186, 130, 86, 124, 12, '#fffdf7', letter('K', 40, '#d62828', -18) + `<path d="M0 50c-20-16-26-24-26-34 0-14 18-16 26-4 8-12 26-10 26 4 0 10-6 18-26 34z" fill="#d62828"/>`)}
    ${chip(78, 232, 26, '#d62828')}${chip(124, 242, 26, '#22223b')}${chip(208, 236, 26, '#1d4ed8')}${chip(244, 220, 22, '#d62828')}`),

  mahjong: cover({ from: '#2d6a4f', to: '#081c15', light: '#d8f3dc' }, `
    ${[[78, 120, -8, '<circle r="16" fill="#d62828"/><circle r="8" fill="#fffdf7"/>'], [150, 112, 2, '<path d="M-4-26v52M6-26v52" stroke="#2d6a4f" stroke-width="6" stroke-linecap="round"/><path d="M-12 0h26" stroke="#2d6a4f" stroke-width="4"/>'], [222, 122, 9, '<path d="M-16-22h32v44h-32z" fill="none" stroke="#1d4ed8" stroke-width="5"/>']].map(([x, y, r, inner]) => tile(x, y, 62, 90, '#fffdf7', `<rect x="-31" y="36" width="62" height="9" fill="#52b788"/>${inner}`, r)).join('')}
    ${[[112, 214, 5, '<circle cx="-10" cy="-12" r="8" fill="#1d4ed8"/><circle cx="10" cy="-12" r="8" fill="#2d6a4f"/><circle cx="-10" cy="12" r="8" fill="#2d6a4f"/><circle cx="10" cy="12" r="8" fill="#d62828"/>'], [188, 214, -6, '<path d="M0-24v48M-18 0h36M-14-16l28 32M14-16l-28 32" stroke="#d62828" stroke-width="5" stroke-linecap="round"/>']].map(([x, y, r, inner]) => tile(x, y, 62, 90, '#fffdf7', `<rect x="-31" y="36" width="62" height="9" fill="#52b788"/>${inner}`, r)).join('')}`),

  'conecta-4': cover({ from: '#ffd60a', to: '#fb8500', light: '#ffffff' }, `
    <rect x="34" y="56" width="232" height="200" rx="18" fill="#1d4ed8"/><rect x="24" y="250" width="252" height="16" rx="8" fill="#1e3a8a"/>
    ${grid(64, 86, 6, 5, 34.4, (x, y, c, r) => `<circle cx="${x}" cy="${y}" r="13" fill="${{ '4,0': '#ffd60a', '4,1': '#e63946', '3,1': '#ffd60a', '4,2': '#ffd60a', '3,2': '#e63946', '2,2': '#ffd60a', '4,3': '#e63946', '3,3': '#ffd60a', '2,3': '#e63946', '1,3': '#ffd60a', '4,4': '#e63946', '3,4': '#e63946' }[`${r},${c}`] ?? '#0b132b'}"/>`)}
    <path d="M64 224L167 121" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`),

  'hundir-la-flota': cover({ from: '#48cae4', to: '#023e8a', light: '#caf0f8' }, `
    ${grid(40, 50, 6, 5, 44, (x, y) => `<rect x="${x}" y="${y}" width="44" height="44" fill="none" stroke="#caf0f8" stroke-width="1.5" opacity="0.5"/>`)}
    <g transform="translate(150 176)"><path d="M-96 0h192l-22 40h-148z" fill="#495057"/><rect x="-50" y="-26" width="90" height="26" fill="#adb5bd"/><rect x="-20" y="-52" width="34" height="26" fill="#dee2e6"/><rect x="-4" y="-78" width="6" height="26" fill="#495057"/><path d="M40-16h44" stroke="#343a40" stroke-width="7" stroke-linecap="round"/></g>
    <path d="M30 222c20-12 40 12 60 0s40 12 60 0 40 12 60 0 40 12 60 0v50H30z" fill="#0077b6"/>
    ${burst(230, 86, 24, '#ffb703', 10)}<circle cx="84" cy="94" r="10" fill="none" stroke="#fff" stroke-width="4"/><circle cx="128" cy="138" r="7" fill="#e63946"/>`),

  'la-oca': cover({ from: '#ffd166', to: '#ef8354', light: '#fffdf7' }, `
    <path d="M150 150m-104 0a104 104 0 1 0 208 0a104 104 0 1 0 -208 0" fill="none" stroke="#fffdf7" stroke-width="26" stroke-dasharray="30 6" opacity="0.85"/>
    <g transform="translate(150 156)"><ellipse cx="-6" cy="28" rx="54" ry="38" fill="#fffdf7"/><path d="M22 10c0-40 8-56 6-76 0-18 30-20 34-2 2 12-8 18-12 30s2 40-4 60z" fill="#fffdf7"/>
    <path d="M60-70l26 6-24 10z" fill="#f77f00"/><circle cx="48" cy="-72" r="4" fill="#22223b"/><path d="M-50 20c-20-8-34 4-40 16 16 8 34 4 44-6z" fill="#e9ecef"/><path d="M-10 64v18m-8 0h16M14 64v18m-8 0h16" stroke="#f77f00" stroke-width="5" stroke-linecap="round"/></g>
    ${die(52, 232, 40, -12, 6)}`),

  'tres-en-raya': cover({ from: '#4361ee', to: '#3a0ca3', light: '#f72585' }, `
    <path d="M112 52v196M188 52v196M52 112h196M52 188h196" stroke="#fffdf7" stroke-width="10" stroke-linecap="round"/>
    ${[[74, 74], [150, 150], [226, 226]].map(([x, y]) => `<path d="M${x - 20} ${y - 20}l40 40M${x + 20} ${y - 20}l-40 40" stroke="#f72585" stroke-width="12" stroke-linecap="round"/>`).join('')}
    ${[[226, 74], [74, 150], [150, 226]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#4cc9f0" stroke-width="11"/>`).join('')}
    <path d="M56 56L244 244" stroke="#ffd166" stroke-width="5" stroke-linecap="round" opacity="0.9"/>`),

  'king-of-tokyo': cover({ from: '#f72585', to: '#7209b7', light: '#ffd60a' }, `
    ${[[30, 70, 34], [70, 110, 30], [214, 90, 40], [258, 60, 28]].map(([x, h, w]) => `<rect x="${x}" y="${260 - h}" width="${w}" height="${h}" fill="#22223b"/>${grid(x + 6, 266 - h, 2, Math.floor(h / 18), 13, (a, b) => `<rect x="${a}" y="${b}" width="7" height="9" fill="#ffd60a" opacity="0.8"/>`)}`).join('')}
    <g transform="translate(150 158)"><path d="M-52 102c-10-50-6-110 10-140 10-24 74-24 84 0 16 30 20 90 10 140z" fill="#38b000"/><path d="M-30-54l-14-30 30 14 14-30 14 30 30-14-14 30z" fill="#70e000"/>
    <circle cx="-20" cy="-22" r="12" fill="#fffdf7"/><circle cx="20" cy="-22" r="12" fill="#fffdf7"/><circle cx="-18" cy="-20" r="5" fill="#22223b"/><circle cx="22" cy="-20" r="5" fill="#22223b"/>
    <path d="M-32 10h64l-8 22h-48z" fill="#22223b"/><path d="M-26 10l7 12 7-12 6 12 6-12 6 12 7-12 7 12 6-12" fill="#fffdf7"/><path d="M-52 30l-34-14 8 34zM52 30l34-14-8 34z" fill="#38b000"/></g>`),

  'love-letter': cover({ from: '#9d0208', to: '#6a040f', light: '#ffccd5' }, `
    <g transform="translate(150 150) rotate(-6)"><rect x="-100" y="-66" width="200" height="132" rx="8" fill="#fff0f3"/><path d="M-100-60L0 14l100-74" stroke="#ffb3c1" stroke-width="5" fill="none"/><path d="M-100 62L-26 4M100 62L26 4" stroke="#ffb3c1" stroke-width="5"/>
    <circle cx="0" cy="12" r="26" fill="#c9184a"/><path d="M0 26c-14-10-18-16-18-23 0-10 13-12 18-3 5-9 18-7 18 3 0 7-4 13-18 23z" fill="#ffccd5"/></g>
    <path d="M40 60l16 6-12 12zM250 220c-10-8-14-12-14-18 0-8 10-9 14-2 4-7 14-6 14 2 0 6-4 10-14 18z" fill="#ffccd5"/>${sparkle(244, 62, 10, '#fff')}`),

  patchwork: cover({ from: '#e9c46a', to: '#e76f51', light: '#fffdf7' }, `
    <g transform="translate(150 150) rotate(8)">${grid(-100, -100, 5, 5, 40, (x, y, c, r) => { const f = ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51', '#8ecae6', '#ffb4a2'][(c * 2 + r * 3 + c * r) % 7]; return `<rect x="${x}" y="${y}" width="40" height="40" fill="${f}"/>${(c + r) % 3 ? '' : `<circle cx="${x + 20}" cy="${y + 20}" r="7" fill="#fffdf7" opacity="0.7"/>`}`; })}
    ${[-60, -20, 20, 60].map(v => `<path d="M-100 ${v}h200M${v}-100v200" stroke="#fffdf7" stroke-width="2.5" stroke-dasharray="6 5"/>`).join('')}</g>
    <g transform="translate(232 236)"><circle r="24" fill="#1d4ed8"/><circle cx="-8" cy="-8" r="4" fill="#fffdf7"/><circle cx="8" cy="-8" r="4" fill="#fffdf7"/><circle cx="-8" cy="8" r="4" fill="#fffdf7"/><circle cx="8" cy="8" r="4" fill="#fffdf7"/></g>`),

  jaipur: cover({ from: '#f77f00', to: '#9d0208', light: '#ffe8a3' }, `
    <circle cx="226" cy="76" r="34" fill="#ffd166"/><path d="M0 250c50-30 100-30 150-6s100 20 150-6v50H0z" fill="#e9c46a"/>
    <g transform="translate(140 170)" fill="#6b4226"><path d="M-70 20c0-44 26-66 50-44 8-24 40-26 46 0 22-10 40 8 44 30l20-64c4-18 30-12 26 6l-22 80c-6 20-30 24-50 24h-80c-20 0-34-12-34-32z"/>
    <rect x="-58" y="36" width="12" height="52" rx="6"/><rect x="-26" y="40" width="12" height="48" rx="6"/><rect x="34" y="40" width="12" height="48" rx="6"/><rect x="62" y="36" width="12" height="52" rx="6"/><circle cx="106" cy="-50" r="3" fill="#fffdf7"/></g>
    <path d="M88 130h92l-8 34h-76z" fill="#d62828"/><path d="M88 130h92" stroke="#ffd166" stroke-width="5"/>${gem(60, 76, 18, '#06d6a0')}`),

  kingdomino: cover({ from: '#4cc9f0', to: '#4361ee', light: '#ffd60a' }, `
    ${tile(104, 176, 84, 84, '#90be6d', tree(-18, 8, 34, '#2d6a4f') + tree(16, 16, 28, '#40916c'), -5)}${tile(190, 172, 84, 84, '#f2cc8f', `<path d="M-30 20c14-20 26-20 40 0s20 10 22 0" stroke="#bc6c25" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="14" cy="-18" r="10" fill="#ffd60a"/>`, -5)}
    ${tile(148, 92, 84, 84, '#48cae4', `<path d="M-30-6c10-10 20 10 30 0s20 10 30 0M-30 18c10-10 20 10 30 0s20 10 30 0" stroke="#fffdf7" stroke-width="5" fill="none" stroke-linecap="round"/>`, 4)}
    <g transform="translate(150 44)"><path d="M-34 20l-8-40 22 18 20-28 20 28 22-18-8 40z" fill="#ffd60a"/><rect x="-34" y="20" width="68" height="10" rx="3" fill="#ffb703"/></g>`),

  takenoko: cover({ from: '#b7e4c7', to: '#40916c', light: '#ffffff' }, `
    ${[[56, 220, 5], [92, 170, 4], [240, 200, 5]].map(([x, h, n]) => Array.from({ length: n }, (_, i) => `<rect x="${x - 9}" y="${262 - (i + 1) * (h / n)}" width="18" height="${h / n - 3}" rx="6" fill="${i % 2 ? '#74c69d' : '#52b788'}"/>`).join('') + `<path d="M${x + 8} ${262 - h * 0.7}q26-14 36 4-22 6-36-4z" fill="#2d6a4f"/>`).join('')}
    <g transform="translate(166 180)"><ellipse cx="0" cy="34" rx="56" ry="48" fill="#fffdf7"/><circle cx="0" cy="-30" r="44" fill="#fffdf7"/><circle cx="-36" cy="-64" r="16" fill="#22223b"/><circle cx="36" cy="-64" r="16" fill="#22223b"/>
    <ellipse cx="-16" cy="-32" rx="11" ry="15" fill="#22223b" transform="rotate(18 -16 -32)"/><ellipse cx="16" cy="-32" rx="11" ry="15" fill="#22223b" transform="rotate(-18 16 -32)"/><circle cx="-15" cy="-34" r="4" fill="#fff"/><circle cx="17" cy="-34" r="4" fill="#fff"/>
    <ellipse cx="0" cy="-14" rx="7" ry="5" fill="#22223b"/><path d="M-54 20c-14 10-14 34 0 40M54 20c14 10 14 34 0 40" stroke="#22223b" stroke-width="20" stroke-linecap="round" fill="none"/></g>`),

  gloomhaven: cover({ from: '#6c584c', to: '#1b1b1e', light: '#f4a261' }, `
    <path d="M150 44l86 30v70c0 56-40 92-86 112-46-20-86-56-86-112V74z" fill="#343a40" stroke="#adb5bd" stroke-width="6"/>
    <g transform="translate(150 150) rotate(38)"><rect x="-7" y="-112" width="14" height="150" fill="#dee2e6"/><path d="M-7-112l7-18 7 18z" fill="#dee2e6"/><rect x="-30" y="38" width="60" height="12" rx="4" fill="#f4a261"/><rect x="-6" y="50" width="12" height="40" rx="4" fill="#6b4226"/><circle cy="96" r="10" fill="#f4a261"/></g>
    <g transform="translate(150 150) rotate(-38)"><rect x="-6" y="-90" width="12" height="180" rx="4" fill="#6b4226"/><path d="M6-92c40 0 54 30 44 62-14-18-28-22-44-20zM-6-92c-40 0-54 30-44 62 14-18 28-22 44-20z" fill="#adb5bd"/></g>`),

  everdell: cover({ from: '#ffb703', to: '#bc6c25', light: '#fff3b0' }, `
    <rect x="132" y="150" width="36" height="116" rx="10" fill="#6b4226"/><path d="M150 188l-34-24M150 210l30-22" stroke="#6b4226" stroke-width="12" stroke-linecap="round"/>
    <circle cx="150" cy="100" r="66" fill="#e85d04"/><circle cx="92" cy="130" r="44" fill="#f48c06"/><circle cx="208" cy="130" r="44" fill="#dc2f02"/><circle cx="120" cy="70" r="36" fill="#faa307"/><circle cx="186" cy="72" r="34" fill="#f48c06"/>
    <path d="M140 266v-26a10 10 0 0 1 20 0v26z" fill="#22223b"/><rect x="170" y="204" width="16" height="16" rx="3" fill="#ffd60a"/>
    ${[[60, 60], [244, 64], [44, 190], [252, 206], [100, 226]].map(([x, y], i) => `<path d="M${x} ${y}q10-12 18 0-8 10-18 0z" fill="${['#dc2f02', '#faa307', '#e85d04'][i % 3]}" transform="rotate(${i * 50} ${x} ${y})"/>`).join('')}`),

  cascadia: cover({ from: '#8ecae6', to: '#219ebc', light: '#ffffff' }, `
    <path d="M0 220L70 90l40 60 50-100 60 110 30-40 50 100v60H0z" fill="#577590"/><path d="M160 50l-20 40 18-8 14 12 10-12 12 10z" fill="#fffdf7"/><path d="M70 90l-14 26 16-6 12 10 8-14z" fill="#fffdf7"/>
    ${[[36, 232, 40], [76, 244, 46], [236, 236, 44], [272, 250, 36]].map(([x, y, s]) => tree(x, y, s, '#2d6a4f')).join('')}
    <g transform="translate(150 226)" fill="#6b4226"><ellipse rx="40" ry="26"/><circle cx="40" cy="-14" r="18"/><circle cx="30" cy="-30" r="7"/><circle cx="50" cy="-30" r="7"/><rect x="-30" y="14" width="14" height="26" rx="6"/><rect x="14" y="14" width="14" height="26" rx="6"/><circle cx="46" cy="-16" r="2.5" fill="#fff"/><ellipse cx="56" cy="-8" rx="6" ry="4" fill="#3d2c2e"/></g>`),

  brass: cover({ from: '#6c757d', to: '#212529', light: '#ffba08' }, `
    <path d="M30 266V170l50 30v-30l50 30v-30l50 30V110h90v156z" fill="#495057"/>
    ${[[196, 60], [236, 80]].map(([x, h]) => `<rect x="${x}" y="${110 - h}" width="22" height="${h + 40}" fill="#9d0208"/><rect x="${x - 3}" y="${110 - h}" width="28" height="10" fill="#6a040f"/>`).join('')}
    <circle cx="208" cy="36" r="14" fill="#dee2e6" opacity="0.8"/><circle cx="190" cy="14" r="20" fill="#dee2e6" opacity="0.5"/><circle cx="252" cy="50" r="12" fill="#dee2e6" opacity="0.7"/>
    ${grid(46, 214, 5, 2, 44, (x, y) => `<rect x="${x}" y="${y}" width="22" height="18" fill="#ffba08" opacity="0.9"/>`)}
    <g transform="translate(86 104)"><circle r="34" fill="none" stroke="#ffba08" stroke-width="12" stroke-dasharray="12 9"/><circle r="20" fill="#ffba08"/><circle r="7" fill="#212529"/></g>`),

  'terra-mystica': cover({ from: '#7b2cbf', to: '#240046', light: '#e0aaff' }, `
    ${[[150, 150, '#588157'], [84, 150, '#3a86ff'], [216, 150, '#bc6c25'], [117, 93, '#e9c46a'], [183, 93, '#6c757d'], [117, 207, '#9d0208'], [183, 207, '#1b1b1e']].map(([x, y, c]) => hex(x, y, 38, c, 'stroke="#240046" stroke-width="4"')).join('')}
    <path d="M150 150m-14 10l14-26 14 26v14h-28z" fill="#fffdf7"/><path d="M106 86l11-18 11 18v12h-22z" fill="#fffdf7"/>${gem(216, 150, 14, '#e0aaff')}${sparkle(84, 150, 12, '#fff')}`),

  'twilight-imperium': cover({ from: '#03071e', to: '#370617', light: '#ffba08' }, `
    <circle cx="80" cy="96" r="44" fill="#4361ee"/><path d="M40 86c30 10 60 10 84-6" stroke="#4cc9f0" stroke-width="8" fill="none" opacity="0.7"/><ellipse cx="80" cy="96" rx="68" ry="14" fill="none" stroke="#ffd166" stroke-width="5" transform="rotate(-18 80 96)"/>
    <circle cx="236" cy="216" r="30" fill="#e85d04"/><circle cx="226" cy="206" r="8" fill="#9d0208"/>
    <g transform="translate(170 150) rotate(-28)"><path d="M-70 0l50-18h60l44 18-44 18h-60z" fill="#dee2e6"/><path d="M-20-18l-20-30h30l20 30zM-20 18l-20 30h30l20-30z" fill="#adb5bd"/><rect x="24" y="-7" width="26" height="14" rx="7" fill="#4cc9f0"/><path d="M-70 0l-36-8v16z" fill="#ffba08"/></g>
    ${[[40, 210], [150, 40], [262, 70], [120, 250], [270, 150], [200, 30]].map(([x, y], i) => sparkle(x, y, 5 + (i % 3) * 3, '#fff')).join('')}`),

  dune: cover({ from: '#ffba08', to: '#d00000', light: '#fff3b0', glowY: 110 }, `
    <circle cx="150" cy="104" r="56" fill="#fff3b0"/><circle cx="226" cy="64" r="16" fill="#ffe8a3" opacity="0.8"/>
    <path d="M0 190c60-50 120-40 170 0s90 20 130-10v90H0z" fill="#e85d04"/><path d="M0 226c50-30 110-30 150 0s100 10 150-10v60H0z" fill="#9d0208"/><path d="M0 252c70-20 150-20 300 0v24H0z" fill="#6a040f"/>
    <path d="M84 232c30-50 90-60 126-30-30-6-70 6-96 40z" fill="#3d1308"/><path d="M196 198l10-4-4 10z" fill="#fff3b0"/>`),

  'arkham-horror': cover({ from: '#184e77', to: '#0b090a', light: '#52b69a' }, `
    <circle cx="150" cy="96" r="50" fill="#d9ed92" opacity="0.9"/><circle cx="150" cy="96" r="20" fill="#0b090a"/><path d="M100 96c20-30 80-30 100 0-20 30-80 30-100 0z" fill="none" stroke="#0b090a" stroke-width="5"/>
    ${[[60, -14], [104, -6], [150, 0], [196, 6], [240, 14]].map(([x, r], i) => `<path d="M${x} 276c-10-40 14-56 4-90s14-48 8-70" stroke="#1a759f" stroke-width="${22 - Math.abs(i - 2) * 3}" stroke-linecap="round" fill="none" transform="rotate(${r} ${x} 276)"/>${[230, 200, 170].map(y => `<circle cx="${x + (y % 60 ? 4 : -2)}" cy="${y}" r="4" fill="#52b69a" transform="rotate(${r} ${x} 276)"/>`).join('')}`).join('')}`),

  'the-mind': cover({ from: '#3c096c', to: '#10002b', light: '#ff9e00' }, `
    ${[['12', -20, 78], ['57', 0, 150], ['99', 20, 222]].map(([t, r, x]) => card(x, 160, 78, 118, r, '#fffdf7', letter(t, 36, '#3c096c'))).join('')}
    <g transform="translate(150 52)"><ellipse rx="46" ry="24" fill="none" stroke="#ff9e00" stroke-width="5"/><circle r="13" fill="#ff9e00"/><circle r="5" fill="#10002b"/></g>${sparkle(48, 70, 9, '#ff9e00')}${sparkle(254, 74, 9, '#ff9e00')}`),

  saboteur: cover({ from: '#582f0e', to: '#1b1b1e', light: '#ffd60a' }, `
    <path d="M150 150m-100 0a100 110 0 0 1 200 0v116H50z" fill="#0b090a"/><path d="M50 266V150a100 110 0 0 1 200 0v116" fill="none" stroke="#7f5539" stroke-width="16"/>
    <path d="M104 266l20-60 26 30 22-50 26 80z" fill="#ffd60a"/>${sparkle(150, 196, 12, '#fff')}${sparkle(176, 226, 8, '#fff')}
    <g transform="translate(150 120) rotate(-32)"><rect x="-5" y="-10" width="10" height="120" rx="4" fill="#b08968"/><path d="M-70-6c40-34 100-34 140 0-40-14-100-14-140 0z" fill="#adb5bd"/></g>
    <g transform="translate(232 70)"><path d="M-14 0h28l-6 22h-16z" fill="#ffba08"/><path d="M-10 0c0-18 20-18 20 0" fill="none" stroke="#adb5bd" stroke-width="4"/><circle cy="10" r="5" fill="#fff3b0"/></g>`),

  bang: cover({ from: '#e9c46a', to: '#bc6c25', light: '#fffdf7' }, `
    <circle cx="150" cy="96" r="52" fill="#fff3b0" opacity="0.9"/><path d="M0 232c80-20 220-20 300 0v44H0z" fill="#7f4f24"/>
    ${[[62, 1], [246, 0.8]].map(([x, s]) => `<g transform="translate(${x} 232) scale(${s})" fill="#2d6a4f"><rect x="-10" y="-120" width="20" height="120" rx="10"/><path d="M-10-50h-22a10 10 0 0 1-10-10v-26" stroke="#2d6a4f" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M10-70h22a10 10 0 0 0 10-10v-20" stroke="#2d6a4f" stroke-width="16" fill="none" stroke-linecap="round"/></g>`).join('')}
    <g transform="translate(150 170)"><path d="M0-58l15 36 39 3-30 25 10 38-34-21-34 21 10-38-30-25 39-3z" fill="#ffd60a" stroke="#7f4f24" stroke-width="5" stroke-linejoin="round"/><circle r="12" fill="#7f4f24"/></g>`),

  ciudadelas: cover({ from: '#577590', to: '#22223b', light: '#f9c74f' }, `
    <circle cx="232" cy="64" r="26" fill="#f9c74f" opacity="0.9"/>
    ${tower(80, 262, 44, 120, '#adb5bd', '#9d0208')}${tower(150, 262, 56, 170, '#dee2e6', '#1d4ed8')}${tower(222, 262, 44, 100, '#adb5bd', '#2d6a4f')}
    <rect x="50" y="210" width="200" height="52" fill="#6c757d"/>${grid(50, 198, 8, 1, 26, (x, y) => `<rect x="${x}" y="${y}" width="14" height="14" fill="#6c757d"/>`)}
    <path d="M132 262v-30a18 18 0 0 1 36 0v30z" fill="#22223b"/><path d="M150 76l-10-16 10 6 0-12 0 12 10-6z" stroke="#f9c74f" stroke-width="3" fill="#f9c74f"/>`),

  bohnanza: cover({ from: '#90be6d', to: '#386641', light: '#fefae0' }, `
    ${[[92, 110, -30, '#d62828', 1], [200, 96, 24, '#fffdf7', 0.9], [150, 186, 6, '#6f1d1b', 1.15], [74, 220, 40, '#ffb703', 0.8], [234, 214, -22, '#22223b', 0.85]].map(([x, y, r, c, s]) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-40 0c0-34 30-40 44-30 10 8 20 8 30 0 16-4 16 60-34 60-30 0-40-10-40-30z" fill="${c}"/><path d="M-22-12c10-10 22-10 28-4" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.5"/><circle cx="-12" cy="6" r="3.5" fill="${c === '#22223b' ? '#fff' : '#22223b'}"/><circle cx="6" cy="6" r="3.5" fill="${c === '#22223b' ? '#fff' : '#22223b'}"/><path d="M-10 16q7 6 14 0" stroke="${c === '#22223b' ? '#fff' : '#22223b'}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`).join('')}`),

  'toma-6': cover({ from: '#7209b7', to: '#3a0ca3', light: '#f72585' }, `
    <g transform="translate(150 150)"><path d="M-56-30c-30-10-50-40-44-70 16 24 40 34 60 34zM56-30c30-10 50-40 44-70-16 24-40 34-60 34z" fill="#fffdf7"/>
    <path d="M-60-40c0-30 120-30 120 0l-10 70c-4 40-96 40-100 0z" fill="#d62828"/><ellipse cx="0" cy="44" rx="40" ry="28" fill="#ffb4a2"/><circle cx="-14" cy="44" r="7" fill="#6a040f"/><circle cx="14" cy="44" r="7" fill="#6a040f"/>
    <circle cx="-26" cy="-14" r="10" fill="#fffdf7"/><circle cx="26" cy="-14" r="10" fill="#fffdf7"/><circle cx="-24" cy="-12" r="4" fill="#22223b"/><circle cx="28" cy="-12" r="4" fill="#22223b"/>
    <circle cx="0" cy="70" r="12" fill="none" stroke="#ffd60a" stroke-width="5"/></g>
    ${card(52, 232, 44, 62, -14, '#fffdf7', letter('6', 26, '#7209b7'))}${card(250, 232, 44, 62, 12, '#fffdf7', letter('55', 22, '#d62828'))}`),

  dobble: cover({ from: '#9b5de5', to: '#5a189a', light: '#fee440' }, `
    <circle cx="150" cy="150" r="108" fill="#fffdf7"/><circle cx="150" cy="150" r="108" fill="none" stroke="#fee440" stroke-width="8"/>
    <path d="M150 76c-14-10-18-16-18-23 0-10 13-12 18-3 5-9 18-7 18 3 0 7-4 13-18 23z" fill="#f15bb5" transform="translate(-52 22) scale(1.4)"/>
    ${sparkle(210, 96, 26, '#fee440')}<circle cx="96" cy="176" r="24" fill="#00bbf9"/><circle cx="88" cy="168" r="6" fill="#fff"/>
    <path d="M196 150l24 42h-48z" fill="#00f5d4"/><g transform="translate(150 214)"><rect x="-6" y="-4" width="12" height="26" rx="3" fill="#6b4226"/><path d="M0-34l22 34h-44z" fill="#38b000"/></g>
    <path d="M132 128a18 18 0 1 0 22 22a14 14 0 1 1-22-22z" fill="#9b5de5"/>`),

  'jungle-speed': cover({ from: '#f77f00', to: '#d62828', light: '#fcbf49' }, `
    <g transform="translate(150 156)"><rect x="-24" y="-96" width="48" height="190" rx="14" fill="#7f4f24"/><rect x="-40" y="-110" width="80" height="22" rx="10" fill="#582f0e"/><rect x="-44" y="90" width="88" height="20" rx="10" fill="#582f0e"/>
    <path d="M-14-66h28M-14 40h28M-14 60h28" stroke="#fcbf49" stroke-width="6" stroke-linecap="round"/><circle cx="-9" cy="-36" r="6" fill="#fcbf49"/><circle cx="9" cy="-36" r="6" fill="#fcbf49"/><path d="M-12-8q12 14 24 0z" fill="#fcbf49"/></g>
    <path d="M34 150c20-10 50-10 76 4M266 150c-20-10-50-10-76 4" stroke="#fffdf7" stroke-width="16" stroke-linecap="round" fill="none"/>
    ${burst(150, 60, 30, '#fcbf49', 10)}`),

  'small-world': cover({ from: '#70e000', to: '#007f5f', light: '#ffff3f' }, `
    <circle cx="150" cy="150" r="100" fill="#4cc9f0"/><path d="M84 96c30-20 60 0 50 30s-50 30-62 10 0-32 12-40zM160 150c40-16 70 14 60 44s-60 34-74 10-4-46 14-54zM170 70c20-6 44 6 40 22s-30 16-40 6-8-24 0-28z" fill="#80b918"/>
    ${meeple(100, 150, 0.7, '#d62828')}${meeple(190, 196, 0.7, '#ffd60a')}${meeple(190, 98, 0.5, '#7209b7')}
    ${tree(118, 232, 30, '#2b9348')}<path d="M210 140l14-22 14 22z" fill="#6c757d"/>`),

  root: cover({ from: '#606c38', to: '#283618', light: '#fefae0' }, `
    ${[[36, 250, 90], [84, 262, 110], [226, 258, 100], [270, 246, 84]].map(([x, y, s]) => tree(x, y, s, '#3a5a40', '#582f0e')).join('')}
    <g transform="translate(150 190)"><path d="M-44 70c-10-60 0-90 44-90s54 30 44 90z" fill="#e76f51"/><path d="M-36-10l-14-50 36 28zM36-10l14-50-36 28z" fill="#e76f51"/><path d="M-30-22l-8-24 18 14zM30-22l8-24-18 14z" fill="#ffb4a2"/>
    <circle cx="-16" cy="8" r="8" fill="#fefae0"/><circle cx="16" cy="8" r="8" fill="#fefae0"/><path d="M-16 2v12M16 2v12" stroke="#283618" stroke-width="4" stroke-linecap="round"/><path d="M-5 26h10l-5 6z" fill="#283618"/>
    <path d="M-6 34c-20 4-34 0-44-6M6 34c20 4 34 0 44-6" stroke="#fefae0" stroke-width="2" fill="none"/></g>
    <g transform="translate(224 96)"><rect x="-3" y="0" width="6" height="110" fill="#fefae0"/><path d="M3 4h50l-14 18 14 18H3z" fill="#bc6c25"/></g>`),
};
