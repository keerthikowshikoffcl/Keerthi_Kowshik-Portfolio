import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
mkdirSync('dist', { recursive: true });
for (const file of ['art','certificates','fonts','style.css','main.js','mark.svg','cloudrick.webp','Keerthi-Kowshik.pdf','keerthi-kowshik.png','portfolio.jpg']) {
  cpSync(file, 'dist/'+file, {recursive:true});
}
let html = readFileSync('index.html','utf8');
const domain = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
if (domain) {
  const url = new URL(domain.includes('://') ? domain : 'https://'+domain);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw Error('Invalid portfolio address');
  const base = url.origin + '/';
  html = html.replace('<meta property="og:image" content="portfolio.jpg">', [
    '<link rel="canonical" href="'+base+'">',
    '<meta property="og:url" content="'+base+'">',
    '<meta property="og:image" content="'+base+'portfolio.jpg">'
  ].join('\n'));
}
writeFileSync('dist/index.html', html);
