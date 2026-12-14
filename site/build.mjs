import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { art, groupArt } from './art.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const out = path.join(here, 'dist');

const REPO = 'kanushka/skills';
const GH = `https://github.com/${REPO}`;
const SITE = 'https://skills.kanushka.com';
const SKILLS_SH = `https://www.skills.sh/${REPO}`;

const assetUrl = (file) =>
  `/${file}?v=${crypto.createHash('sha256').update(fs.readFileSync(path.join(here, 'src', file))).digest('hex').slice(0, 10)}`;
const STYLE_URL = assetUrl('style.css');
const SCRIPT_URL = assetUrl('site.js');

const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripTicks = (s) => s.replace(/[`*]/g, '').trim();
const plain = (md) => md.replace(/[`*_]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();

function rewriteLinks(html, fromDir) {
  return html.replace(/href="([^"]+)"/g, (m, href) => {
    if (/^(https?:|mailto:|#|\/)/.test(href)) return m;
    const [file, hash] = href.split('#');
    const resolved = path.posix.normalize(path.posix.join(fromDir, file));
    return `href="${GH}/blob/main/${resolved}${hash ? '#' + hash : ''}"`;
  });
}

function render(tokens, links, { fromDir, shift = 0 }) {
  const copy = structuredClone(tokens);
  copy.links = links;
  marked.walkTokens(copy, (t) => {
    if (t.type === 'heading') t.depth = Math.min(6, t.depth + shift);
  });
  const html = marked
    .parser(copy)
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');
  return rewriteLinks(html, fromDir);
}

const inline = (md, fromDir) => rewriteLinks(marked.parseInline(md), fromDir);

function parseDoc(relPath) {
  const tokens = marked.lexer(read(relPath));
  const fromDir = path.posix.dirname(relPath);
  const sections = [];
  const intro = [];
  let title = '';
  let current = null;
  for (const t of tokens) {
    if (t.type === 'heading' && t.depth === 1) {
      title = t.text;
    } else if (t.type === 'heading' && t.depth === 2) {
      current = { heading: t, title: t.text, tokens: [] };
      sections.push(current);
    } else if (current) {
      current.tokens.push(t);
    } else {
      intro.push(t);
    }
  }
  const skillRows = new Map();
  const codeBlocks = [];
  marked.walkTokens(tokens, (t) => {
    if (t.type === 'code') codeBlocks.push(t.text);
    if (t.type === 'table' && stripTicks(t.header[0].text).toLowerCase() === 'skill') {
      for (const row of t.rows) {
        const meta = {};
        row.forEach((cell, i) => {
          if (i > 0) meta[stripTicks(t.header[i].text)] = cell.text;
        });
        skillRows.set(stripTicks(row[0].text), meta);
      }
    }
  });
  return { relPath, fromDir, tokens, links: tokens.links, title, intro, sections, skillRows, codeBlocks };
}

function frontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  const data = {};
  if (m) {
    for (const line of m[1].split('\n')) {
      const kv = line.match(/^([\w-]+):\s*(.*)$/);
      if (kv) data[kv[1]] = kv[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
  return { data, body: m ? src.slice(m[0].length) : src };
}

const docs = fs
  .readdirSync(path.join(root, 'docs'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => parseDoc(`docs/${f}`));

const manifest = JSON.parse(read('skills.sh.json'));

function installCommand(name) {
  const re = new RegExp(`--skill\\s+${name}(?![\\w-])`);
  for (const doc of docs) {
    const hit = doc.codeBlocks.find((c) => re.test(c));
    if (hit) return hit.trim();
  }
  return `npx skills add ${REPO} --skill ${name}`;
}

const mentions = (raw, name) => raw.includes('`' + name + '`');
const isTable = (t) => t.type === 'table';

function overviewFor(name, doc) {
  if (!doc) return '';
  const opts = { fromDir: doc.fromDir };
  const own = doc.sections.find((s) => stripTicks(s.title) === name && s.title.includes('`'));
  if (own) return render(own.tokens, doc.links, opts);

  const parts = doc.intro.filter((t) => !isTable(t));
  for (const s of doc.sections) {
    if (/^(install|testing)$/i.test(s.title)) continue;
    if (mentions(s.title, name)) {
      parts.push(s.heading, ...s.tokens);
    } else {
      parts.push(
        ...s.tokens.filter((t) => ['paragraph', 'blockquote'].includes(t.type) && mentions(t.raw, name)),
      );
    }
  }
  return render(parts, doc.links, { ...opts, shift: 1 });
}

function loadSkill(name, group) {
  const dir = `skills/${name}`;
  const { data, body } = frontmatter(read(dir, 'SKILL.md'));
  const doc = docs.find((d) => d.skillRows.has(name));
  const meta = { ...(doc?.skillRows.get(name) ?? {}) };
  const purposeMd = meta.Purpose ?? data.description ?? '';
  delete meta.Purpose;
  for (const k of Object.keys(meta)) if (/^[—–-]?$/.test(meta[k].trim())) delete meta[k];
  const experimental = /experimental/i.test(meta.Status ?? '') || /experimental/i.test(group.title);
  if (!meta.Status && experimental) meta.Status = 'Experimental';
  const install = installCommand(name);
  const bodyTokens = marked.lexer(body);
  return {
    name,
    dir,
    group,
    doc,
    meta,
    experimental,
    description: data.description ?? '',
    purposeHtml: inline(purposeMd, doc?.fromDir ?? '.'),
    purposeText: plain(purposeMd),
    install,
    installOneLine: install.replace(/\s*\\\n\s*/g, ' '),
    overviewHtml: overviewFor(name, doc),
    skillMdHtml: render(bodyTokens, bodyTokens.links, { fromDir: dir, shift: 1 }),
    files: fs.readdirSync(path.join(root, dir)).filter((f) => !f.startsWith('.')).sort(),
  };
}

const groups = manifest.groupings.map((g) => {
  const group = { title: g.title, description: g.description, id: g.title.toLowerCase().replace(/\W+/g, '-') };
  group.skills = g.skills.map((n) => loadSkill(n, group));
  const doc = docs.find((d) => d.title === g.title);
  const installs = new Set(group.skills.map((s) => s.install));
  if (doc && group.skills.length > 1 && installs.size === 1) {
    group.doc = doc;
    group.install = [...installs][0];
    group.url = `/${group.id}/`;
  }
  return group;
});
const skills = groups.flatMap((g) => g.skills);

const readmeTokens = marked.lexer(read('README.md'));
const readme = { title: '', intro: [], install: [] };
{
  let section = null;
  for (const t of readmeTokens) {
    if (t.type === 'heading' && t.depth === 1) readme.title = t.text;
    else if (t.type === 'heading' && t.depth === 2) section = t.text;
    else if (section === null && t.type === 'paragraph' && !t.raw.startsWith('[![')) readme.intro.push(t);
    else if (section === 'Install') readme.install.push(t);
  }
}
const readmeHtml = (tokens) => render(tokens, readmeTokens.links, { fromDir: '.', shift: 1 });

const cmd = (text, { oneLine = false } = {}) => `
<div class="cmd${oneLine ? ' cmd-line' : ''}">
  <span class="cmd-prompt" aria-hidden="true">$</span>
  <pre><code>${esc(text).replace(/\S+/g, (tok) => `<span class="tok">${tok}</span>`)}</code></pre>
  <button class="cmd-copy" type="button" data-copy="${esc(text.replace(/\s*\\\n\s*/g, ' '))}">Copy</button>
</div>`;

const plugins = JSON.parse(read('.claude-plugin', 'marketplace.json')).plugins.map((p) => ({
  name: p.name,
  skills: p.skills.map((x) => path.posix.basename(x)),
}));
const pluginFor = (names) =>
  plugins.find((p) => names.every((n) => p.skills.includes(n)) && p.skills.length === names.length) ??
  (names.length === 1 ? plugins.find((p) => p.skills.includes(names[0])) : undefined);

function pluginInstall(names) {
  const p = pluginFor(names);
  if (!p) return '';
  const others = p.skills.filter((n) => !names.includes(n));
  const note = others.length ? `, which also installs ${others.map((n) => `<code>${n}</code>`).join(', ')}` : '';
  return `<p class="cmd-alt">Or in Claude Code, as the <code>${p.name}</code> plugin${note}:</p>
${cmd(`claude plugin install ${p.name} --marketplace ${REPO}`)}`;
}

const badge = (s) => (s.experimental ? ' <span class="badge">Experimental</span>' : '');

const AUTHOR = { '@type': 'Person', name: 'Kanushka Gayan', url: 'https://kanushka.com/' };

function page({ title, description, urlPath, body, ld }) {
  const canonical = SITE + urlPath;
  const graph = [{ '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Everyday Agent Skills', author: AUTHOR }, ...(ld ?? [])];
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Everyday Agent Skills">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="author" content="Kanushka Gayan">
<meta name="color-scheme" content="light">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script type="application/ld+json">${jsonLd}</script>
<link rel="preload" href="/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${STYLE_URL}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wordmark"><a href="https://kanushka.com/">kanushka</a><span class="slash" aria-hidden="true">/</span><a href="/">skills</a></div>
  <nav aria-label="Elsewhere">
    <a href="${GH}">GitHub</a>
    <a href="${SKILLS_SH}">skills.sh</a>
  </nav>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-inner">
    <p>Generated from the README, docs and SKILL.md files in <a href="${GH}">${REPO}</a>.</p>
    <p>Made by <a href="https://kanushka.com/">Kanushka Gayan</a> · <a href="${GH}/blob/main/LICENSE">MIT licence</a> (<code>lgtm-ish</code>: <a href="${GH}/blob/main/skills/lgtm-ish/LICENSE">Apache-2.0</a>)</p>
    <p class="foot-note">Claude, Codex and OpenAI names and marks belong to their owners and are used only to show which agent a skill runs in.</p>
  </div>
</footer>
<script src="${SCRIPT_URL}" defer></script>
</body>
</html>
`;
}

const groupIntro = (g) => g.doc.intro.filter((t) => t.type === 'paragraph');

function bundleCard(g) {
  return `<div class="row row-bundle">
    ${groupArt(g.id)}
    <div class="bundle-text">
    <span class="row-runs">${g.skills[0].meta['Runs in'] ? inline(g.skills[0].meta['Runs in'], '.') : ''}</span>
    <div class="row-purpose">${render(groupIntro(g).slice(0, 1), g.doc.links, { fromDir: g.doc.fromDir })}</div>
    <ul class="bundle-skills">
      ${g.skills.map((s) => `<li><a href="${g.url}#${s.name}">${s.name}</a> ${s.purposeHtml}</li>`).join('\n      ')}
    </ul>
    <a class="bundle-link" href="${g.url}">See how the ${g.skills.length} work together →</a>
    </div>
    ${cmd(g.install.replace(/\s*\\\n\s*/g, ' '), { oneLine: true })}
  </div>`;
}

function groupPage(g) {
  const doc = g.doc;
  const req = doc.sections.find((s) => /^requirements$/i.test(s.title));
  const steps = g.skills
    .map(
      (s, i) => `<section class="voyage-step" id="${s.name}" aria-labelledby="${s.name}-h">
    <div class="voyage-head">
      <span class="voyage-num">${String(i + 1).padStart(2, '0')}</span>
      <h2 id="${s.name}-h">${s.name}</h2>
      <a class="voyage-more" href="/${s.name}/">SKILL.md →</a>
    </div>
    <div class="voyage-body">
      ${art(s.name)}
      <div class="prose">
        <p class="voyage-purpose">${s.purposeHtml}</p>
        ${s.overviewHtml}
      </div>
    </div>
  </section>`,
    )
    .join('\n  ');
  const body = `
<nav class="crumbs" aria-label="Breadcrumb">
  <a href="/">skills</a><span aria-hidden="true">/</span><span aria-current="page">${esc(g.title.toLowerCase())}</span>
</nav>
<div class="group-page">
  <h1>${esc(g.title)}</h1>
  <div class="lede">${render(groupIntro(g), doc.links, { fromDir: doc.fromDir })}</div>
  ${groupArt(g.id)}
  <section class="group-install" aria-labelledby="install-h">
    <h2 class="label" id="install-h">Install all ${g.skills.length}</h2>
    ${cmd(g.install)}
    ${pluginInstall(g.skills.map((s) => s.name))}
    ${req ? `<div class="prose">${render(req.tokens, doc.links, { fromDir: doc.fromDir })}</div>` : ''}
  </section>
  <h2 class="label voyage-label">How to use each skill</h2>
  ${steps}
</div>`;
  return page({
    title: `${g.title} — kanushka/skills`,
    description: plain(groupIntro(g).map((t) => t.text).join(' ')),
    urlPath: g.url,
    body,
  });
}

function homePage() {
  const groupHtml = groups
    .map(
      (g) => `
<section class="group" id="${g.id}" aria-labelledby="${g.id}-h">
  <h2 id="${g.id}-h">${esc(g.title)}</h2>
  <p class="group-desc">${esc(g.description)}</p>
  ${g.url ? bundleCard(g) : `<ul class="rows">
    ${g.skills
      .map(
        (s) => `<li class="row">
      ${art(s.name)}
      <div class="row-head">
        <h3><a href="/${s.name}/">${s.name}</a>${badge(s)}</h3>
        <span class="row-runs">${s.meta['Runs in'] ? inline(s.meta['Runs in'], '.') : ''}</span>
      </div>
      <p class="row-purpose">${s.purposeHtml}</p>
      ${cmd(s.installOneLine, { oneLine: true })}
    </li>`,
      )
      .join('\n    ')}
  </ul>`}
</section>`,
    )
    .join('\n');

  const body = `
<section class="hero">
  <h1>${esc(readme.title)}</h1>
  <div class="lede">${readmeHtml(readme.intro)}</div>
  <ul class="facts">
    <li>${skills.length} skills</li>
    <li>${groups.length} groups</li>
    <li><a href="${GH}">Source on GitHub</a></li>
  </ul>
</section>
${groupHtml}
<section class="prose install" id="install" aria-labelledby="install-h">
  <h2 id="install-h">Install</h2>
  ${readmeHtml(readme.install)}
</section>`;
  return page({
    title: `${readme.title} for Claude Code and Codex — kanushka/skills`,
    description: plain(readme.intro.map((t) => t.text).join(' ')),
    urlPath: '/',
    body,
    ld: [
      {
        '@type': 'ItemList',
        name: readme.title,
        itemListElement: skills.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${SITE}/${s.name}/` })),
      },
    ],
  });
}

function skillPage(s) {
  const facts = [
    ...Object.entries(s.meta).map(([k, v]) => [k, inline(v, s.doc?.fromDir ?? '.')]),
    ['Group', `<a href="${s.group.url ?? `/#${s.group.id}`}">${esc(s.group.title)}</a>`],
    ['Repository', `<a href="${GH}">${REPO}</a>`],
    [
      'Files',
      s.files.map((f) => `<a href="${GH}/blob/main/${s.dir}/${f}">${esc(f)}</a>`).join('<br>'),
    ],
    ['Also on', `<a href="${SKILLS_SH}/${s.name}">skills.sh</a>`],
  ];
  const body = `
<nav class="crumbs" aria-label="Breadcrumb">
  <a href="/">skills</a><span aria-hidden="true">/</span><a href="${s.group.url ?? `/#${s.group.id}`}">${esc(s.group.title.toLowerCase())}</a><span aria-hidden="true">/</span><span aria-current="page">${s.name}</span>
</nav>
<div class="detail">
  <div class="detail-main">
    <h1>${s.name}${badge(s)}</h1>
    <p class="purpose">${s.purposeHtml}</p>
    ${art(s.name)}
    <section aria-labelledby="install-h">
      <h2 class="label" id="install-h">Installation</h2>
      ${
        s.group.url
          ? `<p class="part-of">Part of <a href="${s.group.url}">${esc(s.group.title)}</a>: install all ${s.group.skills.length} skills together, and see how they work as one.</p>`
          : cmd(s.install) + pluginInstall([s.name])
      }
    </section>
    ${
      s.overviewHtml.trim()
        ? `<section aria-labelledby="overview-h">
      <h2 class="label" id="overview-h">Overview</h2>
      <div class="prose">${s.overviewHtml}</div>
    </section>`
        : ''
    }
    <section aria-labelledby="skillmd-h">
      <h2 class="label label-raw" id="skillmd-h">SKILL.md</h2>
      <div class="prose skillmd" data-collapsible>${s.skillMdHtml}</div>
    </section>
  </div>
  <aside class="rail" aria-label="Skill details">
    <dl>
      ${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('\n      ')}
    </dl>
  </aside>
</div>`;
  return page({
    title: `${s.name} — agent skill — kanushka/skills`,
    description: s.purposeText,
    urlPath: `/${s.name}/`,
    body,
    ld: [
      {
        '@type': 'SoftwareSourceCode',
        name: s.name,
        description: s.purposeText,
        url: `${SITE}/${s.name}/`,
        codeRepository: `${GH}/tree/main/skills/${s.name}`,
        author: AUTHOR,
        license: s.name === 'lgtm-ish' ? `${GH}/blob/main/skills/lgtm-ish/LICENSE` : `${GH}/blob/main/LICENSE`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Skills', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: s.name, item: `${SITE}/${s.name}/` },
        ],
      },
    ],
  });
}

function notFoundPage() {
  return page({
    title: 'Page not found — kanushka/skills',
    description: 'No page at this address.',
    urlPath: '/404',
    body: `
<section class="hero">
  <h1>No page at this address</h1>
  <div class="lede"><p>The skill may have been renamed or removed. <a href="/">See all ${skills.length} skills</a>.</p></div>
</section>`,
  });
}

function write(rel, content) {
  const file = path.join(out, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

fs.rmSync(out, { recursive: true, force: true });
write('index.html', homePage());
for (const s of skills) write(`${s.name}/index.html`, skillPage(s));
for (const g of groups) if (g.url) write(`${g.url.slice(1)}index.html`, groupPage(g));
write('404.html', notFoundPage());
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...groups.filter((g) => g.url).map((g) => g.url), ...skills.map((s) => `/${s.name}/`)]
    .map((u) => `  <url><loc>${SITE}${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write(
  '_headers',
  `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n`,
);

for (const f of fs.readdirSync(path.join(here, 'src')).filter((f) => f !== 'og.svg')) {
  fs.copyFileSync(path.join(here, 'src', f), path.join(out, f));
}
const fonts = {
  'instrument-sans.woff2': '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
  'plex-mono-400.woff2': '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
  'plex-mono-500.woff2': '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2',
};
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
for (const [name, src] of Object.entries(fonts)) {
  fs.copyFileSync(path.join(here, 'node_modules', src), path.join(out, 'fonts', name));
}

console.log(`Built ${skills.length} skill pages + home → ${path.relative(root, out)}`);
