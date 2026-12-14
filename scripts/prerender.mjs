// Builds the public site into ./dist and, when possible, adds a real HTML page for every
// article, page and the deals list (plus sitemap.xml and robots.txt) so search engines can
// read the content without running JavaScript. If anything here fails, the plain site is
// still published, so this script can never take the website down.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'dist');
const ASSETS = [
  'index.html', '404.html', 'app.js', 'supabase.js', 'sw.js', '_headers',
  'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png',
  'icon-512.png', 'icon-maskable-512.png',
];

fs.mkdirSync(OUT, { recursive: true });
for (const file of ASSETS) {
  fs.copyFileSync(path.join(ROOT, file), path.join(OUT, file));
}

try { await prerender(); console.log('Prerender finished.'); }
catch (e) { console.warn('Prerender skipped (site published without it):', e.message); }

async function prerender() {
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const m = appSrc.match(/const SB_URL='([^']+)',SB_KEY='([^']+)'/);
  const SB_URL = process.env.SUPABASE_URL || (m && m[1]);
  const SB_KEY = (m && m[2]) || '';
  if (!SB_URL || !SB_KEY) throw new Error('Supabase public configuration not found in app.js');

  const [owner = '', repo = ''] = (process.env.GITHUB_REPOSITORY || '').split('/');
  const onGitHub = Boolean(owner && repo);
  const cname = fs.existsSync(path.join(ROOT, 'CNAME')) ? fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim() : '';
  let SITE = process.env.SITE_URL || (cname ? 'https://' + cname : (onGitHub ? `https://${owner.toLowerCase()}.github.io` : 'https://noxtez.com'));
  SITE = new URL(SITE).origin;
  let BASE = process.env.SITE_BASE;
  if (BASE === undefined) BASE = (!onGitHub || cname || process.env.SITE_URL || repo.toLowerCase() === `${owner.toLowerCase()}.github.io`) ? '/' : `/${repo}/`;
  if (!BASE.startsWith('/')) BASE = '/' + BASE;
  if (!BASE.endsWith('/')) BASE += '/';

  const get = async (table, query) => {
    const headers = { apikey: SB_KEY };
    if (!SB_KEY.startsWith('sb_publishable_')) headers.Authorization = 'Bearer ' + SB_KEY;
    const r = await fetch(`${SB_URL}/rest/v1/${table}?${query}`, { headers, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`${table}: HTTP ${r.status}`);
    return r.json();
  };
  const loadPublic = (table, query) => get(table, query).catch(error => {
    console.warn('Could not prerender ' + table + ': ' + error.message);
    return [];
  });
  const [config, entries, pages, deals, categories] = await Promise.all([
    loadPublic('settings', 'select=*&id=eq.1'),
    loadPublic('posts', 'select=*&order=published_at.desc&limit=1000'),
    loadPublic('pages', 'select=*&published=eq.true'),
    loadPublic('deals', 'select=*&active=eq.true'),
    loadPublic('categories', 'select=name&order=created_at.asc,name.asc'),
  ]);
  const settings = config[0] || { title: 'Noxtez', tagline: '', author: '' };
  const now = Date.now();
  const posts = entries.filter(p => /^[a-z0-9-]+$/.test(p.slug || '') &&
    (p.status === 'published' || (p.status === 'scheduled' && new Date(p.published_at).getTime() <= now)));
  const liveDeals = deals.filter(d => /^https?:\/\//.test(d.link || ''));

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inl = s => s
    .replace(/!\[(.*?)\]\((https?:[^\s)]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
    .replace(/\[(.*?)\]\((https?:[^\s)]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/`(.+?)`/g, '<code>$1</code>');
  const md = t => esc(t).split(/\n{2,}/).map(b => {
    b = b.trim(); if (!b) return '';
    if (/^\[\[deal:[a-z0-9-]+\]\]$/.test(b)) return '';
    if (/^#{1,3} /.test(b)) { const n = b.match(/^#+/)[0].length + 1; return `<h${n}>${inl(b.replace(/^#+ /, ''))}</h${n}>`; }
    if (/^```/.test(b)) return `<pre><code>${b.replace(/^```\n?|\n?```$/g, '')}</code></pre>`;
    if (/^&gt; /.test(b)) return `<blockquote>${inl(b.replace(/^&gt; ?/gm, ''))}</blockquote>`;
    if (/^[-*] /.test(b)) return `<ul>${b.split('\n').map(l => `<li>${inl(l.replace(/^[-*] /, ''))}</li>`).join('')}</ul>`;
    if (/^\d+\. /.test(b)) return `<ol>${b.split('\n').map(l => `<li>${inl(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    if (/^---$/.test(b)) return '<hr>';
    return `<p>${inl(b).replace(/\n/g, '<br>')}</p>`;
  }).join('');
  const day = d => new Date(d).toISOString().slice(0, 10);
  const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

  let T = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
  const appIcons = readAppIcons(settings.logo_url);
  if (appIcons) {
    const manifestPath = path.join(OUT, 'manifest.webmanifest');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.icons = appIcons;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    const icon = esc(appIcons[0].src);
    T = T
      .replace('rel="manifest" href="manifest.webmanifest"', `rel="manifest" href="manifest.webmanifest" data-icon="${icon}"`)
      .replace('rel="apple-touch-icon" href="apple-touch-icon.png"', `rel="apple-touch-icon" href="${icon}" data-default="apple-touch-icon.png"`);
  }
  if (!T.includes('<div id="app"></div>')) throw new Error('index.html shell changed');
  const title = settings.title || 'Noxtez';
  const header = `<header class="top"><div class="wrap"><span class="logo">${esc(title.toUpperCase())}</span></div></header>`;
  const footer = `<footer><div class="wrap">© ${new Date().getFullYear()} ${esc(title)}</div></footer>`;

  function write(rel, o) {
    const url = SITE + BASE + rel + (rel ? '/' : '');
    let h = T.replace('<head>', `<head>\n<base href="${BASE}">`)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(o.title)}</title>`)
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(o.desc)}">`)
      .replace('<meta property="og:type" content="website">', `<meta property="og:type" content="${o.type || 'website'}">`);
    const img = o.image || '';
    const extra = [
      o.type === 'article' && '<meta name="robots" content="max-image-preview:large">',
      `<link rel="canonical" href="${esc(url)}">`,
      `<meta property="og:title" content="${esc(o.title)}">`,
      `<meta property="og:description" content="${esc(o.desc)}">`,
      `<meta property="og:url" content="${esc(url)}">`,
      img && `<meta property="og:image" content="${esc(img)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:title" content="${esc(o.title)}">`,
      `<meta name="twitter:description" content="${esc(o.desc)}">`,
      img && `<meta name="twitter:image" content="${esc(img)}">`,
      `<script type="application/ld+json" id="ld">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>`,
    ].filter(Boolean).join('\n');
    h = h.replace('</head>', extra + '\n</head>').replace('<div id="app"></div>', `<div id="app" data-pre="1">${o.body}</div>`);
    const file = path.join(OUT, rel, 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, h);
  }

  const card = p => `<article class="card">${/^https?:\/\//i.test(p.cover_url || '') ? `<img class="cover" src="${esc(p.cover_url)}" alt="" loading="lazy" style="object-fit:cover">` : '<div class="cover" aria-hidden="true" style="background:linear-gradient(120deg,#4338ca,#036985)"></div>'}<div class="meta" style="margin-top:12px">${p.category ? `<span>${esc(p.category)}</span>` : ''}<span>${day(p.published_at)}</span></div><h3><a class="tl" href="post/${esc(p.slug)}/">${esc(p.title)}</a></h3><p>${esc(p.excerpt)}</p></article>`;
  const brand = [...title].map(char => char.toLowerCase() === 'x' ? '<i aria-hidden="true">X</i>' : esc(char.toUpperCase())).join('');
  const homeHeader = `<header class="top"><div class="wrap reader-head head-row"><a class="logo" href="./"><span class="wm" aria-label="${esc(title)}">${brand}</span></a><nav aria-label="Site navigation"><a class="reader-home" aria-current="page" href="./">Home</a><a href="deals/">Deals</a></nav></div></header>`;
  const homeFooterLinks = [['privacy', 'Privacy'], ['contact', 'Contact Us'], ['terms', 'Terms of Service'], [pages.find(page => page.slug === 'about' || page.slug === 'about-noxtez')?.slug || 'about', 'About Noxtez']]
    .map(([slug, label]) => ` · <a href="${slug}/">${label}</a>`).join('');
  const homeFooter = footer.replace('</div>', homeFooterLinks + '</div>');
  const urls = [{ loc: SITE + BASE, mod: posts[0] ? day(posts[0].published_at) : day(now) }];

  const firstPaint = JSON.stringify({
    settings: config[0] || null,
    posts: posts.slice(0, 40).map(({body, ...post}) => post),
    categories: categories.map(category => category.name),
    pages: pages.map(({body, ...page}) => page),
    deals: liveDeals,
  }).replace(/</g, '\\u003c');
  // home
  const tag = clip(settings.tagline, 60);
  write('', {
    title: tag ? `${title} — ${tag}` : title, desc: clip(settings.tagline || settings.bio || title, 160),
    ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: title, url: SITE + BASE, description: settings.tagline || '' },
    body: `${homeHeader}<main class="wrap" id="main"><h1 class="vh">${esc(title)}${settings.tagline ? ' — ' + esc(settings.tagline) : ''}</h1>${posts.length ? `<div class="grid" style="margin-block:24px">${posts.slice(0, 40).map(card).join('')}</div>` : '<div class="empty"><h3>No posts yet</h3><p>Published posts appear here.</p></div>'}</main>${homeFooter}<script type="application/json" id="noxtez-initial-feed">${firstPaint}</script>`,
  });

  // Give direct admin visits their own shell instead of the homepage fallback.
  const adminDir = path.join(OUT, 'admin');
  fs.mkdirSync(adminDir, { recursive: true });
  fs.writeFileSync(path.join(adminDir, 'index.html'), T
    .replace('<head>', '<head>\\n<base href="' + BASE + '"><meta name="robots" content="noindex">')
    .replace(/<title>[\s\S]*?<\/title>/, '<title>Admin — Noxtez</title>')
    .replace('<div id="app"></div>', '<div id="app"><main class="wrap" id="main"><h1 class="vh">Admin</h1><noscript>Enable JavaScript to sign in to Noxtez Admin.</noscript></main></div>'));

  // posts
  for (const p of posts) {
    const desc = clip(p.meta || p.excerpt || p.body, 160);
    write(`post/${p.slug}`, {
      type: 'article', title: `${p.title} — ${title}`, desc, image: p.cover_url || '',
      ld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: desc,
        ...(p.cover_url ? { image: [p.cover_url] } : {}), datePublished: new Date(p.published_at).toISOString(),
        author: { '@type': 'Person', name: settings.author || title }, publisher: { '@type': 'Organization', name: title },
        mainEntityOfPage: SITE + BASE + `post/${p.slug}/`, keywords: (p.tags || []).join(', ') },
      body: `${header}<main class="wrap" id="main"><article class="art"><h1>${esc(p.title)}</h1><div class="meta">${p.category ? `<span>${esc(p.category)}</span>` : ''}<span>${day(p.published_at)}</span></div>${p.cover_url ? `<img class="cover" src="${esc(p.cover_url)}" alt="${esc(p.title)}" style="object-fit:cover" width="1200" height="750">` : ''}<div class="prose">${md(p.body)}</div>${(p.tags || []).length ? `<p class="meta">${p.tags.map(t => '#' + esc(t)).join(' ')}</p>` : ''}</article></main>${footer}`,
    });
    urls.push({ loc: `${SITE}${BASE}post/${p.slug}/`, mod: day(p.published_at) });
  }

  // custom pages
  for (const pg of pages) {
    if (!/^[a-z0-9-]+$/.test(pg.slug)) continue;
    write(pg.slug, {
      title: `${pg.title} — ${title}`, desc: clip(pg.body.replace(/[#*>`\[\]]/g, ''), 160),
      ld: { '@context': 'https://schema.org', '@type': 'WebPage', name: pg.title, url: `${SITE}${BASE}${pg.slug}/` },
      body: `${header}<main class="wrap" id="main"><div class="art"><h1>${esc(pg.title)}</h1><div class="prose">${md(pg.body)}</div></div></main>${footer}`,
    });
    urls.push({ loc: `${SITE}${BASE}${pg.slug}/`, mod: day(pg.created_at || now) });
  }

  // deals list
  if (liveDeals.length) {
    write('deals', {
      title: `Deals and picks — ${title}`, desc: 'Products we recommend. Some links are affiliate links; we may earn a commission at no extra cost to you.',
      ld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Deals and picks', url: `${SITE}${BASE}deals/` },
      body: `${header}<main class="wrap" id="main"><div class="art"><h1>Deals and picks</h1><p class="meta">Some links here are affiliate links. If you buy through them we may earn a commission at no extra cost to you.</p><ul>${liveDeals.map(d => `<li><b>${esc(d.title)}</b>${d.price ? ' — ' + esc(d.price) : ''}${d.blurb ? '. ' + esc(d.blurb) : ''}</li>`).join('')}</ul></div></main>${footer}`,
    });
    urls.push({ loc: `${SITE}${BASE}deals/`, mod: day(now) });
  }

  fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${esc(u.loc)}</loc><lastmod>${u.mod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${BASE}admin\nSitemap: ${SITE}${BASE}sitemap.xml\n`);
  console.log(`Wrote ${posts.length} articles, ${pages.length} pages, ${urls.length} sitemap entries (base ${BASE}).`);
}


function readAppIcons(branding) {
  try {
    const { icons } = JSON.parse(branding);
    return [192, 512].map(size => {
      const url = new URL(icons[size]);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid app icon URL');
      return { src: url.href, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any' };
    });
  } catch {
    return null;
  }
}
