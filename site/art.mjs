import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const logoDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'logos');
function loadLogo(file) {
  const full = path.join(logoDir, file);
  if (!fs.existsSync(full)) return null;
  const src = fs.readFileSync(full, 'utf8');
  return {
    viewBox: src.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24',
    inner: src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<title>[\s\S]*?<\/title>/, ''),
  };
}
const claudeLogo = loadLogo('claude.svg');
const codexLogo = loadLogo('openai.svg');

const placed = (logo, x, y, size, color) =>
  `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${logo.viewBox}" fill="${color}">${logo.inner}</svg>`;
const claude = (x, y, size) => (claudeLogo ? placed(claudeLogo, x, y, size, '#D97757') : '');
const codex = (x, y, size) =>
  codexLogo
    ? placed(codexLogo, x, y, size, 'var(--fg)')
    : `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.24}" fill="var(--fg)"/><path d="M${x + size * 0.24} ${y + size * 0.34}l${size * 0.2} ${size * 0.16}-${size * 0.2} ${size * 0.16}M${x + size * 0.52} ${y + size * 0.68}h${size * 0.24}" fill="none" stroke="var(--surface)" stroke-width="${size * 0.09}" stroke-linecap="round" stroke-linejoin="round"/>`;

const FG = 'var(--fg)';
const ACCENT = 'var(--accent)';
const LINE = 'var(--art-line)';

let blinkSeed = 0;

function bot(cx, baseline, s, { square = false, on = false } = {}) {
  const c = on ? ACCENT : FG;
  const fill = on ? ACCENT : 'var(--surface)';
  const eye = on ? '#fff' : FG;
  return `<g transform="translate(${cx - 20 * s} ${baseline - 45 * s}) scale(${s})">
    <path d="M20 6V2" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="2" r="2.2" fill="${c}"/>
    <rect x="4" y="6" width="32" height="22" rx="${square ? 3 : 10}" fill="${fill}" stroke="${c}" stroke-width="2"/>
    <g class="art-blink" style="animation-delay:${((blinkSeed++ * 1.7) % 5).toFixed(1)}s"><circle cx="14" cy="17" r="2.4" fill="${eye}"/><circle cx="26" cy="17" r="2.4" fill="${eye}"/></g>
    <rect x="11" y="31" width="18" height="13" rx="${square ? 2 : 6}" fill="${fill}" stroke="${c}" stroke-width="2"/>
  </g>`;
}

function head(x, y, angle, color = ACCENT) {
  const p = (d, a) => `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`;
  return `<polygon points="${x},${y} ${p(8, angle + Math.PI - 0.45)} ${p(8, angle + Math.PI + 0.45)}" fill="${color}"/>`;
}

const curve = (d, endX, endY, angle) =>
  `<path class="art-flow" d="${d}" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>${head(endX, endY, angle)}`;

const check = (cx, cy) =>
  `<g class="art-pop"><circle cx="${cx}" cy="${cy}" r="8" fill="var(--ok)"/><path d="M${cx - 3.5} ${cy}l2.5 2.5 4.5-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;

function effort(cx, y, level, on) {
  return [0, 1, 2]
    .map((i) => {
      const h = 4 + i * 3;
      return `<rect x="${cx - 9 + i * 7}" y="${y + 10 - h}" width="4" height="${h}" rx="1" fill="${i < level ? (on ? ACCENT : FG) : LINE}"/>`;
    })
    .join('');
}

function bubble(x, y, w, h, { on = false, dashed = false } = {}) {
  const stroke = on ? ACCENT : FG;
  const fill = on && !dashed ? ACCENT : 'var(--surface)';
  const ink = on && !dashed ? '#fff' : on ? ACCENT : LINE;
  return `<g${dashed ? ' class="art-pulse"' : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2"${dashed ? ' stroke-dasharray="4 4"' : ''}/>
    <path d="M${x + 10} ${y + h / 2 - 4}h${w - 20}M${x + 10} ${y + h / 2 + 4}h${(w - 20) * 0.6}" stroke="${ink}" stroke-width="2" stroke-linecap="round"/></g>`;
}

function hat(cx, baseline, s) {
  const top = baseline - 45 * s + 6 * s;
  return `<path d="M${cx - 12 * s} ${top + 1}v${-5 * s}q${12 * s} ${-7 * s} ${24 * s} 0v${5 * s}z" fill="${FG}"/><path d="M${cx - 17 * s} ${top + 1}h${34 * s}" stroke="${FG}" stroke-width="${3 * s}" stroke-linecap="round"/><circle cx="${cx}" cy="${top - 4 * s}" r="${2 * s}" fill="${ACCENT}"/>`;
}

const hull = (x, y, w, h) =>
  `<path d="M${x} ${y}h${w}l${-h * 0.8} ${h}h${-(w - h * 1.6)}z" fill="var(--surface)" stroke="${FG}" stroke-width="2" stroke-linejoin="round"/>`;

const waves = (y) =>
  `<path d="M4 ${y}${'q10 -6 20 0t20 0'.repeat(7).replace(/^/, '')}" fill="none" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>`;

function wheel(cx, cy, r) {
  const spokes = [0, 1, 2, 3, 4, 5, 6, 7]
    .map((i) => {
      const a = (i * Math.PI) / 4;
      return `M${(cx + 5 * Math.cos(a)).toFixed(1)} ${(cy + 5 * Math.sin(a)).toFixed(1)}L${(cx + (r + 7) * Math.cos(a)).toFixed(1)} ${(cy + (r + 7) * Math.sin(a)).toFixed(1)}`;
    })
    .join('');
  return `<g class="art-rock"><path d="${spokes}" stroke="${ACCENT}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ACCENT}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="5" fill="${ACCENT}"/></g>`;
}

const sheet = (x, y, w, h, rows) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="var(--surface)" stroke="${FG}" stroke-width="2"/>` +
  Array.from({ length: rows }, (_, i) => `<path d="M${x + 6} ${y + 8 + i * 7}h${(w - 12) * (i % 2 ? 0.6 : 1)}" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>`).join('');

function ship(x, w, { mast = x + w * 0.55, furled = false } = {}) {
  const l = mast - 30;
  const r = mast + 30;
  const sail = furled
    ? `<rect x="${l}" y="10" width="60" height="8" rx="4" fill="var(--surface)" stroke="${FG}" stroke-width="2"/><path d="M${l + 14} 9v10M${mast} 9v10M${r - 14} 9v10" stroke="${ACCENT}" stroke-width="2.5" stroke-linecap="round"/>`
    : `<path d="M${l} 14H${r}Q${r + 10} 44 ${r} 74H${l}Q${l + 10} 44 ${l} 14z" fill="var(--surface)" stroke="${FG}" stroke-width="2" stroke-linejoin="round"/><path d="M${mast - 10} 14Q${mast} 44 ${mast - 10} 74M${mast + 10} 14Q${mast + 20} 44 ${mast + 10} 74" fill="none" stroke="${LINE}" stroke-width="2"/>`;
  return `<path d="M${mast} 84V2" stroke="${FG}" stroke-width="2.5" stroke-linecap="round"/><path d="M${mast + 1} 3l14 4 -14 4z" fill="${ACCENT}"/>
  <path d="M${l - 2} 12H${r + 2}" stroke="${FG}" stroke-width="2.5" stroke-linecap="round"/>${sail}${hull(x, 84, w, 20)}`;
}

const helm = (cx, cy) =>
  `<path d="M${cx} ${cy}V84" stroke="${FG}" stroke-width="3" stroke-linecap="round"/>${wheel(cx, cy, 11)}`;

const logbook = (cx, y) =>
  `<path d="M${cx} ${y + 22}V84" stroke="${FG}" stroke-width="3" stroke-linecap="round"/>
  <path d="M${cx - 26} ${y}q13 -5 26 0v24q-13 -5 -26 0zM${cx} ${y}q13 -5 26 0v24q-13 -5 -26 0z" fill="var(--surface)" stroke="${FG}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M${cx - 21} ${y + 8}q8 -3 16 0M${cx - 21} ${y + 15}q8 -3 16 0M${cx + 5} ${y + 8}q8 -3 16 0" fill="none" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>
  <g class="art-pulse"><path d="M${cx + 5} ${y + 15}q5 -2 10 -1" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/></g>
  <path d="M${cx + 18} ${y - 5}v14l3 -3 3 3v-12" fill="${ACCENT}"/>`;

const scenes = {
  'pick-claude-crew': {
    alt: 'A lead bot sizes up three Claude subagents of different capability and picks the middle one at medium effort.',
    body: `
      ${bot(40, 92, 1.1)}
      ${claude(104, 60, 20)}
      ${bot(150, 84, 0.7)}${effort(150, 92, 1)}
      ${bot(197, 84, 0.95, { on: true })}${effort(197, 92, 2, true)}
      ${bot(254, 84, 1.2)}${effort(254, 92, 3)}
      ${curve('M54 36C92 2 168 2 190 34', 191, 36, 0.95)}
      ${check(218, 46)}`,
  },
  'pick-codex-crew': {
    alt: 'A lead bot picks two small Codex subagents to run in parallel and leaves the largest one idle.',
    body: `
      ${bot(40, 92, 1.1, { square: true })}
      ${codex(104, 60, 20)}
      ${bot(150, 84, 0.75, { square: true, on: true })}${effort(150, 92, 2, true)}
      ${bot(197, 84, 0.75, { square: true, on: true })}${effort(197, 92, 2, true)}
      ${bot(247, 84, 1.2, { square: true })}${effort(247, 92, 3)}
      ${curve('M54 36C80 8 126 10 146 42', 147, 44, 1.0)}
      ${curve('M54 36C96 -10 176 -4 193 42', 194, 44, 1.15)}`,
  },
  'pick-crew': {
    alt: 'A lead bot routes subtasks down two lanes: one to Claude subagents, one to Codex subagents.',
    body: `
      ${bot(36, 86, 1.1)}
      <rect x="122" y="8" width="150" height="46" rx="10" fill="var(--surface)" stroke="${LINE}" stroke-width="2"/>
      <rect x="122" y="66" width="150" height="46" rx="10" fill="var(--surface)" stroke="${LINE}" stroke-width="2"/>
      ${claude(134, 20, 22)}${codex(134, 78, 22)}
      ${bot(206, 46, 0.62, { on: true })}${bot(244, 46, 0.62)}
      ${bot(206, 104, 0.62, { square: true })}${bot(244, 104, 0.62, { square: true, on: true })}
      ${curve('M64 54C84 54 92 31 112 31', 116, 31, 0)}
      ${curve('M64 66C84 66 92 89 112 89', 116, 89, 0)}`,
  },
  'babysit-pr': {
    alt: 'A bot works down a list of review threads, replying to each so the last word is its own.',
    body: `
      ${bubble(12, 10, 96, 26)}${bubble(122, 10, 72, 26, { on: true })}${check(210, 23)}
      ${bubble(12, 47, 96, 26)}${bubble(122, 47, 72, 26, { on: true })}${check(210, 60)}
      ${bubble(12, 84, 96, 26)}${bubble(122, 84, 72, 26, { on: true, dashed: true })}
      ${bot(250, 112, 1.05)}`,
  },
  'lgtm-ish': {
    alt: 'Three small bots inspect a diff in parallel and one short comment comes out.',
    body: `
      ${bot(30, 40, 0.6)}${bot(62, 74, 0.6)}${bot(30, 108, 0.6)}${claude(6, 50, 18)}
      <path class="art-flow" d="M46 28H96M78 60H96M46 96H96" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>
      <rect x="100" y="10" width="88" height="100" rx="8" fill="var(--surface)" stroke="${FG}" stroke-width="2"/>
      ${[0, 1, 2, 3, 4, 5, 6]
        .map((i) => {
          const y = 24 + i * 12;
          const color = i === 2 ? 'var(--ok)' : i === 4 ? 'var(--warn)' : LINE;
          return `<path d="M112 ${y}h${[52, 40, 60, 34, 56, 44, 28][i]}" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
        })
        .join('')}
      <g class="art-scan"><circle cx="160" cy="72" r="11" fill="none" stroke="${ACCENT}" stroke-width="2.5"/>
      <path d="M168 80l8 8" stroke="${ACCENT}" stroke-width="2.5" stroke-linecap="round"/></g>
      ${bubble(204, 45, 66, 30, { on: true })}`,
  },
  captain: {
    alt: 'The captain bot stands at the helm of the ship, steering, with the logbook open on its stand.',
    body: `
      ${waves(108)}
      ${claude(10, 8, 18)}
      ${ship(14, 252, { mast: 160 })}
      ${bot(64, 84, 1)}${hat(64, 84, 1)}
      ${helm(106, 58)}
      ${logbook(230, 46)}`,
  },
  crew: {
    alt: 'Crew bots on the captain’s ship, with the captain at the helm handing a brief to one of them.',
    body: `
      ${waves(108)}
      ${claude(10, 8, 18)}
      ${ship(14, 252, { mast: 132 })}
      ${bot(48, 84, 0.9)}${hat(48, 84, 0.9)}
      ${helm(86, 60)}
      ${bot(184, 84, 0.7)}${bot(214, 84, 0.7, { on: true })}${bot(244, 84, 0.7)}
      ${curve('M68 32C120 20 176 18 208 36', 210, 38, 0.6)}
      <g class="art-bob">${sheet(124, 16, 18, 20, 2)}</g>`,
  },
  autopilot: {
    alt: 'A crew bot asks the captain a question and the captain answers it straight away, with the ship on auto.',
    body: `
      ${waves(108)}
      ${claude(256, 10, 16)}
      ${ship(14, 252, { mast: 156 })}
      <rect x="120" y="87" width="40" height="14" rx="7" fill="${ACCENT}"/>
      <text x="140" y="97.2" text-anchor="middle" font-size="8.5" font-weight="700" letter-spacing="1" fill="#fff">AUTO</text>
      ${bot(60, 84, 1)}${hat(60, 84, 1)}
      ${helm(106, 60)}
      ${bot(214, 84, 0.8, { on: true })}
      ${bubble(184, 8, 62, 24, { on: true, dashed: true })}
      ${bubble(30, 4, 60, 24, { on: true })}
      ${curve('M180 18C150 4 124 4 99 13', 95, 14.5, 2.8)}
      ${check(94, 32)}`,
  },
  'stand-down': {
    alt: 'The crew walk down the gangplank onto the dock, each marked done, while the captain stays aboard at the helm.',
    body: `
      ${waves(108)}
      ${claude(10, 8, 18)}
      <path d="M196 96h80" stroke="${FG}" stroke-width="3" stroke-linecap="round"/>
      <path d="M206 96v16M266 96v16" stroke="${FG}" stroke-width="2" stroke-linecap="round"/>
      ${ship(8, 180, { mast: 122, furled: true })}
      ${bot(44, 84, 1)}${hat(44, 84, 1)}
      ${helm(90, 60)}
      <path d="M164 84L204 96" stroke="${FG}" stroke-width="3" stroke-linecap="round"/>
      <g class="art-bob">${bot(184, 90, 0.5)}</g>
      ${bot(230, 96, 0.55)}${check(230, 60)}
      ${bot(260, 96, 0.55)}${check(260, 60)}`,
  },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function art(name) {
  const scene = scenes[name];
  if (!scene) return '';
  return `<figure class="art"><svg viewBox="0 0 280 120" role="img" aria-label="${esc(scene.alt)}">${scene.body}</svg></figure>`;
}

const sv = (name, inner, visible = true) => `<g class="sv sv-${name}"${visible ? '' : ' opacity="0"'}>${inner}</g>`;

const groupScenes = {
  'captain-and-crew': {
    alt: 'One voyage: the captain takes the helm and writes the logbook; two crew bots walk up the gangplank, the ship sails out and each gets a brief; a crew bot asks a question and the captain answers it straight away on auto; the work is done, the ship returns to the dock, and the crew walk back down to the dock while the captain stays aboard.',
    body: () => `
      ${sv('sea', `<path d="M4 108${'q10 -6 20 0t20 0'.repeat(13)}" fill="none" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>`)}
      ${claude(258, 6, 16)}
      ${sv('dock', `<path d="M224 96H278" stroke="${FG}" stroke-width="3" stroke-linecap="round"/><path d="M234 96v16M270 96v16" stroke="${FG}" stroke-width="2" stroke-linecap="round"/><path d="M200 84L232 96" stroke="${FG}" stroke-width="3" stroke-linecap="round"/>`)}
      <path d="M154 84V2" stroke="${FG}" stroke-width="2.5" stroke-linecap="round"/><path d="M155 3l14 4 -14 4z" fill="${ACCENT}"/>
      <path d="M122 12H186" stroke="${FG}" stroke-width="2.5" stroke-linecap="round"/>
      ${sv('sail', `<path d="M124 14H184Q194 44 184 74H124Q134 44 124 14z" fill="var(--surface)" stroke="${FG}" stroke-width="2" stroke-linejoin="round"/><path d="M144 14Q154 44 144 74M164 14Q174 44 164 74" fill="none" stroke="${LINE}" stroke-width="2"/>`)}
      ${sv('furled', `<rect x="124" y="10" width="60" height="8" rx="4" fill="var(--surface)" stroke="${FG}" stroke-width="2"/><path d="M138 9v10M154 9v10M170 9v10" stroke="${ACCENT}" stroke-width="2.5" stroke-linecap="round"/>`, false)}
      ${hull(4, 84, 204, 20)}
      ${sv('auto', `<rect x="84" y="87" width="40" height="14" rx="7" fill="${ACCENT}"/><text x="104" y="97.2" text-anchor="middle" font-size="8.5" font-weight="700" letter-spacing="1" fill="#fff">AUTO</text>`)}
      <path d="M30 60V84" stroke="${FG}" stroke-width="3" stroke-linecap="round"/>${wheel(30, 60, 11)}
      ${bot(66, 84, 1)}${hat(66, 84, 1)}
      <path d="M106 66V84" stroke="${FG}" stroke-width="3" stroke-linecap="round"/>
      <path d="M90 52q8 -4 16 0v16q-8 -4 -16 0zM106 52q8 -4 16 0v16q-8 -4 -16 0z" fill="var(--surface)" stroke="${FG}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M94 58q4 -2 8 0M110 58q4 -2 8 0" fill="none" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>
      <g class="art-pulse"><path d="M94 63q4 -2 8 0M110 63q3 -1 6 -1" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-linecap="round"/></g>
      ${sv('crew1', bot(162, 84, 0.6))}
      ${sv('crew2', bot(188, 84, 0.6))}
      ${sv('done1', check(162, 46), false)}${sv('done2', check(188, 46), false)}
      ${sv('sheet1', sheet(74, 40, 14, 16, 2), false)}${sv('sheet2', sheet(74, 40, 14, 16, 2), false)}
      ${sv('ask', bubble(150, 18, 56, 22, { on: true, dashed: true }))}
      ${sv('arrow', curve('M147 26C130 14 116 12 102 13', 98, 13.5, 3.05))}
      ${sv('answer', `${bubble(36, 2, 60, 22, { on: true })}<circle cx="100" cy="30" r="8" fill="var(--ok)"/><path d="M96.5 30l2.5 2.5 4.5-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)}
      <g font-size="9" fill="${FG}" text-anchor="middle">
        ${sv('cap1', '<text x="140" y="128"><tspan font-weight="700">/captain</tspan> takes the helm, keeps the logbook</text>', false)}
        ${sv('cap2', '<text x="140" y="128"><tspan font-weight="700">/crew</tspan> crew come aboard, each gets a brief</text>', false)}
        ${sv('cap3', '<text x="140" y="128"><tspan font-weight="700">/autopilot on</tspan> crew ask, the captain answers</text>')}
        ${sv('cap4', '<text x="140" y="128"><tspan font-weight="700">/stand-down</tspan> work done, the crew go ashore</text>', false)}
      </g>`,
  },
};

export function groupArt(id) {
  const scene = groupScenes[id];
  if (!scene) return '';
  return `<figure class="art art-voyage"><svg viewBox="0 0 280 134" role="img" aria-label="${esc(scene.alt)}">${scene.body()}</svg></figure>`;
}
