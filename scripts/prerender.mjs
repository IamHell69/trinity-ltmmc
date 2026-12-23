import fs from 'node:fs';
import path from 'node:path';
import { SITE_ORIGIN, getAllRoutesMetadata } from '../src/data/routesMeta.mjs';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

function escapeAttr(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildHeadTags(route, isNotFound = false) {
  const title = escapeAttr(route.title);
  const desc = escapeAttr(route.description);
  const canonicalUrl = `${SITE_ORIGIN}${route.path === '/' ? '/' : route.path}`;
  const ogImage = `${SITE_ORIGIN}/og/${route.ogFile}`;
  // Gate indexing strictly by environment + explicit public launch authorization
  const allowPublicIndex =
    process.env.VERCEL_ENV === 'production' && process.env.TRINITY_PUBLIC_LAUNCH === 'true';

  const lines = [
    `<title>${title}</title>`,
    `<meta name="description" content="${desc}" />`,
    allowPublicIndex
      ? `<meta name="robots" content="index, follow" />`
      : `<meta name="robots" content="noindex, nofollow" />`,
    `<link rel="canonical" href="${canonicalUrl}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="TRINITY — LTMMC Sion" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
  ];

  if (isNotFound) {
    lines[3] = '';
  }

  return lines.filter(Boolean).join('\n    ');
}

function injectIntoTemplate(baseHtml, route, isNotFound = false) {
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, '');

  const tags = buildHeadTags(route, isNotFound);
  return html.replace('</head>', `    ${tags}\n  </head>`);
}

function main() {
  if (!fs.existsSync(BASE_HTML_PATH)) {
    throw new Error(`Missing Vite build output at ${BASE_HTML_PATH}`);
  }

  const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');
  const routes = getAllRoutesMetadata();

  for (const route of routes) {
    const outHtml = injectIntoTemplate(baseHtml, route, false);
    const outFile =
      route.path === '/'
        ? BASE_HTML_PATH
        : path.join(DIST_DIR, route.path.replace(/^\/+/, ''), 'index.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, outHtml, 'utf8');
  }

  // Dedicated 404.html so Vercel serves unmatched URLs with true HTTP 404 status
  const notFoundMeta = {
    path: '/404',
    ogFile: 'home.png',
    title: '404 · Chamber Not Found | TRINITY — LTMMC',
    description:
      'The requested page could not be located inside the TRINITY — LTMMC archive.',
  };
  fs.writeFileSync(
    path.join(DIST_DIR, '404.html'),
    injectIntoTemplate(baseHtml, notFoundMeta, true),
    'utf8'
  );

  // Sitemap across all 23 canonical content routes
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${SITE_ORIGIN}${r.path === '/' ? '/' : r.path}</loc>
    <changefreq>weekly</changefreq>
    <priority>${r.path === '/' ? '1.0' : r.path.split('/').length === 2 ? '0.9' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // Staging robots.txt keeps search engines out while deployment protection/staging is active
  const robotsTxt = `# Staging build — indexing intentionally disabled until public launch sign-off
User-agent: *
Disallow: /
Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  console.log(`Prerendered ${routes.length} routes + 404.html + sitemap.xml + robots.txt into ${DIST_DIR}`);
}

main();
