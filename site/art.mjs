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
    alt: 'A captain bot at the helm holds the course, with the logbook open beside the wheel.',
    body: `
      ${waves(108)}
      ${claude(10, 8, 18)}
      ${bot(58, 96, 1.2)}${hat(58, 96, 1.2)}
      ${wheel(128, 62, 22)}
      <path d="M182 30q20 -8 40 0v60q-20 -8 -40 0z" fill="var(--surface)" stroke="${FG}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M222 30q20 -8 40 0v60q-20 -8 -40 0z" fill="var(--surface)" stroke="${FG}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M190 42q12 -4 24 0M190 54q12 -4 24 0M190 66q8 -3 16 -1" fill="none" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>
      <path d="M230 42q12 -4 24 0M230 54q12 -4 24 0" fill="none" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>
      <g class="art-pulse"><path d="M230 68q8 -3 16 -1" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/></g>
      <path d="M248 22v22l5 -4 5 4v-20" fill="${ACCENT}"/>`,
  },
  crew: {
    alt: 'A small boat with one crew bot sails out from the captain’s ship carrying a brief.',
    body: `
      ${bot(52, 80, 0.9)}${hat(52, 80, 0.9)}
      ${hull(8, 76, 96, 26)}
      ${curve('M108 62C136 40 160 40 186 58', 189, 61, 0.75)}
      <g class="art-pop">${sheet(134, 12, 28, 30, 3)}</g>
      <g class="art-bob">
        <path d="M222 30V84" stroke="${FG}" stroke-width="2" stroke-linecap="round"/>
        <path d="M226 32L256 78H226z" fill="${ACCENT}"/>
        ${bot(206, 86, 0.5)}
        ${hull(186, 84, 78, 16)}
      </g>
      ${claude(250, 8, 18)}
      ${waves(108)}`,
  },
  'stand-down': {
    alt: 'The captain bot watches two crew boats moored at the dock, sails furled, each marked done.',
    body: `
      ${waves(108)}
      ${claude(10, 8, 18)}
      ${bot(50, 96, 1.1)}${hat(50, 96, 1.1)}
      <path d="M100 84h172" stroke="${FG}" stroke-width="3" stroke-linecap="round"/>
      <path d="M112 84v22M186 84v22M260 84v22" stroke="${FG}" stroke-width="2" stroke-linecap="round"/>
      ${[118, 192]
        .map(
          (x) => `<path d="M${x + 30} 36V78" stroke="${FG}" stroke-width="2" stroke-linecap="round"/>
      <path d="M${x + 30} 44h-14M${x + 30} 52h-10" stroke="${ACCENT}" stroke-width="3" stroke-linecap="round"/>
      ${hull(x, 78, 62, 16)}
      ${check(x + 48, 28)}`,
        )
        .join('')}`,
  },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function art(name) {
  const scene = scenes[name];
  if (!scene) return '';
  return `<figure class="art"><svg viewBox="0 0 280 120" role="img" aria-label="${esc(scene.alt)}">${scene.body}</svg></figure>`;
}
