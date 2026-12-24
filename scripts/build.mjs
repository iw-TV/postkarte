// Baut aus src/ eine einzige, eigenständige Datei: dist/index.html
import { readFileSync as read, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = name => read(join(root, 'src', name), 'utf8');
const site = (process.env.SITE_URL || 'https://iw-tv.github.io/postkarte').replace(/\/$/, '');

const font = (family, weight, file) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${read(join(root, 'fonts', file)).toString('base64')}) format('woff2')}`;
const fonts = [
  font('Sofia Sans Extra Condensed', 800, 'sofia-sans-extra-condensed-800.woff2'),
  font('Sofia Sans', '1 1000', 'sofia-sans-variable.woff2'),
  font('Reenie Beanie', 400, 'reenie-beanie-400.woff2'),
].join('\n');

const preview = `<meta property="og:title" content="Postcard builder"><meta property="og:description" content="Build an animated 3D holiday postcard and share it as GIF, video or picture."><meta property="og:type" content="website"><meta property="og:url" content="${site}/"><meta property="og:image" content="${site}/preview.jpg"><meta name="twitter:card" content="summary_large_image">`;

const parts = {
  '/*FONTS*/': fonts,
  '/*MD*/': read(join(root, 'REBUILD.md'), 'utf8'),
  '/*OFL*/': `${read(join(root, 'LICENSE'), 'utf8').trim()}\n\n\n${read(join(root, 'fonts', 'LICENSE.txt'), 'utf8')}`,
  '/*ENGINE*/': src('engine.js') + '\n' + src('scenes.js'),
  '/*CARD*/': src('card.js') + '\n' + src('greetings.js') + '\n' + src('video.js') + '\n' + src('music.js'),
  '/*APP*/': src('app.js'),
};
let html = src('page.html');
for (const [mark, text] of Object.entries(parts)) {
  if (html.split(mark).length !== 2) throw new Error(`Platzhalter ${mark} muss genau einmal vorkommen`);
  html = html.split(mark).join(text);
}
html = html.replace('</title>', `</title>\n${preview}`);

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'index.html'), html);
copyFileSync(join(root, 'docs', 'preview.jpg'), join(root, 'dist', 'preview.jpg'));
console.log(`dist/index.html: ${(html.length / 1024).toFixed(0)} KB`);
