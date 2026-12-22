import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { getAllRoutesMetadata } from '../src/data/routesMeta.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const OUT_DIR = path.resolve(process.cwd(), 'public', 'og');
fs.mkdirSync(OUT_DIR, { recursive: true });

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPosterHtml(meta) {
  const kicker = escapeHtml(meta.kicker);
  const headline = escapeHtml(meta.posterHeadline);
  const subtitle = escapeHtml(meta.subtitle);
  const desc = escapeHtml(meta.description);

  const palettes = {
    home: {
      bg: '#060504',
      cardBg: 'radial-gradient(circle at 82% 24%, rgba(212,175,55,0.22), rgba(6,5,4,0) 58%), #070605',
      fg: '#F3D57A',
      subFg: '#E2D8C5',
      accent: '#D4AF37',
      border: 'rgba(212,175,55,0.34)',
      fontHeadline: "Georgia, 'Times New Roman', serif",
      fontTransform: 'none',
      svgDecor: `<svg viewBox="0 0 1200 630" style="position:absolute;inset:0;width:100%;height:100%;opacity:0.25"><path d="M0 440 H320 L380 280 L440 530 L500 320 L550 440 H1200" stroke="#D4AF37" stroke-width="2.5" fill="none"/></svg>`,
    },
    arena: {
      bg: '#10131C',
      cardBg: 'linear-gradient(125deg, #10131C 0%, #10131C 58%, #18276B 100%)',
      fg: '#FFFFFF',
      subFg: '#EEECE5',
      accent: '#233FE8',
      border: 'rgba(238,236,229,0.18)',
      fontHeadline: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
      fontTransform: 'uppercase',
      svgDecor: `<svg viewBox="0 0 1200 630" style="position:absolute;inset:0;width:100%;height:100%"><polygon points="790,0 1120,0 920,630 590,630" fill="rgba(35,63,232,0.28)"/><line x1="72" y1="538" x2="1128" y2="538" stroke="rgba(238,236,229,0.2)" stroke-width="1"/></svg>`,
    },
    atlas: {
      bg: '#F1F0EA',
      cardBg: 'radial-gradient(circle at 86% 22%, rgba(230,91,60,0.12), transparent 46%), #F1F0EA',
      fg: '#173C36',
      subFg: '#202522',
      accent: '#E65B3C',
      border: '#C9D2CE',
      fontHeadline: "Georgia, 'Times New Roman', serif",
      fontTransform: 'none',
      svgDecor: `<svg viewBox="0 0 1200 630" style="position:absolute;inset:0;width:100%;height:100%"><rect x="34" y="34" width="1132" height="562" fill="none" stroke="#C9D2CE" stroke-width="2"/><circle cx="1010" cy="180" r="145" fill="none" stroke="rgba(23,60,54,0.14)" stroke-width="1.5"/><circle cx="1010" cy="180" r="9" fill="#E65B3C"/></svg>`,
    },
    tedx: {
      bg: '#000000',
      cardBg: 'radial-gradient(circle at 78% 45%, rgba(235,0,40,0.34), transparent 54%), #000000',
      fg: '#FFFFFF',
      subFg: '#D8D8D8',
      accent: '#EB0028',
      border: 'rgba(235,0,40,0.38)',
      fontHeadline: "'Helvetica Neue', Arial, sans-serif",
      fontTransform: 'none',
      svgDecor: `<svg viewBox="0 0 1200 630" style="position:absolute;inset:0;width:100%;height:100%;opacity:0.42"><line x1="780" y1="70" x2="1130" y2="560" stroke="#EB0028" stroke-width="48"/><line x1="1130" y1="70" x2="780" y2="560" stroke="#EB0028" stroke-width="48"/></svg>`,
    },
  };

  const p = palettes[meta.world] || palettes.home;

  return `<!doctype html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;width:1200px;height:630px;overflow:hidden;background:${p.bg};font-family:'Helvetica Neue',Arial,sans-serif;">
  <div style="position:relative;width:1200px;height:630px;background:${p.cardBg};display:flex;flex-direction:column;justify-content:space-between;padding:64px 76px;box-sizing:border-box;">
    ${p.svgDecor}
    <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;">
      <span style="display:inline-block;padding:8px 16px;background:${p.accent};color:${meta.world === 'home' ? '#050505' : '#FFFFFF'};font-family:monospace;font-size:18px;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;">
        ${kicker}
      </span>
      <span style="font-family:monospace;font-size:17px;letter-spacing:2.2px;color:${p.subFg};opacity:0.8;">
        LTMMC &amp; LTMGH · SION, MUMBAI
      </span>
    </div>

    <div style="position:relative;z-index:2;max-width:960px;">
      <h1 style="margin:0 0 18px 0;font-family:${p.fontHeadline};font-size:${headline.length > 26 ? '56px' : headline.length > 14 ? '68px' : '92px'};font-weight:800;line-height:0.96;letter-spacing:-0.02em;text-transform:${p.fontTransform};color:${p.fg};">
        ${headline}
      </h1>
      <div style="font-size:26px;font-weight:600;color:${p.subFg};margin-bottom:14px;">
        ${subtitle}
      </div>
      <p style="margin:0;font-size:20px;line-height:1.45;color:${p.subFg};opacity:0.86;max-width:860px;">
        ${desc}
      </p>
    </div>

    <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;border-top:1px solid ${p.border};padding-top:20px;font-family:monospace;font-size:16px;color:${p.subFg};opacity:0.85;">
      <span>TRINITY-LTMMC.VERCEL.APP</span>
      <span>WEBSITE CREATED BY OJASS SHAH · 2025 BATCH</span>
    </div>
  </div>
</body>
</html>`;
}

async function main() {
  const routes = getAllRoutesMetadata();
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

  for (const route of routes) {
    await page.setContent(buildPosterHtml(route), { waitUntil: 'load' });
    const outPath = path.join(OUT_DIR, route.ogFile);
    await page.screenshot({ path: outPath, type: 'png' });
  }

  await browser.close();
  console.log(`Generated ${routes.length} OG campaign posters (1200x630) in ${OUT_DIR}`);
}

main();
